import { CAT_HEIGHT_PX, CAT_WIDTH_PX } from '../constants';
import type { CatPose, CatType } from '../types';

// 꼬리·고개·zZ 애니메이션이 그림 안쪽 요소에 걸려 있음
// → <img>로 넣으면 CSS가 안쪽에 닿지 않으므로 SVG 내용을 그대로 넣음
// 그림은 직접 만든 정적 파일이라 innerHTML로 넣어도 안전
const svgByName = import.meta.glob<string>('../assets/cats/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function innerSvg(catType: CatType, pose: CatPose): string {
  const raw = svgByName[`../assets/cats/${catType}_${pose}.svg`] ?? '';
  return raw.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
}

export type CatSpriteProps = {
  catType: CatType;
  pose: CatPose;
  // 고양이마다 숨쉬기 박자를 어긋나게
  animationDelaySeconds?: number;
  className?: string;
  label?: string;
};

export default function CatSprite({
  catType,
  pose,
  animationDelaySeconds = 0,
  className,
  label,
}: CatSpriteProps) {
  return (
    <svg
      className={['cat', className].filter(Boolean).join(' ')}
      viewBox="0 0 200 160"
      width={CAT_WIDTH_PX}
      height={CAT_HEIGHT_PX}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ ['--d' as string]: `${-animationDelaySeconds}s` }}
      dangerouslySetInnerHTML={{ __html: innerSvg(catType, pose) }}
    />
  );
}
