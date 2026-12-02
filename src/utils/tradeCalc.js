import { DESTINATION_PORTS, SHIPPING_MODES } from '../data/tradeData';

export const DEFAULT_USD_KRW = 1384.5;

export function calculateLandedCost({
  unitPriceUsd,
  quantity,
  incoterm,
  shippingMode,
  portId,
  unitWeightKg = 10,
  dutyRatePercent = 5,
  usdKrwRate = DEFAULT_USD_KRW,
}) {
  const safeQty = Math.max(1, Number(quantity) || 1);
  const safePrice = Math.max(0, Number(unitPriceUsd) || 0);
  const safeWeightKg = Math.max(0.1, Number(unitWeightKg) || 10);
  const safeDutyRate = Math.max(0, Number(dutyRatePercent) || 0);

  const goodsSubtotalUsd = safePrice * safeQty;
  const totalMetricTons = (safeWeightKg * safeQty) / 1000;

  const port = DESTINATION_PORTS.find((p) => p.id === portId) || DESTINATION_PORTS[0];
  const mode = SHIPPING_MODES.find((m) => m.id === shippingMode) || SHIPPING_MODES[0];

  const needsExportClearance = incoterm !== 'EXW';
  const exportClearanceUsd = needsExportClearance
    ? Math.round(280 + totalMetricTons * 12)
    : 0;

  const needsFreight = ['CFR', 'CIF', 'DDP'].includes(incoterm);
  const freightUsd = needsFreight
    ? Math.round((mode.baseUsd + totalMetricTons * mode.perTonUsd) * port.distanceFactor)
    : 0;

  const needsInsurance = ['CIF', 'DDP'].includes(incoterm);
  const cifBase = goodsSubtotalUsd + exportClearanceUsd + freightUsd;
  const insuranceUsd = needsInsurance ? Math.max(35, Math.round(cifBase * 0.0038)) : 0;

  const needsImportDuty = incoterm === 'DDP';
  const customsBase = cifBase + insuranceUsd;
  const importDutyUsd = needsImportDuty
    ? Math.round(customsBase * (safeDutyRate / 100) + 290)
    : 0;

  const totalUsd =
    goodsSubtotalUsd + exportClearanceUsd + freightUsd + insuranceUsd + importDutyUsd;
  const totalKrw = Math.round(totalUsd * usdKrwRate);
  const perUnitUsd = totalUsd / safeQty;
  const perUnitKrw = Math.round(perUnitUsd * usdKrwRate);

  const estimatedTransitDays = Math.max(
    2,
    port.oceanDays + mode.transitOffset,
  );

  return {
    goodsSubtotalUsd,
    exportClearanceUsd,
    freightUsd,
    insuranceUsd,
    importDutyUsd,
    totalUsd,
    totalKrw,
    perUnitUsd,
    perUnitKrw,
    totalMetricTons,
    estimatedTransitDays,
    portName: port.name,
    modeLabel: mode.label,
  };
}

export function formatUsd(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount < 100 ? 2 : 0,
    maximumFractionDigits: amount < 100 ? 2 : 0,
  }).format(amount);
}

export function formatKrw(amount) {
  return `${new Intl.NumberFormat('ko-KR').format(Math.round(amount))}원`;
}

export function formatNumber(amount, decimals = 2) {
  return new Intl.NumberFormat('ko-KR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(amount);
}
