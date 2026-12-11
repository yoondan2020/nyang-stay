-- M1 입장: 프로필(고른 고양이), 방, 좌석, 자동 배정 함수
-- 관련: F-02, F-03 / docs/03-feature-spec.md 데이터 모델

-- ───────── 테이블

-- 사용자마다 고른 고양이 하나
-- 닉네임 없음: 다른 사람에게는 고양이로만 보임
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  cat_type text not null check (cat_type in ('white', 'cheese', 'mackerel', 'calico')),
  updated_at timestamptz not null default now()
);

-- 비어도 지우지 않고 다시 씀
create table public.rooms (
  id bigint generated always as identity primary key,
  seat_count smallint not null default 6 check (seat_count = 6),
  created_at timestamptz not null default now()
);

-- user_id 유니크: "한 사람에 한 좌석" 마지막 안전장치 (NULL은 여러 개 허용)
-- 기본 키 (room_id, seat_no): "한 좌석에 한 줄"
-- user_id가 profiles를 가리킴 → 좌석 조회 때 고양이 종류를 함께 가져올 수 있음
create table public.seats (
  room_id bigint not null references public.rooms (id) on delete cascade,
  seat_no smallint not null check (seat_no between 0 and 5),
  user_id uuid unique references public.profiles (id) on delete set null,
  last_seen_at timestamptz,
  primary key (room_id, seat_no)
);

-- 빈 좌석 찾기와 방별 사람 수 세기에 사용
create index seats_room_id_user_id_idx on public.seats (room_id, user_id);

-- ───────── RLS

alter table public.profiles enable row level security;
alter table public.rooms enable row level security;
alter table public.seats enable row level security;

-- 같은 방 사람들의 고양이 종류를 보여줘야 하므로 읽기는 로그인한 사람 모두
create policy "profiles_select_authenticated" on public.profiles
  for select to authenticated using (true);

-- 내 프로필만 만들고 고칠 수 있음
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));

create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "rooms_select_authenticated" on public.rooms
  for select to authenticated using (true);

create policy "seats_select_authenticated" on public.seats
  for select to authenticated using (true);

-- 좌석·방은 DB 함수로만 바꿈 (docs/05-conventions.md 4-4)
-- 정책이 없으면 RLS가 막지만, 권한 자체도 빼서 이중으로 막음
revoke insert, update, delete on public.rooms from anon, authenticated;
revoke insert, update, delete on public.seats from anon, authenticated;
revoke all on public.profiles from anon;

-- ───────── 자동 배정: join_room()
-- 사람 많은 방부터 빈 좌석을 잡고, 어느 방에도 자리가 없을 때만 새 방 생성
-- 반환 열 이름을 테이블 열(room_id, seat_no)과 다르게 둠
-- → plpgsql 안에서 변수와 열 이름이 겹쳐 생기는 모호함 방지
create or replace function public.join_room()
returns table (joined_room_id bigint, joined_seat_no smallint)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_room_id bigint;
  v_seat_no smallint;
  v_room record;
begin
  if v_user_id is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;

  if not exists (select 1 from public.profiles p where p.id = v_user_id) then
    raise exception 'profile required: choose a cat first' using errcode = 'P0001';
  end if;

  -- TODO(M3): 하트비트 끊긴 좌석 먼저 정리 (F-07)
  -- M1에는 하트비트가 없어 지금 넣으면 앉아 있는 사람 좌석까지 비워짐

  -- 이미 앉아 있으면 그 좌석 그대로 (다른 탭·새로고침)
  select s.room_id, s.seat_no into v_room_id, v_seat_no
  from public.seats s
  where s.user_id = v_user_id;

  if found then
    return query select v_room_id, v_seat_no;
    return;
  end if;

  -- count(user_id)는 NULL을 세지 않음 → 앉은 사람 수
  -- 사람 수가 같은 방끼리는 random()으로 섞음
  for v_room in
    select s.room_id, count(s.user_id) as taken
    from public.seats s
    group by s.room_id
    having count(s.user_id) < 6
    order by taken desc, random()
  loop
    -- 다른 트랜잭션이 잠근 좌석은 기다리지 않고 건너뜀
    -- 잠근 뒤 user_id IS NULL을 다시 확인하므로 방금 다른 사람이 앉은 좌석은 걸러짐
    select s.seat_no into v_seat_no
    from public.seats s
    where s.room_id = v_room.room_id
      and s.user_id is null
    order by random()
    limit 1
    for update skip locked;

    if found then
      begin
        update public.seats s
        set user_id = v_user_id, last_seen_at = now()
        where s.room_id = v_room.room_id
          and s.seat_no = v_seat_no;
      exception when unique_violation then
        -- 같은 사람이 두 탭에서 동시에 입장 → 먼저 앉은 좌석을 돌려줌
        select s.room_id, s.seat_no into v_room_id, v_seat_no
        from public.seats s
        where s.user_id = v_user_id;
        return query select v_room_id, v_seat_no;
        return;
      end;

      return query select v_room.room_id, v_seat_no;
      return;
    end if;
    -- 이 방 빈 좌석이 모두 잠겨 있음 → 다음 방으로
  end loop;

  -- 모든 방이 찼을 때만 새 방
  -- 두 사람이 동시에 새 방을 만들 수 있지만 허용 (빈 방은 다음 사람이 다시 씀)
  insert into public.rooms default values returning id into v_room_id;
  insert into public.seats (room_id, seat_no)
  select v_room_id, n from generate_series(0, 5) as n;

  v_seat_no := floor(random() * 6)::smallint;
  begin
    update public.seats s
    set user_id = v_user_id, last_seen_at = now()
    where s.room_id = v_room_id
      and s.seat_no = v_seat_no;
  exception when unique_violation then
    select s.room_id, s.seat_no into v_room_id, v_seat_no
    from public.seats s
    where s.user_id = v_user_id;
  end;

  return query select v_room_id, v_seat_no;
end;
$$;

-- ───────── 나가기: leave_room()
-- 하트비트·다른 탭 알림은 M3 (F-07)
create or replace function public.leave_room()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.seats s
  set user_id = null, last_seen_at = null
  where s.user_id = auth.uid();
end;
$$;

-- 함수는 기본으로 모두(PUBLIC)에게 실행 권한이 있음 → 로그인한 사람만
revoke execute on function public.join_room() from public, anon;
revoke execute on function public.leave_room() from public, anon;
grant execute on function public.join_room() to authenticated;
grant execute on function public.leave_room() to authenticated;
