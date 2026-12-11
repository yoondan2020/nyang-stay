import { useState } from 'react';
import CatSprite from '../../components/CatSprite';
import PawDots from '../../components/PawDots';
import { CATS } from '../../constants';
import type { CatType, SeatAssignment } from '../../types';
import CatCard from './CatCard';
import { enterRoom } from './enterRoom';
import { errorMessage } from '../../lib/errorMessage';

type Phase = { status: 'picking' } | { status: 'joining' } | { status: 'failed'; message: string };

export type CatSelectScreenProps = {
  userId: string;
  initialCatType: CatType | null;
  onEntered: (seat: SeatAssignment, catType: CatType) => void;
};

export default function CatSelectScreen({
  userId,
  initialCatType,
  onEntered,
}: CatSelectScreenProps) {
  const [selected, setSelected] = useState<CatType | null>(initialCatType);
  const [phase, setPhase] = useState<Phase>({ status: 'picking' });
  const selectedCat = CATS.find((cat) => cat.type === selected);
  const isBusy = phase.status !== 'picking';

  async function handleEnter() {
    if (!selected) return;
    setPhase({ status: 'joining' });
    try {
      const seat = await enterRoom(userId, selected);
      onEntered(seat, selected);
    } catch (error) {
      setPhase({ status: 'failed', message: errorMessage(error) });
    }
  }

  return (
    <main className="select">
      <header className="select__header">
        <h1 className="select__title">냥스테이</h1>
        <p className="select__subtitle">가입 없이 고양이로 들어가는 온라인 독서실</p>
        <h2 className="select__prompt">함께 공부할 고양이를 골라 주세요</h2>
      </header>

      <div className="select__cards">
        {CATS.map((cat) => (
          <CatCard
            key={cat.type}
            catType={cat.type}
            name={cat.name}
            description={cat.description}
            isSelected={cat.type === selected}
            isDisabled={isBusy}
            onSelect={setSelected}
          />
        ))}
      </div>

      <div className="select__floor">
        <button
          type="button"
          className="pill-button pill-button--navy select__enter"
          disabled={!selectedCat || isBusy}
          onClick={handleEnter}
        >
          {selectedCat ? `${selectedCat.name}로 입장하기` : '고양이를 골라 주세요'}
        </button>
        <p className="select__hint">
          따로 로그인하지 않아도 돼요. 들어오면 바로 공부 시간이 흘러요.
        </p>
      </div>

      {isBusy && selected && (
        <div className="dialog-backdrop">
          <div className="dialog-card" role={phase.status === 'failed' ? 'alertdialog' : 'status'}>
            {phase.status === 'joining' ? (
              <>
                <CatSprite catType={selected} pose="study_perch" className="dialog-card__art" />
                <p className="dialog-card__title">자리를 찾고 있어요</p>
                <p className="dialog-card__text">사람이 있는 방부터 빈자리를 찾아요.</p>
                <PawDots />
              </>
            ) : (
              <>
                <CatSprite catType={selected} pose="rest" className="dialog-card__art" />
                <p className="dialog-card__title">자리를 못 찾았어요</p>
                <p className="dialog-card__text">잠깐 연결이 늦어졌어요. 다시 시도해 주세요.</p>
                {phase.status === 'failed' && (
                  <p className="dialog-card__detail">{phase.message}</p>
                )}
                <div className="dialog-card__actions">
                  <button
                    type="button"
                    className="pill-button pill-button--white"
                    onClick={() => setPhase({ status: 'picking' })}
                  >
                    닫기
                  </button>
                  <button
                    type="button"
                    className="pill-button pill-button--navy"
                    onClick={handleEnter}
                  >
                    다시 시도
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
