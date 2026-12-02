import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import App from './App';

test('renders Hanbit Global Trade hero and main sections', () => {
  render(<App />);

  expect(
    screen.getByRole('heading', { name: /스마트 B2B 수출입 파트너/i }),
  ).toBeDefined();
  expect(
    screen.getByRole('heading', { name: '수출입 주력 품목 카탈로그' }),
  ).toBeDefined();
  expect(
    screen.getByRole('heading', { name: '수출입 원가 · 인코텀즈 견적 계산기' }),
  ).toBeDefined();
  expect(
    screen.getByRole('heading', { name: '선적 · 통관 실시간 조회' }),
  ).toBeDefined();
});

test('filters catalog by category and search query', () => {
  render(<App />);
  const catalogSection = document.getElementById('catalog');

  fireEvent.click(screen.getByRole('tab', { name: 'K-푸드·농수산' }));
  expect(
    within(catalogSection).getByText('유기농 구운 김 스낵 벌크팩 (수출전용)'),
  ).toBeDefined();
  expect(
    within(catalogSection).queryByText('고정밀 CNC 서보 밸브 어셈블리'),
  ).toBeNull();

  fireEvent.click(screen.getByRole('tab', { name: '전체' }));
  fireEvent.change(screen.getByLabelText('품목 또는 HS 코드 검색'), {
    target: { value: '8507.60' },
  });
  expect(
    within(catalogSection).getByText(
      '산업용 리튬인산철(LFP) ESS 모듈 48V 100Ah',
    ),
  ).toBeDefined();
});

test('updates landed cost when switching Incoterms to EXW and opens spec modal', () => {
  render(<App />);

  fireEvent.click(screen.getByRole('radio', { name: 'EXW' }));
  const calcSection = document.getElementById('calculator');
  expect(within(calcSection).getByText('EXW 조건 산출')).toBeDefined();
  expect(calcSection.querySelector('.total-usd').textContent).toBe('$8,400');

  const detailButtons = screen.getAllByRole('button', { name: '상세 스펙' });
  fireEvent.click(detailButtons[0]);
  expect(screen.getByRole('dialog')).toBeDefined();
  fireEvent.click(screen.getByRole('button', { name: '상세 스펙 닫기' }));
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('adds item to RFQ basket and submits official RFQ', () => {
  render(<App />);

  const rfqSection = document.getElementById('rfq-section');
  expect(within(rfqSection).getByText('선택된 견적 품목 (1)')).toBeDefined();

  fireEvent.change(screen.getByLabelText('회사명 (영문/국문) *'), {
    target: { value: '테스트무역(주)' },
  });
  fireEvent.change(screen.getByLabelText('담당자명 / 직함 *'), {
    target: { value: '박지훈 팀장' },
  });
  fireEvent.change(screen.getByLabelText('업무용 이메일 *'), {
    target: { value: 'trade@testcorp.co.kr' },
  });

  fireEvent.click(
    screen.getByRole('button', { name: '공식 견적서(PI) 요청 제출하기' }),
  );

  expect(
    screen.getByText(/공식 견적 요청이 접수되었습니다 \(RFQ-2026-/),
  ).toBeDefined();
});

test('looks up shipment tracking by sample B/L number', () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: 'HBT-2026-7730' }));
  expect(screen.getByText('수입 통관 및 최종 배송 완료')).toBeDefined();
  expect(screen.getByText('KOREAN AIR CARGO KE901')).toBeDefined();
});
