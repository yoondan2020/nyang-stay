import type { Session, SupabaseClient } from '@supabase/supabase-js';

let pending: Promise<Session> | null = null;

// 이미 세션이 있으면 그대로 쓰고, 없을 때만 익명 로그인을 한다.
// 개발 모드의 StrictMode는 useEffect를 두 번 실행하므로, 그대로 두면 처음 접속할 때
// 익명 사용자가 두 명 만들어진다. 진행 중인 요청을 하나로 묶어서 이를 막는다.
export function ensureAnonymousSession(client: SupabaseClient): Promise<Session> {
  pending ??= (async () => {
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    if (data.session) return data.session;

    const result = await client.auth.signInAnonymously();
    if (result.error) throw result.error;
    if (!result.data.session) throw new Error('익명 세션을 만들지 못했습니다.');
    return result.data.session;
  })().catch((error: unknown) => {
    // 실패했으면 다음 시도에서 다시 요청할 수 있게 비운다.
    pending = null;
    throw error;
  });

  return pending;
}
