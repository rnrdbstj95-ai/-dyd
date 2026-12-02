import { formatUsd } from '../utils/tradeCalc';

export default function ProductDetailModal({
  product,
  onClose,
  onAddToRfq,
  onSelectForCalc,
}) {
  if (!product) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="category-tag">{product.category}</span>
            <h3 id="modal-product-title">{product.name}</h3>
            <p className="product-en">
              {product.englishName} · HS Code {product.hsCode}
            </p>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="상세 스펙 닫기"
          >
            ✕
          </button>
        </div>

        <p className="modal-description">{product.description}</p>

        <div className="modal-grid">
          <div className="modal-panel">
            <h4>무역 거래 조건</h4>
            <dl className="spec-list tabular-nums">
              <div>
                <dt>FOB 단가</dt>
                <dd>
                  {formatUsd(product.fobUsd)} / {product.unit}
                </dd>
              </div>
              <div>
                <dt>최소주문수량 (MOQ)</dt>
                <dd>
                  {product.moq} {product.unit}
                </dd>
              </div>
              <div>
                <dt>단위 중량 / 부피</dt>
                <dd>
                  {product.weightKgPerUnit} kg / {product.cbmPerUnit} CBM
                </dd>
              </div>
              <div>
                <dt>표준 포장</dt>
                <dd>{product.packaging}</dd>
              </div>
              <div>
                <dt>주요 수출국</dt>
                <dd>{product.exportMarkets.join(', ')}</dd>
              </div>
            </dl>
          </div>

          <div className="modal-panel">
            <h4>제품 기술 사양</h4>
            <dl className="spec-list">
              {Object.entries(product.specs).map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              onSelectForCalc(product);
              onClose();
            }}
          >
            인코텀즈 원가 계산하기
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              onAddToRfq(product);
              onClose();
            }}
          >
            견적서(RFQ)에 담기
          </button>
        </div>
      </div>
    </div>
  );
}
