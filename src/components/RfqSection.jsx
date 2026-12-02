import { useState } from 'react';
import { DESTINATION_PORTS, INCOTERMS } from '../data/tradeData';
import { formatUsd } from '../utils/tradeCalc';

export default function RfqSection({
  rfqItems,
  defaultIncoterm,
  defaultPortId,
  onUpdateQty,
  onRemoveItem,
  onClearItems,
}) {
  const [company, setCompany] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [incoterm, setIncoterm] = useState(defaultIncoterm || 'FOB');
  const [portId, setPortId] = useState(defaultPortId || 'USLAX');
  const [paymentTerm, setPaymentTerm] = useState('T/T 30% 선금 · 70% B/L 사본');
  const [notes, setNotes] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [copied, setCopied] = useState(false);

  const estimatedTotalUsd = rfqItems.reduce(
    (sum, item) => sum + item.product.fobUsd * item.quantity,
    0,
  );

  function handleSubmit(event) {
    event.preventDefault();
    if (!company.trim() || !contactName.trim() || !email.trim()) return;

    const refCode = `RFQ-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const port = DESTINATION_PORTS.find((p) => p.id === portId);

    setSubmittedTicket({
      refCode,
      company: company.trim(),
      contactName: contactName.trim(),
      email: email.trim(),
      incoterm,
      portName: port ? port.name : portId,
      paymentTerm,
      notes: notes.trim(),
      items: rfqItems.map((entry) => ({
        id: entry.product.id,
        name: entry.product.name,
        unit: entry.product.unit,
        quantity: entry.quantity,
        subtotalUsd: entry.product.fobUsd * entry.quantity,
      })),
      estimatedTotalUsd,
    });
    setCopied(false);
    onClearItems();
  }

  async function copySummary() {
    if (!submittedTicket) return;
    const lines = [
      `[한빛글로벌무역 견적 접수 확인] ${submittedTicket.refCode}`,
      `요청사: ${submittedTicket.company} (${submittedTicket.contactName} / ${submittedTicket.email})`,
      `조건: ${submittedTicket.incoterm} · 도착항 ${submittedTicket.portName} · ${submittedTicket.paymentTerm}`,
      ...submittedTicket.items.map(
        (i) => `- ${i.name}: ${i.quantity} ${i.unit} (${formatUsd(i.subtotalUsd)})`,
      ),
      `예상 FOB 합계: ${formatUsd(submittedTicket.estimatedTotalUsd)}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section id="rfq-section" className="section-block section-tinted">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">REQUEST FOR QUOTATION (RFQ)</p>
            <h2>B2B 무역 견적 요청 및 소싱 문의</h2>
            <p className="section-desc">
              견적함에 담은 품목 또는 신규 수입·수출 소싱 요청을 접수하시면 영업일 기준
              24시간 이내에 공식 견적서(Proforma Invoice)를 발송해 드립니다.
            </p>
          </div>
        </div>

        {submittedTicket ? (
          <div className="rfq-confirmation" role="status">
            <div className="confirmation-badge">접수 완료</div>
            <h3>공식 견적 요청이 접수되었습니다 ({submittedTicket.refCode})</h3>
            <p>
              <strong>{submittedTicket.company}</strong> ({submittedTicket.contactName})님,
              담당 무역 매니저가 <strong>{submittedTicket.email}</strong>로 정식 PI 및
              선적 일정을 회신드릴 예정입니다.
            </p>
            <div className="confirmation-meta tabular-nums">
              <span>거래조건: {submittedTicket.incoterm}</span>
              <span>도착항: {submittedTicket.portName}</span>
              <span>결제조건: {submittedTicket.paymentTerm}</span>
              {submittedTicket.items.length > 0 && (
                <span>
                  품목 {submittedTicket.items.length}건 · 예상 FOB{' '}
                  {formatUsd(submittedTicket.estimatedTotalUsd)}
                </span>
              )}
            </div>
            <div className="confirmation-actions">
              <button type="button" className="btn-secondary" onClick={copySummary}>
                {copied ? '요약 복사됨 ✓' : '견적 요약 복사'}
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setSubmittedTicket(null)}
              >
                새 견적 요청 작성
              </button>
            </div>
          </div>
        ) : (
          <div className="rfq-layout">
            <div className="rfq-basket">
              <div className="basket-header">
                <h3>선택된 견적 품목 ({rfqItems.length})</h3>
                {rfqItems.length > 0 && (
                  <button
                    type="button"
                    className="text-link-btn"
                    onClick={onClearItems}
                  >
                    전체 비우기
                  </button>
                )}
              </div>

              {rfqItems.length === 0 ? (
                <div className="basket-empty">
                  <p>
                    아직 견적함에 담긴 품목이 없습니다. 상단 카탈로그에서{' '}
                    <strong>견적 담기</strong>를 누르거나, 우측 양식으로 맞춤 소싱을
                    문의하세요.
                  </p>
                </div>
              ) : (
                <>
                  <ul className="basket-list">
                    {rfqItems.map(({ product, quantity }) => (
                      <li key={product.id} className="basket-item">
                        <div className="basket-item-info">
                          <strong>{product.name}</strong>
                          <span className="tabular-nums">
                            {formatUsd(product.fobUsd)} / {product.unit} · MOQ{' '}
                            {product.moq}
                          </span>
                        </div>
                        <div className="basket-item-controls tabular-nums">
                          <button
                            type="button"
                            aria-label={`${product.name} 수량 감소`}
                            onClick={() =>
                              onUpdateQty(product.id, Math.max(1, quantity - product.moq))
                            }
                          >
                            −
                          </button>
                          <span>
                            {quantity} {product.unit}
                          </span>
                          <button
                            type="button"
                            aria-label={`${product.name} 수량 증가`}
                            onClick={() => onUpdateQty(product.id, quantity + product.moq)}
                          >
                            +
                          </button>
                          <button
                            type="button"
                            className="remove-item-btn"
                            aria-label={`${product.name} 삭제`}
                            onClick={() => onRemoveItem(product.id)}
                          >
                            삭제
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="basket-total tabular-nums">
                    <span>예상 FOB 합계</span>
                    <strong>{formatUsd(estimatedTotalUsd)}</strong>
                  </div>
                </>
              )}
            </div>

            <form className="rfq-form" onSubmit={handleSubmit}>
              <div className="form-row two-col">
                <div className="field-group">
                  <label htmlFor="rfq-company">회사명 (영문/국문) *</label>
                  <input
                    id="rfq-company"
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="예: (주)한빛인터내셔널"
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="rfq-contact">담당자명 / 직함 *</label>
                  <input
                    id="rfq-contact"
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="예: 김서연 과장"
                  />
                </div>
              </div>

              <div className="form-row two-col">
                <div className="field-group">
                  <label htmlFor="rfq-email">업무용 이메일 *</label>
                  <input
                    id="rfq-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="buyer@company.com"
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="rfq-payment">희망 결제 조건</label>
                  <select
                    id="rfq-payment"
                    value={paymentTerm}
                    onChange={(e) => setPaymentTerm(e.target.value)}
                  >
                    <option value="T/T 30% 선금 · 70% B/L 사본">
                      T/T 30% 선금 · 70% B/L 사본
                    </option>
                    <option value="Irrevocable L/C at sight">
                      Irrevocable L/C at sight (일람불 신용장)
                    </option>
                    <option value="D/A 60일 (수출보험 승인 시)">
                      D/A 60일 (무역보험공사 승인 시)
                    </option>
                  </select>
                </div>
              </div>

              <div className="form-row two-col">
                <div className="field-group">
                  <label htmlFor="rfq-incoterm">희망 인코텀즈</label>
                  <select
                    id="rfq-incoterm"
                    value={incoterm}
                    onChange={(e) => setIncoterm(e.target.value)}
                  >
                    {INCOTERMS.map((term) => (
                      <option key={term.code} value={term.code}>
                        {term.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field-group">
                  <label htmlFor="rfq-port">도착항 / 국가</label>
                  <select
                    id="rfq-port"
                    value={portId}
                    onChange={(e) => setPortId(e.target.value)}
                  >
                    {DESTINATION_PORTS.map((port) => (
                      <option key={port.id} value={port.id}>
                        {port.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field-group">
                <label htmlFor="rfq-notes">상세 요청사항 (OEM 라벨링, 인증 서류 등)</label>
                <textarea
                  id="rfq-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="희망 납기일, FTA 원산지증명서 발급 여부, 샘플 요청 사항 등을 기재해 주세요."
                />
              </div>

              <button type="submit" className="btn-primary btn-full">
                공식 견적서(PI) 요청 제출하기
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
