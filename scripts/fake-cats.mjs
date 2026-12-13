// 가짜 고양이 띄우기: 테스트 사용자 몇 명을 입장시키고 Presence로 공부/휴식 상태를 실음
// 실행: node --env-file=.env.local scripts/fake-cats.mjs [고양이 수] [유지 초]
// - join-concurrency.mjs가 만든 scripts/.test-sessions.json의 사용자를 씀
// - 가끔 공부 ↔ 휴식을 바꿔서 다른 화면에 실시간으로 반영되는지 볼 수 있음
// - 끝나면 자리를 비우고 채널에서 나감
import { createClient } from '@supabase/supabase-js';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const url = process.env.VITE_SUPABASE_URL;
const anonKey = process.env.VITE_SUPABASE_ANON_KEY;
if (!url || !anonKey)
  throw new Error('.env.local의 VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY 필요');

const catCount = Number(process.argv[2] ?? 3);
const keepSeconds = Number(process.argv[3] ?? 90);
const sessionFile = new URL('./.test-sessions.json', import.meta.url);
if (!existsSync(sessionFile)) throw new Error('먼저 join-concurrency.mjs를 한 번 실행해 주세요.');
const saved = JSON.parse(readFileSync(sessionFile, 'utf8'));
const poses = ['study_lie', 'study_hold', 'study_perch'];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const cats = [];
for (const [index, stored] of saved.slice(0, catCount).entries()) {
  const client = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.setSession(stored);
  if (error || !data.session) throw new Error(`세션 복원 실패 (${index}): ${error?.message}`);
  saved[index] = {
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
  };
  const userId = data.session.user.id;

  const profile = await client.from('profiles').select('cat_type').eq('id', userId).single();
  const joined = await client.rpc('join_room');
  if (joined.error) throw new Error(`입장 실패: ${joined.error.message}`);
  const { joined_room_id: roomId, joined_seat_no: seatNo } = joined.data[0];

  // 이미 한참 공부한 것처럼 보이게 시작 시각을 과거로
  const state = {
    user_id: userId,
    cat_type: profile.data.cat_type,
    seat_no: seatNo,
    status: 'studying',
    status_since: new Date(Date.now() - Math.floor(Math.random() * 3_600_000)).toISOString(),
    studied_before_ms: Math.floor(Math.random() * 1_800_000),
    pose: pick(poses),
  };
  const channel = client.channel(`room:${roomId}`, { config: { presence: { key: userId } } });
  await new Promise((resolve) =>
    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') resolve();
    }),
  );
  await channel.track(state);
  cats.push({ client, channel, state });
  console.log(`${state.cat_type} → ${roomId}번 방 ${seatNo}번 자리`);
}
writeFileSync(sessionFile, JSON.stringify(saved, null, 2));

// 20초마다 한 마리씩 공부 ↔ 휴식
const flip = setInterval(async () => {
  const cat = pick(cats);
  const now = Date.now();
  const { state } = cat;
  if (state.status === 'studying') {
    state.studied_before_ms += now - Date.parse(state.status_since);
    state.status = 'resting';
  } else {
    state.status = 'studying';
    state.pose = pick(poses);
  }
  state.status_since = new Date(now).toISOString();
  await cat.channel.track(state);
  console.log(`${state.cat_type}: ${state.status}`);
}, 20_000);

await new Promise((resolve) => setTimeout(resolve, keepSeconds * 1000));
clearInterval(flip);
for (const { client, channel } of cats) {
  await client.removeChannel(channel);
  await client.rpc('leave_room');
}
console.log('정리: 자리 비우고 채널에서 나감');
process.exit(0);
