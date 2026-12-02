import { useState } from 'react';
import { SAMPLE_SHIPMENTS } from '../data/tradeData';

export default function ShipmentTracker() {
  const [query, setQuery] = useState(SAMPLE_SHIPMENTS[0].blNumber);
  const [activeShipment, setActiveShipment] = useState(SAMPLE_SHIPMENTS[0]);
  const [notFound, setNotFound] = useState(false);

  function handleLookup(targetCode) {
    const normalized = targetCode.trim().toUpperCase();
    const match = SAMPLE_SHIPMENTS.find(
      (item) =>
        item.blNumber.toUpperCase() === normalized ||
        item.containerNo.toUpperCase() === normalized,
    );

    if (match) {
      setActiveShipment(match);
      setNotFound(false);
    } else {
      setNotFound(true);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    handleLookup(query);
  }

  return (
    <section id="tracking" className="section-block">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">CARGO &amp; CUSTOMS VISIBILITY</p>
            <h2>선적 · 통관 실시간 조회</h2>
            <p className="section-desc">
              B/L 번호 또는 컨테이너 번호를 입력해 수출 통관, 해상·항공 운항 및 도착항
              인도 현황을 확인하세요.
            </p>
          </div>
        </div>

        <div className="tracker-shell">
          <div className="tracker-search-bar">
            <form className="tracker-form" onSubmit={handleSubmit}>
              <label className="sr-only" htmlFor="bl-input">
                B/L 또는 컨테이너 번호 입력
              </label>
              <input
                id="bl-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="B/L 번호 또는 컨테이너 번호 (예: HBT-2026-8841)"
              />
              <button type="submit" className="btn-primary">
                화물 조회
              </button>
            </form>

            <div className="sample-bl-row">
              <span>샘플 B/L:</span>
              {SAMPLE_SHIPMENTS.map((shipment) => (
                <button
                  key={shipment.blNumber}
                  type="button"
                  className={`sample-chip ${
                    activeShipment?.blNumber === shipment.blNumber && !notFound
                      ? 'is-selected'
                      : ''
                  }`}
                  onClick={() => {
                    setQuery(shipment.blNumber);
                    handleLookup(shipment.blNumber);
                  }}
                >
                  {shipment.blNumber}
                </button>
              ))}
            </div>
          </div>

          {notFound ? (
            <div className="empty-state" role="status">
              <p>
                입력하신 번호(<strong>{query}</strong>)와 일치하는 선적 건을 찾지
                못했습니다. 상단의 샘플 B/L 번호를 클릭해 조회해 보세요.
              </p>
            </div>
          ) : (
            <div className="tracker-result">
              <div className="shipment-overview">
                <div className="shipment-headline">
                  <span className="status-pill">{activeShipment.status}</span>
                  <h3>
                    {activeShipment.origin} → {activeShipment.destination}
                  </h3>
                  <p>{activeShipment.cargo}</p>
                </div>

                <dl className="shipment-meta tabular-nums">
                  <div>
                    <dt>B/L 번호</dt>
                    <dd>{activeShipment.blNumber}</dd>
                  </div>
                  <div>
                    <dt>컨테이너 / AWB</dt>
                    <dd>{activeShipment.containerNo}</dd>
                  </div>
                  <div>
                    <dt>선박 / 항공편</dt>
                    <dd>{activeShipment.vessel}</dd>
                  </div>
                  <div>
                    <dt>ETD / ETA</dt>
                    <dd>
                      {activeShipment.etd} → {activeShipment.eta}
                    </dd>
                  </div>
                  <div>
                    <dt>총 중량 / 용적</dt>
                    <dd>
                      {activeShipment.grossWeight} · {activeShipment.volumeCbm}
                    </dd>
                  </div>
                  <div>
                    <dt>거래 조건</dt>
                    <dd>{activeShipment.incoterm}</dd>
                  </div>
                </dl>
              </div>

              <ol className="milestone-timeline" aria-label="선적 진행 단계">
                {activeShipment.milestones.map((step, index) => (
                  <li
                    key={step.title}
                    className={`milestone-item ${step.done ? 'is-done' : ''} ${
                      index === activeShipment.currentStepIndex ? 'is-current' : ''
                    }`}
                  >
                    <div className="milestone-marker" aria-hidden="true">
                      {step.done ? '✓' : index + 1}
                    </div>
                    <div className="milestone-body">
                      <div className="milestone-top">
                        <strong>{step.title}</strong>
                        <span className="tabular-nums">{step.date}</span>
                      </div>
                      <span className="milestone-location">{step.location}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
