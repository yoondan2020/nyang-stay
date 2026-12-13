import { useState } from 'react';
import roomUrl from '../../assets/room/room-day.svg';
import { SEAT_POSITIONS_PX, STUDY_POSES } from '../../constants';
import { stagePx } from '../../lib/stage';
import type { CatType, SeatAssignment, SeatPresence, StudyPose } from '../../types';
import { useRoomPresence } from '../presence/useRoomPresence';
import StudyTimer from '../timer/StudyTimer';
import RoomCat from './RoomCat';
import { leaveRoom } from './roomQueries';

export type RoomScreenProps = {
  userId: string;
  catType: CatType;
  seat: SeatAssignment;
  onLeft: () => void;
};

// 공부 자세는 공부를 시작할 때마다 3가지 중 랜덤 (docs/01-mvp-scope.md 10장 시작값)
function randomStudyPose(): StudyPose {
  return STUDY_POSES[Math.floor(Math.random() * STUDY_POSES.length)];
}

type MyStudy = {
  isResting: boolean;
  pose: StudyPose;
  // 지금 상태(공부 또는 휴식)가 시작된 시각
  sinceMs: number;
  // 앉은 뒤 지난 공부 구간들의 합 (휴식 시간은 안 더함)
  studiedBeforeMs: number;
};

// 공부 ↔ 휴식
// 공부 → 휴식: 이번 공부 시간을 합에 더함 / 휴식 → 공부: 합은 그대로, 새 자세로 시작
function nextStudy(current: MyStudy, nowMs: number): MyStudy {
  return current.isResting
    ? { ...current, isResting: false, pose: randomStudyPose(), sinceMs: nowMs }
    : {
        ...current,
        isResting: true,
        sinceMs: nowMs,
        studiedBeforeMs: current.studiedBeforeMs + nowMs - current.sinceMs,
      };
}

const NOTICE_DURATION_MS = 3000;

export default function RoomScreen({ userId, catType, seat, onLeft }: RoomScreenProps) {
  const [study, setStudy] = useState<MyStudy>(() => ({
    isResting: false,
    pose: randomStudyPose(),
    sinceMs: Date.now(),
    studiedBeforeMs: 0,
  }));
  const [isSyncing, setIsSyncing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);

  const toPresence = (value: MyStudy): SeatPresence => ({
    user_id: userId,
    cat_type: catType,
    seat_no: seat.seatNo,
    status: value.isResting ? 'resting' : 'studying',
    // TODO(M2): 기기마다 시계가 다른 문제 → 서버 시각과의 차이로 보정
    status_since: new Date(value.sinceMs).toISOString(),
    studied_before_ms: value.studiedBeforeMs,
    pose: value.pose,
  });

  const {
    cats: present,
    connection,
    track,
  } = useRoomPresence(seat.roomId, userId, toPresence(study));
  const isOffline = connection === 'offline';

  // 낙관적 UI: 누르자마자 내 화면을 바꾸고, Presence 반영에 실패하면 되돌림
  async function toggleStudy() {
    // 반영을 기다리는 동안 다시 누르지 못하게 → 연타로 상태 변경이 몰리는 것 방지
    if (isSyncing) return;
    const previous = study;
    const next = nextStudy(previous, Date.now());
    setStudy(next);
    setIsSyncing(true);
    const isOk = await track(toPresence(next));
    setIsSyncing(false);
    if (!isOk) {
      setStudy(previous);
      setNotice('상태를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.');
      setTimeout(() => setNotice(null), NOTICE_DURATION_MS);
    }
  }

  async function handleLeave() {
    setIsLeaving(true);
    try {
      await leaveRoom();
      onLeft();
    } catch {
      setIsLeaving(false);
    }
  }

  // 내 고양이는 Presence를 기다리지 않고 내 화면 상태로 바로 그림
  // 다른 고양이는 Presence 기준
  const others = present.filter((cat) => cat.user_id !== userId && cat.seat_no !== seat.seatNo);
  const cats = [...others, toPresence(study)].sort(
    (a, b) => SEAT_POSITIONS_PX[a.seat_no].y - SEAT_POSITIONS_PX[b.seat_no].y,
  );

  return (
    <main className="room">
      <div className="stage">
        <img className="stage__background" src={roomUrl} alt="" />
        <h1 className="visually-hidden">
          {seat.roomId}번 방 {seat.seatNo + 1}번 자리
        </h1>

        {/* 뒷줄(위쪽 좌석)부터 그려야 앞줄 고양이가 뒷줄을 가림 */}
        {cats.map((cat) => (
          <RoomCat
            key={cat.user_id}
            seatNo={cat.seat_no}
            catType={cat.cat_type}
            pose={cat.status === 'resting' ? 'rest' : cat.pose}
            isMine={cat.user_id === userId}
            tag={
              cat.status === 'resting' ? (
                <span className="rest-tag">휴식 중</span>
              ) : (
                <StudyTimer
                  startedAtMs={Date.parse(cat.status_since)}
                  studiedBeforeMs={cat.studied_before_ms}
                />
              )
            }
          />
        ))}

        <button
          type="button"
          className="pill-button pill-button--white room__exit"
          style={{ left: stagePx(24), top: stagePx(22) }}
          disabled={isLeaving}
          onClick={handleLeave}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M14 4H6v16h8M10 12h10m-4-4 4 4-4 4" />
          </svg>
          방 나가기
        </button>

        {isOffline && (
          <div className="room-banner" role="status" style={{ top: stagePx(24) }}>
            연결이 끊겼어요. 다시 연결하는 중…
          </div>
        )}
        {notice && (
          <div
            className="room-banner room-banner--warning"
            role="alert"
            style={{ top: stagePx(24) }}
          >
            {notice}
          </div>
        )}

        <button
          type="button"
          className={`pill-button room__toggle ${study.isResting ? 'pill-button--orange' : 'pill-button--navy'}`}
          style={{ left: stagePx(525), top: stagePx(742), width: stagePx(230) }}
          // 연결이 끊긴 동안에는 상태를 공유할 수 없으므로 잠금
          disabled={isOffline}
          onClick={toggleStudy}
        >
          {study.isResting ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 6.5C9.5 4.8 6 4.5 3 5.2V19c3-.7 6.5-.4 9 1.3 2.5-1.7 6-2 9-1.3V5.2c-3-.7-6.5-.4-9 1.3Zm0 0V20" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
            </svg>
          )}
          {study.isResting ? '공부하기' : '휴식하기'}
        </button>
      </div>
    </main>
  );
}
