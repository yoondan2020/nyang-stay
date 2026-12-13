import type { ReactNode } from 'react';
import CatSprite from '../../components/CatSprite';
import { POSE_TOP_OFFSET, SEAT_POSITIONS_PX } from '../../constants';
import { stagePx } from '../../lib/stage';
import type { CatPose, CatType } from '../../types';

export type RoomCatProps = {
  seatNo: number;
  catType: CatType;
  pose: CatPose;
  isMine: boolean;
  // 머리 위 표시 (타이머 또는 '휴식 중')
  tag?: ReactNode;
};

const CAT_TOP_FROM_SEAT_PX = 150;
const TAG_HEIGHT_GAP_PX = 38;

export default function RoomCat({ seatNo, catType, pose, isMine, tag }: RoomCatProps) {
  const { x, y } = SEAT_POSITIONS_PX[seatNo];
  const catTop = y - CAT_TOP_FROM_SEAT_PX;
  const tagTop = catTop + Math.round(POSE_TOP_OFFSET[pose] * 1.1) - TAG_HEIGHT_GAP_PX;

  return (
    <>
      <div
        className="room-cat"
        style={{ left: stagePx(x - 110), top: stagePx(catTop), width: stagePx(220) }}
      >
        {/* 고양이마다 숨쉬기 박자를 어긋나게 */}
        <CatSprite catType={catType} pose={pose} animationDelaySeconds={(seatNo * 0.77) % 3} />
      </div>
      {tag && (
        <div className="room-tag" style={{ left: stagePx(x - 56), top: stagePx(tagTop) }}>
          {tag}
        </div>
      )}
      {isMine && (
        <div className="room-me" style={{ left: stagePx(x - 92), top: stagePx(tagTop + 3) }}>
          나
        </div>
      )}
    </>
  );
}
