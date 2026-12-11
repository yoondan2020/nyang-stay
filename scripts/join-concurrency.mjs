// join_room 동시성 확인: 여러 익명 사용자가 한꺼번에 입장해도 좌석이 겹치지 않는지
// 실행: node --env-file=.env.local scripts/join-concurrency.mjs [사용자 수]
// - 익명 로그인은 Supabase 기본 제한(IP당 시간당 30명)이 있음
//   → 만든 세션을 scripts/.test-sessions.json에 저장해 다음 실행 때 다시 씀 (커밋하지 않음)
// - 끝나면 모두 leave_room으로 자리를 비움
import { createClient } from '@supabase/supabase-js';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const url = process.env.VITE_SUPABASE_URL;
const anonKey = process.env.VITE_SUPABASE_ANON_KEY;
if (!url || !anonKey)
  throw new Error('.env.local의 VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY 필요');

const userCount = Number(process.argv[2] ?? 14);
const sessionFile = new URL('./.test-sessions.json', import.meta.url);
const saved = existsSync(sessionFile) ? JSON.parse(readFileSync(sessionFile, 'utf8')) : [];
const catTypes = ['white', 'cheese', 'mackerel', 'calico'];

function newClient() {
  return createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

// 저장된 세션 다시 쓰기 → 모자라면 새 익명 사용자
const clients = [];
for (let index = 0; index < userCount; index += 1) {
  const client = newClient();
  const old = saved[index];
  let session = null;
  if (old) {
    const restored = await client.auth.setSession(old);
    session = restored.data.session;
  }
  if (!session) {
    const created = await client.auth.signInAnonymously();
    if (created.error) throw new Error(`익명 로그인 실패 (${index}): ${created.error.message}`);
    session = created.data.session;
  }
  saved[index] = { access_token: session.access_token, refresh_token: session.refresh_token };
  // 다음 단계에서 실패해도 만든 익명 사용자를 버리지 않도록 바로 저장
  writeFileSync(sessionFile, JSON.stringify(saved, null, 2));
  const profile = await client
    .from('profiles')
    .upsert({ id: session.user.id, cat_type: catTypes[index % catTypes.length] });
  if (profile.error) throw new Error(`프로필 저장 실패: ${profile.error.message}`);
  clients.push({ client, userId: session.user.id });
}

// 이전 실행에서 남은 자리 비우기
await Promise.all(clients.map(({ client }) => client.rpc('leave_room')));

// 동시에 입장
const startedAt = performance.now();
const results = await Promise.all(
  clients.map(async ({ client, userId }) => {
    const { data, error } = await client.rpc('join_room');
    if (error) return { userId, error: error.message };
    return { userId, roomId: data[0].joined_room_id, seatNo: data[0].joined_seat_no };
  }),
);
const elapsedMs = Math.round(performance.now() - startedAt);

const failures = results.filter((result) => result.error);
const seated = results.filter((result) => !result.error);
const seatKeys = seated.map((result) => `${result.roomId}-${result.seatNo}`);
const duplicateSeats = seatKeys.filter((key, index) => seatKeys.indexOf(key) !== index);

// DB에 실제로 남은 좌석도 확인 (함수 응답과 같아야 함)
const { data: rows, error: readError } = await clients[0].client
  .from('seats')
  .select('room_id, seat_no, user_id')
  .in(
    'user_id',
    clients.map(({ userId }) => userId),
  );
if (readError) throw readError;

const byRoom = {};
for (const result of seated) byRoom[result.roomId] = (byRoom[result.roomId] ?? 0) + 1;

console.log(`사용자 ${userCount}명 동시 입장: ${elapsedMs}ms`);
console.log(`실패 ${failures.length}건`, failures.slice(0, 3));
console.log(`중복 좌석 ${duplicateSeats.length}건`, duplicateSeats);
console.log(`DB에 앉은 사용자 ${rows.length}명 (응답 ${seated.length}명)`);
console.log('방별 인원', byRoom);

await Promise.all(clients.map(({ client }) => client.rpc('leave_room')));
console.log('정리: 모두 자리 비움');

const isOk = failures.length === 0 && duplicateSeats.length === 0 && rows.length === seated.length;
console.log(isOk ? '통과' : '실패');
process.exit(isOk ? 0 : 1);
