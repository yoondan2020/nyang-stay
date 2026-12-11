-- M1 입장: 표 권한 추가
-- 최근 Supabase는 새 표를 anon·authenticated에 자동으로 열어 주지 않음
-- → 권한이 없으면 RLS 정책까지 가지도 못하고 "permission denied"
-- 필요한 만큼만 열고, 실제로 누가 무엇을 하는지는 RLS 정책이 정함

grant select, insert, update on public.profiles to authenticated;
grant select on public.rooms to authenticated;
grant select on public.seats to authenticated;
