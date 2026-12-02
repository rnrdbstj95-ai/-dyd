import { useMemo, useState } from 'react';
import { PRODUCT_CATEGORIES, PRODUCTS } from '../data/tradeData';
import { formatUsd } from '../utils/tradeCalc';

export default function ProductCatalog({
  rfqItems,
  onAddToRfq,
  onSelectForCalc,
  onInspectProduct,
}) {
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((product) => {
      const matchesCategory =
        selectedCategory === '전체' || product.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;

      return (
        product.name.toLowerCase().includes(query) ||
        product.englishName.toLowerCase().includes(query) ||
        product.hsCode.toLowerCase().includes(query) ||
        product.exportMarkets.some((m) => m.toLowerCase().includes(query))
      );
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.fobUsd - b.fobUsd);
    }
    if (sortBy === 'lead-asc') {
      return [...list].sort((a, b) => a.leadTimeDays - b.leadTimeDays);
    }
    return list;
  }, [selectedCategory, searchQuery, sortBy]);

  return (
    <section id="catalog" className="section-block">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">EXPORT &amp; IMPORT CATALOG</p>
            <h2>수출입 주력 품목 카탈로그</h2>
            <p className="section-desc">
              HS Code, 최소주문수량(MOQ), 인증 서류 및 FOB 기준 단가를 즉시 확인하고
              견적서에 담을 수 있습니다.
            </p>
          </div>
          <div className="catalog-controls">
            <label className="sr-only" htmlFor="catalog-search">
              품목 또는 HS 코드 검색
            </label>
            <input
              id="catalog-search"
              type="search"
              className="search-input"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="품목명, HS Code, 수출국 검색..."
            />
            <label className="sr-only" htmlFor="catalog-sort">
              정렬 기준
            </label>
            <select
              id="catalog-sort"
              className="select-input"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="default">추천 품목순</option>
              <option value="price-asc">FOB 단가 낮은순</option>
              <option value="lead-asc">납기 빠른순</option>
            </select>
          </div>
        </div>

        <div className="category-pills" role="tablist" aria-label="품목 카테고리">
          {PRODUCT_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              className={`pill-btn ${selectedCategory === category ? 'is-active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="empty-state">
            <p>검색 조건에 일치하는 무역 품목이 없습니다.</p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setSelectedCategory('전체');
                setSearchQuery('');
              }}
            >
              필터 초기화
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((product) => {
              const inRfq = rfqItems.some((item) => item.product.id === product.id);
              return (
                <article key={product.id} className="product-card">
                  <div className="product-card-top">
                    <span className="category-tag">{product.category}</span>
                    <span className="hs-badge tabular-nums">HS {product.hsCode}</span>
                  </div>

                  <h3 className="product-title">{product.name}</h3>
                  <p className="product-en">{product.englishName}</p>
                  <p className="product-desc">{product.description}</p>

                  <dl className="product-metrics tabular-nums">
                    <div>
                      <dt>FOB 기준 단가</dt>
                      <dd className="metric-price">
                        {formatUsd(product.fobUsd)} <span>/ {product.unit}</span>
                      </dd>
                    </div>
                    <div>
                      <dt>MOQ (최소주문)</dt>
                      <dd>
                        {product.moq.toLocaleString('ko-KR')} {product.unit}
                      </dd>
                    </div>
                    <div>
                      <dt>표준 리드타임</dt>
                      <dd>{product.leadTimeDays}일</dd>
                    </div>
                    <div>
                      <dt>선적항</dt>
                      <dd>{product.originPort}</dd>
                    </div>
                  </dl>

                  <div className="cert-row" aria-label="보유 인증">
                    {product.certifications.map((cert) => (
                      <span key={cert} className="cert-chip">
                        {cert}
                      </span>
                    ))}
                  </div>

                  <div className="product-actions">
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => onInspectProduct(product)}
                    >
                      상세 스펙
                    </button>
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => onSelectForCalc(product)}
                    >
                      원가 계산
                    </button>
                    <button
                      type="button"
                      className={`btn-primary ${inRfq ? 'is-added' : ''}`}
                      onClick={() => onAddToRfq(product)}
                    >
                      {inRfq ? '견적함 추가 +1' : '견적 담기'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
