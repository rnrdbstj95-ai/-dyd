import { FX_RATES } from '../data/tradeData';

export default function HeaderBar({ rfqCount, onOpenRfq }) {
  return (
    <header className="site-header">
      <div className="fx-strip" aria-label="기준 환율 정보">
        <div className="container fx-strip-inner">
          <span className="fx-tag">수출입 기준 고시환율 (참고)</span>
          <ul className="fx-list">
            {FX_RATES.map((item) => (
              <li key={item.code} className="fx-item tabular-nums">
                <span className="fx-pair">{item.label}</span>
                <strong>{item.rate.toLocaleString('ko-KR')}</strong>
                <span className={`fx-delta fx-${item.trend}`}>
                  {item.trend === 'up' ? '▲' : '▼'} {item.change}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="nav-bar">
        <div className="container nav-bar-inner">
          <a className="brand-logo" href="#top" aria-label="한빛글로벌무역 홈">
            <svg
              className="brand-emblem"
              width="34"
              height="34"
              viewBox="0 0 36 36"
              fill="none"
              aria-hidden="true"
            >
              <rect width="36" height="36" rx="8" fill="#0b1f33" />
              <path
                d="M8 21.5C11.5 19.5 14.5 19.5 18 21.5C21.5 23.5 24.5 23.5 28 21.5"
                stroke="#2dd4bf"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M18 8V20M18 8L25 14.5H18V8Z"
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M11 26.5H25"
                stroke="#94a3b8"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <span className="brand-text">
              <strong>한빛글로벌무역</strong>
              <span>HANBIT GLOBAL TRADE</span>
            </span>
          </a>

          <nav className="main-nav" aria-label="주요 메뉴">
            <a href="#catalog">품목 카탈로그</a>
            <a href="#calculator">인코텀즈 계산기</a>
            <a href="#tracking">선적·통관 조회</a>
            <a href="#rfq-section">거래 문의</a>
          </nav>

          <button
            type="button"
            className="rfq-trigger-btn"
            onClick={onOpenRfq}
          >
            <span>견적함 (RFQ)</span>
            <span className="rfq-badge tabular-nums">{rfqCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
