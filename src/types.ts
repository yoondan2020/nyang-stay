// 그림 파일 이름(src/assets/cats/{CatType}_{CatPose}.svg)과 DB의 profiles.cat_type 값이 같아야 함
export type CatType = 'white' | 'cheese' | 'mackerel' | 'calico';

export type StudyStatus = 'studying' | 'resting';

export type StudyPose = 'study_lie' | 'study_hold' | 'study_perch';

export type CatPose = StudyPose | 'rest';

// join_room() 결과
export type SeatAssignment = {
  roomId: number;
  seatNo: number;
};

// Presence에 싣는 데이터 (docs/05-conventions.md 4-2)
// 모든 곳에서 이 타입 하나만 씀
export type SeatPresence = {
  user_id: string;
  cat_type: CatType;
  seat_no: number;
  status: StudyStatus;
  // 상태가 바뀐 시각 (ISO 문자열)
  status_since: string;
  // 이번 공부 구간 전까지 쌓인 공부 시간
  studied_before_ms: number;
  // 공부 중 자세 (공부를 시작할 때마다 랜덤) → 모든 화면에서 같은 자세로 보이게
  pose: StudyPose;
};
