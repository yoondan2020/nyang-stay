import type { ReactNode } from 'react';

export type NoticeProps = { title: string; children: ReactNode; onRetry?: () => void };

// 방에 들어가기 전 화면 전체를 덮는 안내 (연결 정보 없음, 로그인 실패)
export default function Notice({ title, children, onRetry }: NoticeProps) {
  return (
    <div className="dialog-backdrop dialog-backdrop--plain">
      <div className="dialog-card" role="alert">
        <p className="dialog-card__title">{title}</p>
        <p className="dialog-card__text">{children}</p>
        {onRetry && (
          <button type="button" className="pill-button pill-button--navy" onClick={onRetry}>
            다시 시도
          </button>
        )}
      </div>
    </div>
  );
}
