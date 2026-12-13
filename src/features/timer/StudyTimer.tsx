import { useEffect, useState } from 'react';
import { formatElapsed } from './formatElapsed';

export type StudyTimerProps = {
  // 이번 공부 구간 시작 시각 (Date.now() 기준)
  startedAtMs: number;
  // 이전 공부 구간들의 합
  studiedBeforeMs: number;
};

// 매초 바뀌는 숫자를 이 컴포넌트 안에만 가둠 → 방 화면 전체가 매초 다시 그려지지 않음
// TODO(M2): 같은 방 6마리 타이머 갱신 방식은 학습 계획 1-2 타이머 함정 실험 후 결정
export default function StudyTimer({ startedAtMs, studiedBeforeMs }: StudyTimerProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="study-timer">{formatElapsed(studiedBeforeMs + nowMs - startedAtMs)}</span>
  );
}
