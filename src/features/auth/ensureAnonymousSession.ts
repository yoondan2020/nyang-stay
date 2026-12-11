import type { Session, SupabaseClient } from '@supabase/supabase-js';

let pending: Promise<Session> | null = null;

// 기존 세션 있으면 재사용, 없을 때만 익명 로그인
// 개발 모드 StrictMode에서 useEffect 두 번 실행
// → 첫 접속 시 익명 사용자 두 명 생성 방지를 위해 진행 중인 요청을 하나로 묶음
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
    // 실패 시 다음 시도에서 다시 요청하도록 비움
    pending = null;
    throw error;
  });

  return pending;
}
