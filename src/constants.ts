import type { CatType, CatPose, StudyPose } from './types';

export const SEAT_COUNT = 6;

export const CATS: readonly { type: CatType; name: string; description: string }[] = [
  { type: 'white', name: '흰둥이', description: '하얀 고양이' },
  { type: 'cheese', name: '치즈', description: '주황 줄무늬' },
  { type: 'mackerel', name: '고등어', description: '회색 줄무늬' },
  { type: 'calico', name: '삼색이', description: '삼색 얼룩' },
];

export const STUDY_POSES: readonly StudyPose[] = ['study_lie', 'study_hold', 'study_perch'];

// 방 그림(src/assets/room/room-day.svg) 기준 크기와 좌석 6개의 방석 가운데 좌표
// 디자인 캔버스 "방 화면 · 공부/휴식 전환"과 같은 값
export const STAGE_WIDTH_PX = 1280;
export const STAGE_HEIGHT_PX = 824;
export const SEAT_POSITIONS_PX: readonly { x: number; y: number }[] = [
  { x: 250, y: 455 },
  { x: 570, y: 410 },
  { x: 900, y: 440 },
  { x: 400, y: 640 },
  { x: 740, y: 612 },
  { x: 1075, y: 630 },
];

// 고양이 그림 크기 (200×160 그림을 1.1배)
export const CAT_WIDTH_PX = 220;
export const CAT_HEIGHT_PX = 176;

// 자세마다 그림 맨 위 빈 공간이 달라 머리 위 표시 높이를 따로 맞춤 (그림 좌표 기준)
export const POSE_TOP_OFFSET: Record<CatPose, number> = {
  study_lie: 58,
  study_hold: 5,
  study_perch: 12,
  rest: 42,
};
