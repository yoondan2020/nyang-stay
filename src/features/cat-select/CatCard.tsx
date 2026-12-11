import CatSprite from '../../components/CatSprite';
import type { CatType } from '../../types';

export type CatCardProps = {
  catType: CatType;
  name: string;
  description: string;
  isSelected: boolean;
  isDisabled: boolean;
  onSelect: (catType: CatType) => void;
};

export default function CatCard({
  catType,
  name,
  description,
  isSelected,
  isDisabled,
  onSelect,
}: CatCardProps) {
  return (
    <button
      type="button"
      className={`cat-card cat-card--${catType}`}
      aria-pressed={isSelected}
      disabled={isDisabled}
      onClick={() => onSelect(catType)}
    >
      <CatSprite catType={catType} pose="study_perch" className="cat-card__art" />
      <span className="cat-card__name">{name}</span>
      <span className="cat-card__description">{description}</span>
      {isSelected && (
        <span className="cat-card__check" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M5 12.5 10 17 19 7.5" />
          </svg>
        </span>
      )}
    </button>
  );
}
