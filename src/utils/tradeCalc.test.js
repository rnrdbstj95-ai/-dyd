import { describe, expect, test } from 'vitest';
import { calculateLandedCost, formatKrw, formatUsd } from './tradeCalc';

describe('calculateLandedCost', () => {
  test('EXW excludes export clearance, freight, insurance, and import duty', () => {
    const res = calculateLandedCost({
      unitPriceUsd: 100,
      quantity: 10,
      incoterm: 'EXW',
      shippingMode: '20ft_fcl',
      portId: 'USLAX',
      unitWeightKg: 20,
      dutyRatePercent: 5,
    });

    expect(res.goodsSubtotalUsd).toBe(1000);
    expect(res.exportClearanceUsd).toBe(0);
    expect(res.freightUsd).toBe(0);
    expect(res.insuranceUsd).toBe(0);
    expect(res.importDutyUsd).toBe(0);
    expect(res.totalUsd).toBe(1000);
  });

  test('CIF includes clearance, freight, and insurance while DDP adds import duty', () => {
    const cif = calculateLandedCost({
      unitPriceUsd: 400,
      quantity: 20,
      incoterm: 'CIF',
      shippingMode: '20ft_fcl',
      portId: 'NLRTM',
      unitWeightKg: 15,
      dutyRatePercent: 5,
    });
    const ddp = calculateLandedCost({
      unitPriceUsd: 400,
      quantity: 20,
      incoterm: 'DDP',
      shippingMode: '20ft_fcl',
      portId: 'NLRTM',
      unitWeightKg: 15,
      dutyRatePercent: 5,
    });

    expect(cif.exportClearanceUsd).toBeGreaterThan(0);
    expect(cif.freightUsd).toBeGreaterThan(0);
    expect(cif.insuranceUsd).toBeGreaterThan(0);
    expect(cif.importDutyUsd).toBe(0);

    expect(ddp.importDutyUsd).toBeGreaterThan(0);
    expect(ddp.totalUsd).toBe(cif.totalUsd + ddp.importDutyUsd);
  });

  test('formats USD and KRW strings cleanly', () => {
    expect(formatUsd(12500)).toBe('$12,500');
    expect(formatKrw(1384500)).toBe('1,384,500원');
  });
});
