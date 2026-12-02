import { useState } from 'react';
import './App.css';
import HeaderBar from './components/HeaderBar';
import ProductCatalog from './components/ProductCatalog';
import CostCalculator from './components/CostCalculator';
import ShipmentTracker from './components/ShipmentTracker';
import RfqSection from './components/RfqSection';
import ProductDetailModal from './components/ProductDetailModal';
import { PRODUCTS } from './data/tradeData';

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el && typeof el.scrollIntoView === 'function') {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export default function App() {
  const [rfqItems, setRfqItems] = useState([
    { product: PRODUCTS[0], quantity: PRODUCTS[0].moq },
  ]);
  const [inspectedProduct, setInspectedProduct] = useState(null);
  const [calcConfig, setCalcConfig] = useState({
    productId: PRODUCTS[0].id,
    unitPriceUsd: PRODUCTS[0].fobUsd,
    quantity: PRODUCTS[0].moq,
    incoterm: 'CIF',
    shippingMode: '20ft_fcl',
    portId: 'USLAX',
  });
  const [rfqDefaults, setRfqDefaults] = useState({
    incoterm: 'CIF',
    portId: 'USLAX',
    version: 0,
  });

  function handleAddToRfq(product, customQuantity) {
    const qtyToAdd = customQuantity || product.moq;
    setRfqItems((current) => {
      const exists = current.find((item) => item.product.id === product.id);
      if (exists) {
        return current.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + qtyToAdd }
            : item,
        );
      }
      return [...current, { product, quantity: qtyToAdd }];
    });
  }

  function handleUpdateRfqQty(productId, nextQty) {
    setRfqItems((current) =>
      current.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.max(1, nextQty) }
          : item,
      ),
    );
  }

  function handleRemoveRfqItem(productId) {
    setRfqItems((current) =>
      current.filter((item) => item.product.id !== productId),
    );
  }

  function handleSelectForCalc(product) {
    setCalcConfig((current) => ({
      ...current,
      productId: product.id,
      unitPriceUsd: product.fobUsd,
      quantity: product.moq,
    }));
    scrollToSection('calculator');
  }

  function handleApplyCalcToRfq(product, config) {
    setRfqItems((current) => {
      const exists = current.find((item) => item.product.id === product.id);
      if (exists) {
        return current.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: config.quantity }
            : item,
        );
      }
      return [...current, { product, quantity: config.quantity }];
    });
    setRfqDefaults((current) => ({
      incoterm: config.incoterm,
      portId: config.portId,
      version: current.version + 1,
    }));
    scrollToSection('rfq-section');
  }

  return (
    <div id="top" className="trade-app">
      <HeaderBar
        rfqCount={rfqItems.length}
        onOpenRfq={() => scrollToSection('rfq-section')}
      />

      <main>
        <section className="hero-section">
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="hero-badge">
                <span className="pulse-dot" aria-hidden="true" />
                AEO 종합인증우수업체 · FTA 원산지 인증수출자
              </div>
              <h1>
                전 세계 38개국을 잇는
                <br />
                <span>스마트 B2B 수출입 파트너</span>
              </h1>
              <p className="hero-lead">
                한빛글로벌무역은 산업기계·친환경 소재·K-푸드·ESS 모듈의 해외 바이어
                매칭부터 인코텀즈별 원가 설계, 해상·항공 포워딩 및 수출입 통관까지
                원스톱으로 수행합니다.
              </p>

              <div className="hero-actions">
                <a href="#catalog" className="btn-primary btn-lg">
                  수출입 품목 카탈로그
                </a>
                <a href="#calculator" className="btn-outline-light btn-lg">
                  인코텀즈 원가 계산기
                </a>
              </div>

              <dl className="hero-stats tabular-nums">
                <div>
                  <dt>직거래 수출입 국가</dt>
                  <dd>38개국</dd>
                </div>
                <div>
                  <dt>정시 통관·선적 준수율</dt>
                  <dd>99.2%</dd>
                </div>
                <div>
                  <dt>공식 견적(PI) 회신</dt>
                  <dd>24시간 내</dd>
                </div>
                <div>
                  <dt>연간 컨테이너 물동량</dt>
                  <dd>14,800 TEU</dd>
                </div>
              </dl>
            </div>

            <aside className="hero-visual" aria-label="글로벌 물류 네트워크 현황">
              <div className="corridor-card">
                <div className="corridor-top">
                  <span className="corridor-title">ACTIVE TRADE CORRIDORS</span>
                  <span className="corridor-live">LIVE SCHEDULE</span>
                </div>

                <svg
                  className="corridor-map"
                  viewBox="0 0 380 175"
                  fill="none"
                  role="img"
                  aria-label="부산항 중심 글로벌 해상 및 항공 항로 다이어그램"
                >
                  <path
                    d="M24 135 Q120 42 215 92 T352 46"
                    stroke="#2dd4bf"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                  />
                  <path
                    d="M215 92 Q278 135 344 128"
                    stroke="#60a5fa"
                    strokeWidth="1.8"
                    strokeDasharray="4 4"
                  />
                  <circle cx="215" cy="92" r="7" fill="#2dd4bf" />
                  <circle cx="215" cy="92" r="14" stroke="#2dd4bf" strokeOpacity="0.35" />
                  <circle cx="24" cy="135" r="5" fill="#f8fafc" />
                  <circle cx="352" cy="46" r="5" fill="#f8fafc" />
                  <circle cx="344" cy="128" r="5" fill="#93c5fd" />
                  <text x="190" y="72" fill="#f8fafc" fontSize="11" fontWeight="700">
                    KRPUS 부산항
                  </text>
                  <text x="12" y="156" fill="#cbd5e1" fontSize="10">
                    NLRTM 로테르담 (29d)
                  </text>
                  <text x="275" y="34" fill="#cbd5e1" fontSize="10">
                    USLAX 로스앤젤레스 (14d)
                  </text>
                  <text x="270" y="148" fill="#bfdbfe" fontSize="10">
                    SGSIN 싱가포르 (8d)
                  </text>
                </svg>

                <div className="corridor-routes tabular-nums">
                  <div className="route-row">
                    <span>부산신항 → 로테르담</span>
                    <strong>주 3항차 · CIF/DDP</strong>
                  </div>
                  <div className="route-row">
                    <span>부산항 → 로스앤젤레스</span>
                    <strong>주 5항차 · FOB/CIF</strong>
                  </div>
                  <div className="route-row">
                    <span>인천공항 → 프랑크푸르트</span>
                    <strong>매일 특송 · AIR DDP</strong>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </section>

        <ProductCatalog
          rfqItems={rfqItems}
          onAddToRfq={handleAddToRfq}
          onSelectForCalc={handleSelectForCalc}
          onInspectProduct={setInspectedProduct}
        />

        <CostCalculator
          config={calcConfig}
          onChangeConfig={setCalcConfig}
          onApplyToRfq={handleApplyCalcToRfq}
        />

        <ShipmentTracker />

        <RfqSection
          key={rfqDefaults.version}
          rfqItems={rfqItems}
          defaultIncoterm={rfqDefaults.incoterm}
          defaultPortId={rfqDefaults.portId}
          onUpdateQty={handleUpdateRfqQty}
          onRemoveItem={handleRemoveRfqItem}
          onClearItems={() => setRfqItems([])}
        />
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <strong className="footer-brand">한빛글로벌무역 (HANBIT TRADE Corp.)</strong>
            <p className="footer-copy">
              수출입 통관, FTA 원산지 증명, 글로벌 물류 및 B2B 바이어 매칭 전문
              종합무역상사.
            </p>
            <p className="footer-meta">
              서울특별시 강남구 테헤란로 412 한빛무역타워 14F · 무역업고유번호
              1104-8921-00
            </p>
          </div>

          <div className="footer-cols">
            <div>
              <h4>해외 지사 · 물류 거점</h4>
              <ul>
                <li>부산항 보세물류센터 (KRPUS)</li>
                <li>미국 로스앤젤레스 지사 (USLAX)</li>
                <li>네덜란드 로테르담 허브 (NLRTM)</li>
                <li>싱가포르 동남아 데스크 (SGSIN)</li>
              </ul>
            </div>
            <div>
              <h4>대표 문의</h4>
              <ul>
                <li>export@hanbit-trade.co.kr</li>
                <li>+82-2-6000-4820 (수출입 상담)</li>
                <li>평일 09:00 ~ 18:00 KST</li>
              </ul>
            </div>
          </div>
        </div>
      </footer>

      <ProductDetailModal
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
        onAddToRfq={handleAddToRfq}
        onSelectForCalc={handleSelectForCalc}
      />
    </div>
  );
}
