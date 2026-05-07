/**
 * XAUUSD Gold Calculation Logic
 * 
 * XAUUSD: 1 lot = 100 oz
 * Pip value: For XAUUSD, 1 pip = $0.01 price movement
 * Value per pip per lot = 100 * 0.01 = $1.00
 * So: P&L = (price_diff / 0.01) * lot_size * 1.0
 * Simplified: P&L = price_diff * 100 * lot_size
 */

const XAUUSD_LOT_SIZE = 100; // 1 lot = 100 oz

export function parseInput(value) {
  if (value === '' || value === null || value === undefined) return NaN;
  const cleaned = String(value).replace(',', '.');
  return parseFloat(cleaned);
}

export function round3(val) {
  return Math.round(val * 1000) / 1000;
}

export function round2(val) {
  return Math.round(val * 100) / 100;
}

// SL/TP Calculator (Risk %)
// direction: 'buy' | 'sell'
export function calcSlTpRisk({ entry, lot, balance, riskPercent, riskReward, direction = 'buy' }) {
  const riskAmount = balance * (riskPercent / 100);
  const priceDiffSl = riskAmount / (lot * XAUUSD_LOT_SIZE);
  const priceDiffTp = priceDiffSl * riskReward;

  const isBuy = direction === 'buy';
  const sl = round3(isBuy ? entry - priceDiffSl : entry + priceDiffSl);
  const tp = round3(isBuy ? entry + priceDiffTp : entry - priceDiffTp);

  const balanceAfterSl = round2(balance - riskAmount);
  const balanceAfterTp = round2(balance + riskAmount * riskReward);
  return { sl, tp, riskAmount: round2(riskAmount), rewardAmount: round2(riskAmount * riskReward), balanceAfterSl, balanceAfterTp };
}

// SL/TP Calculator ($)
export function calcSlTpDollar({ entry, lot, balance, lossDollar, profitDollar, direction = 'buy' }) {
  const priceDiffSl = lossDollar / (lot * XAUUSD_LOT_SIZE);
  const priceDiffTp = profitDollar / (lot * XAUUSD_LOT_SIZE);

  const isBuy = direction === 'buy';
  const sl = round3(isBuy ? entry - priceDiffSl : entry + priceDiffSl);
  const tp = round3(isBuy ? entry + priceDiffTp : entry - priceDiffTp);

  const lossAmt = round2(lossDollar);
  const profitAmt = round2(profitDollar);
  const balanceAfterSl = round2(balance - lossAmt);
  const balanceAfterTp = round2(balance + profitAmt);
  return { sl, tp, balanceAfterSl, balanceAfterTp };
}

// Profit/Loss Calculator
export function calcProfitLoss({ entry, lot, sl, tp, balance, direction = 'buy' }) {
  const isBuy = direction === 'buy';
  const lossPriceDiff = isBuy ? entry - sl : sl - entry;
  const profitPriceDiff = isBuy ? tp - entry : entry - tp;

  const lossAmount = round2(lossPriceDiff * lot * XAUUSD_LOT_SIZE);
  const profitAmount = round2(profitPriceDiff * lot * XAUUSD_LOT_SIZE);

  const balanceAfterSl = round2(balance - lossAmount);
  const balanceAfterTp = round2(balance + profitAmount);

  return { lossAmount, profitAmount, balanceAfterSl, balanceAfterTp };
}

// Lot Calculator
export function calcLot({ entry, sl, tp, balance, riskPercent }) {
  const riskAmount = balance * (riskPercent / 100);
  const priceDiffSl = Math.abs(entry - sl);

  if (priceDiffSl === 0) return { lot: 0, balanceAfterSl: balance, balanceAfterTp: balance };

  const lot = round3(riskAmount / (priceDiffSl * XAUUSD_LOT_SIZE));

  const profitPriceDiff = Math.abs(tp - entry);
  const potentialProfit = round2(profitPriceDiff * lot * XAUUSD_LOT_SIZE);
  const balanceAfterSl = round2(balance - riskAmount);
  const balanceAfterTp = round2(balance + potentialProfit);

  return { lot, balanceAfterSl, balanceAfterTp, riskAmount: round2(riskAmount), potentialProfit };
}

// Margin Calculator
// MARGIN ($) = (Lot * 100 * Entry) / Leverage
// MARGIN (%) = (Margin / Balance) * 100
export function calcMargin({ balance, entry, lot, leverage }) {
  if (!leverage || leverage === 0) return null;
  const positionSize = lot * XAUUSD_LOT_SIZE * entry;
  const marginUsd = round2(positionSize / leverage);
  const marginPct = Math.round((marginUsd / balance) * 100);
  return { marginUsd, marginPct };
}

// Lot Calculator (Margin)
// Margin ($) = Balance * (Margin% / 100)
// Lot = (Margin * Leverage) / (Entry * 100)
export function calcLotFromMargin({ balance, entry, marginPct, leverage }) {
  if (!entry || entry === 0) return null;
  const marginUsd = round2(balance * (marginPct / 100));
  const lot = round2((marginUsd * leverage) / (entry * XAUUSD_LOT_SIZE));
  return { marginUsd, lot };
}

// Leverage Calculator
// Margin ($) = Balance * (Margin% / 100)
// Leverage = (Lot * 100 * Entry) / Margin
export function calcLeverage({ balance, entry, marginPct, lot }) {
  const marginUsd = balance * (marginPct / 100);
  if (!marginUsd || marginUsd === 0) return null;
  const leverageVal = Math.round((lot * XAUUSD_LOT_SIZE * entry) / marginUsd);
  return { leverageLabel: `1:${leverageVal}` };
}

// Validation
export function validateInputs(values, t) {
  const errors = {};
  for (const [key, val] of Object.entries(values)) {
    const parsed = parseInput(val);
    if (isNaN(parsed)) {
      errors[key] = t('emptyError');
    } else if (parsed <= 0) {
      errors[key] = t('negativeError');
    }
  }
  return errors;
}

// Validate SL/TP direction relative to entry
// Returns error string if invalid, null if valid
export function validateSlTpDirection({ entry, sl, tp, direction }) {
  if (isNaN(entry) || isNaN(sl) || isNaN(tp)) return null;
  if (direction === 'buy') {
    if (sl >= entry) return 'slTpError.slAboveEntryBuy';
    if (tp <= entry) return 'slTpError.tpBelowEntryBuy';
  } else {
    if (sl <= entry) return 'slTpError.slBelowEntrySell';
    if (tp >= entry) return 'slTpError.tpAboveEntrySell';
  }
  return null;
}