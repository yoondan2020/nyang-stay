import { STAGE_WIDTH_PX } from '../constants';

// 방 그림 기준(1280px 폭) 크기를 화면 폭에 맞춰 줄이고 늘림
// 무대에 container-type: inline-size가 있어야 cqw가 무대 폭 기준이 됨
export function stagePx(designPx: number): string {
  return `calc(${designPx} * 100cqw / ${STAGE_WIDTH_PX})`;
}
