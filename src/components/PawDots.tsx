// 기다리는 중 표시: 발자국 세 개가 차례로 튀어오름
export default function PawDots() {
  return (
    <div className="paw-dots" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <svg key={index} viewBox="0 0 24 24" style={{ animationDelay: `${index * 0.2}s` }}>
          <ellipse cx="12" cy="15" rx="5.5" ry="4.5" />
          <circle cx="6" cy="8.5" r="2.2" />
          <circle cx="12" cy="6" r="2.2" />
          <circle cx="18" cy="8.5" r="2.2" />
        </svg>
      ))}
    </div>
  );
}
