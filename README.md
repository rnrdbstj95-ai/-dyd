# 한빛글로벌무역 (HANBIT GLOBAL TRADE)

React와 Vite로 구현한 B2B 수출입 무역 플랫폼입니다.

## 주요 기능

- **수출입 품목 카탈로그**: 카테고리 필터, 품목명/HS Code/수출국 검색, 단가·납기 정렬, 상세 스펙 모달
- **인코텀즈(Incoterms 2020) 원가 계산기**: EXW, FOB, CFR, CIF, DDP 조건 및 운송 방식·도착항별 예상 비용(USD/KRW) 산출
- **선적·통관 실시간 조회**: B/L 번호 및 컨테이너 번호 조회(`HBT-2026-8841`, `HBT-2026-9012`, `HBT-2026-7730` 샘플) 및 5단계 타임라인
- **B2B 견적 요청서(RFQ)**: 견적함 수량 조절, 거래/결제 조건 선택, 공식 견적 접수 번호 발급 및 요약 복사

## 실행 방법

```sh
npm install
npm start
```

브라우저에서 [http://localhost:3000/](http://localhost:3000/)을 열어 확인합니다.

## 스크립트

- `npm test -- --run` : Vitest 단위·컴포넌트 테스트 실행
- `npm run build` : `dist/` 프로덕션 번들 생성
