import { useEffect, useState } from 'react';
import Notice from './components/Notice';
import PawDots from './components/PawDots';
import { useAnonymousSession } from './features/auth/useAnonymousSession';
import CatSelectScreen from './features/cat-select/CatSelectScreen';
import RoomScreen from './features/room/RoomScreen';
import { fetchMyEntry } from './features/room/roomQueries';
import type { CatType, SeatAssignment } from './types';

type Screen =
  | { name: 'checking' }
  | { name: 'select'; lastCatType: CatType | null }
  | { name: 'room'; seat: SeatAssignment; catType: CatType };

// 화면 전환: 캐릭터 선택(S-01) ↔ 방(S-02)
export default function App() {
  const { state, retry } = useAnonymousSession();
  const userId = state.status === 'ready' ? state.userId : null;
  const [screen, setScreen] = useState<Screen>({ name: 'checking' });

  // 이미 앉아 있으면(새로고침·다른 탭) 고르기 화면 없이 바로 방으로
  useEffect(() => {
    if (!userId) return;
    let isCancelled = false;
    fetchMyEntry(userId)
      .then(({ catType, seat }) => {
        if (isCancelled) return;
        setScreen(
          seat && catType
            ? { name: 'room', seat, catType }
            : { name: 'select', lastCatType: catType },
        );
      })
      .catch(() => {
        // 확인에 실패해도 고르기 화면에서 다시 입장하면 join_room이 기존 좌석을 돌려줌
        if (!isCancelled) setScreen({ name: 'select', lastCatType: null });
      });
    return () => {
      isCancelled = true;
    };
  }, [userId]);

  if (state.status === 'not-configured') {
    return (
      <Notice title="연결 정보가 없어요">
        <code>.env.example</code>을 복사해 <code>.env.local</code>을 만들고 값을 채운 뒤 개발 서버를
        다시 시작해 주세요.
      </Notice>
    );
  }

  if (state.status === 'error') {
    return (
      <Notice title="들어갈 수 없어요" onRetry={retry}>
        인터넷 연결을 확인하고 다시 시도해 주세요.
        <span className="dialog-card__detail">{state.message}</span>
      </Notice>
    );
  }

  if (state.status === 'loading' || !userId || screen.name === 'checking') {
    return (
      <div className="loading-screen" role="status">
        <span className="visually-hidden">불러오는 중</span>
        <PawDots />
      </div>
    );
  }

  if (screen.name === 'room') {
    return (
      <RoomScreen
        userId={userId}
        catType={screen.catType}
        seat={screen.seat}
        onLeft={() => setScreen({ name: 'select', lastCatType: screen.catType })}
      />
    );
  }

  return (
    <CatSelectScreen
      userId={userId}
      initialCatType={screen.lastCatType}
      onEntered={(seat, catType) => setScreen({ name: 'room', seat, catType })}
    />
  );
}
