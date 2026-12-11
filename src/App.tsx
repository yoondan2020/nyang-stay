import { useAnonymousSession } from './features/auth/useAnonymousSession';

// M0 확인용 화면: 익명 로그인 후 사용자 id가 보이면 완료.
// M1에서 캐릭터 선택(S-01) ↔ 방(S-02) 화면 전환으로 바뀐다.
export default function App() {
  const { state, retry } = useAnonymousSession();

  return (
    <main className="app">
      <h1>냥스테이</h1>

      {state.status === 'not-configured' && (
        <p className="notice">
          Supabase 연결 정보가 없어요. <code>.env.example</code>을 복사해 <code>.env.local</code>을
          만들고 값을 채운 뒤 개발 서버를 다시 시작해 주세요.
        </p>
      )}

      {state.status === 'loading' && <p>익명 로그인 중…</p>}

      {state.status === 'error' && (
        <div className="notice">
          <p>익명 로그인에 실패했어요: {state.message}</p>
          <p>Supabase 대시보드에서 익명 로그인(Anonymous Sign-Ins)을 켰는지 확인해 주세요.</p>
          <button type="button" onClick={retry}>
            다시 시도
          </button>
        </div>
      )}

      {state.status === 'ready' && (
        <p>
          내 사용자 id: <code data-testid="user-id">{state.userId}</code>
        </p>
      )}
    </main>
  );
}
