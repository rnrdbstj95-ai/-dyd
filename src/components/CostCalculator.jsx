import { useMemo } from 'react';
import {
  DESTINATION_PORTS,
  INCOTERMS,
  PRODUCTS,
  SHIPPING_MODES,
} from '../data/tradeData';
import {
  calculateLandedCost,
  formatKrw,
  formatNumber,
  formatUsd,
} from '../utils/tradeCalc';

export default function CostCalculator({ config, onChangeConfig, onApplyToRfq }) {
  const selectedProduct = useMemo(
    () => PRODUCTS.find((p) => p.id === config.productId) || PRODUCTS[0],
    [config.productId],
  );

  const selectedIncoterm = useMemo(
    () => INCOTERMS.find((term) => term.code === config.incoterm) || INCOTERMS[1],
    [config.incoterm],
  );

  const result = useMemo(
    () =>
      calculateLandedCost({
        unitPriceUsd: config.unitPriceUsd,
        quantity: config.quantity,
        incoterm: config.incoterm,
        shippingMode: config.shippingMode,
        portId: config.portId,
        unitWeightKg: selectedProduct.weightKgPerUnit,
        dutyRatePercent: selectedProduct.dutyRatePercent,
      }),
    [config, selectedProduct],
  );

  function handleProductChange(productId) {
    const next = PRODUCTS.find((p) => p.id === productId);
    if (!next) return;
    onChangeConfig({
      ...config,
      productId: next.id,
      unitPriceUsd: next.fobUsd,
      quantity: next.moq,
    });
  }

  return (
    <section id="calculator" className="section-block section-tinted">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">LANDED COST &amp; INCOTERMS SIMULATOR</p>
            <h2>수출입 원가 · 인코텀즈 견적 계산기</h2>
            <p className="section-desc">
              거래 조건(EXW~DDP), 운송 수단, 목적항에 따른 물류비·적하보험·예상 관부가세를
              실시간으로 시뮬레이션합니다.
            </p>
          </div>
        </div>

        <div className="calc-layout">
          <form className="calc-form" onSubmit={(e) => e.preventDefault()}>
            <div className="form-row">
              <div className="field-group">
                <label htmlFor="calc-product">대상 품목 선택</label>
                <select
                  id="calc-product"
                  value={config.productId}
                  onChange={(e) => handleProductChange(e.target.value)}
                >
                  {PRODUCTS.map((item) => (
                    <option key={item.id} value={item.id}>
                      [{item.id}] {item.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row two-col">
              <div className="field-group">
                <label htmlFor="calc-unit-price">
                  FOB 단가 (USD / {selectedProduct.unit})
                </label>
                <input
                  id="calc-unit-price"
                  type="number"
                  min="1"
                  step="1"
                  className="tabular-nums"
                  value={config.unitPriceUsd}
                  onChange={(e) =>
                    onChangeConfig({
                      ...config,
                      unitPriceUsd: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>

              <div className="field-group">
                <label htmlFor="calc-quantity">
                  주문 수량 ({selectedProduct.unit})
                </label>
                <input
                  id="calc-quantity"
                  type="number"
                  min="1"
                  step="1"
                  className="tabular-nums"
                  value={config.quantity}
                  onChange={(e) =>
                    onChangeConfig({
                      ...config,
                      quantity: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                />
              </div>
            </div>

            <div className="field-group">
              <span className="field-label">인코텀즈 (Incoterms 2020)</span>
              <div className="incoterm-tabs" role="radiogroup" aria-label="인코텀즈 선택">
                {INCOTERMS.map((term) => (
                  <button
                    key={term.code}
                    type="button"
                    role="radio"
                    aria-checked={config.incoterm === term.code}
                    className={`term-btn ${config.incoterm === term.code ? 'is-active' : ''}`}
                    onClick={() =>
                      onChangeConfig({ ...config, incoterm: term.code })
                    }
                  >
                    {term.code}
                  </button>
                ))}
              </div>
              <p className="field-hint">{selectedIncoterm.summary}</p>
            </div>

            <div className="form-row two-col">
              <div className="field-group">
                <label htmlFor="calc-mode">운송 방식</label>
                <select
                  id="calc-mode"
                  value={config.shippingMode}
                  onChange={(e) =>
                    onChangeConfig({ ...config, shippingMode: e.target.value })
                  }
                >
                  {SHIPPING_MODES.map((mode) => (
                    <option key={mode.id} value={mode.id}>
                      {mode.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="calc-port">도착항 (POD)</label>
                <select
                  id="calc-port"
                  value={config.portId}
                  onChange={(e) =>
                    onChangeConfig({ ...config, portId: e.target.value })
                  }
                >
                  {DESTINATION_PORTS.map((port) => (
                    <option key={port.id} value={port.id}>
                      {port.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </form>

          <aside className="calc-summary" aria-label="예상 견적 내역">
            <div className="summary-head">
              <div>
                <span className="summary-badge">{config.incoterm} 조건 산출</span>
                <h3>예상 무역 견적서 (Proforma Estimate)</h3>
              </div>
              <span className="transit-pill tabular-nums">
                예상 운송 {result.estimatedTransitDays}일
              </span>
            </div>

            <dl className="ledger-list tabular-nums">
              <div>
                <dt>
                  물품 대금 ({formatNumber(config.quantity, 0)} {selectedProduct.unit})
                </dt>
                <dd>{formatUsd(result.goodsSubtotalUsd)}</dd>
              </div>
              <div>
                <dt>수출 통관 및 항만 부대비용</dt>
                <dd>{formatUsd(result.exportClearanceUsd)}</dd>
              </div>
              <div>
                <dt>국제 운임 ({result.modeLabel.split(' ')[0]})</dt>
                <dd>{formatUsd(result.freightUsd)}</dd>
              </div>
              <div>
                <dt>해상/항공 적하보험료 (0.38%)</dt>
                <dd>{formatUsd(result.insuranceUsd)}</dd>
              </div>
              <div>
                <dt>수입 관세·통관 대행 (DDP 적용 시)</dt>
                <dd>{formatUsd(result.importDutyUsd)}</dd>
              </div>
            </dl>

            <div className="summary-total tabular-nums">
              <div>
                <span className="total-label">총 예상 거래 금액</span>
                <strong className="total-usd">{formatUsd(result.totalUsd)}</strong>
                <span className="total-krw">원화 환산 약 {formatKrw(result.totalKrw)}</span>
              </div>
              <div className="unit-landed">
                <span>단위당 도착원가</span>
                <strong>
                  {formatUsd(result.perUnitUsd)} / {selectedProduct.unit}
                </strong>
                <span>총 중량 {formatNumber(result.totalMetricTons, 2)} MT</span>
              </div>
            </div>

            <button
              type="button"
              className="btn-primary btn-full"
              onClick={() => onApplyToRfq(selectedProduct, config)}
            >
              이 조건으로 공식 견적(RFQ) 요청하기
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}
