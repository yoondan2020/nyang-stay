import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { ensureAnonymousSession } from './ensureAnonymousSession';

export type AnonymousSessionState =
  | { status: 'not-configured' }
  | { status: 'loading' }
  | { status: 'ready'; userId: string }
  | { status: 'error'; message: string };

export function useAnonymousSession() {
  const [state, setState] = useState<AnonymousSessionState>(
    supabase ? { status: 'loading' } : { status: 'not-configured' },
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!supabase) return;
    let isCancelled = false;

    ensureAnonymousSession(supabase)
      .then((session) => {
        if (!isCancelled) setState({ status: 'ready', userId: session.user.id });
      })
      .catch((error: unknown) => {
        if (isCancelled) return;
        const message = error instanceof Error ? error.message : String(error);
        setState({ status: 'error', message });
      });

    // 다른 탭에서 로그아웃하는 등 세션이 바뀌면 화면도 따라가게 한다.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isCancelled || !session) return;
      setState({ status: 'ready', userId: session.user.id });
    });

    // 화면을 떠날 때 구독을 해제한다 (docs/05-conventions.md 4-3).
    return () => {
      isCancelled = true;
      data.subscription.unsubscribe();
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((count) => count + 1);
  }, []);

  return { state, retry };
}
