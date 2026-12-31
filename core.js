// Douyin Profit Calculator core logic. No dependencies.
// All money values are CNY. Rates are percentages, e.g. 5 means 5%.

export function calculate(input) {
  const n = (v, fallback = 0) => {
    const x = Number(v);
    return Number.isFinite(x) ? x : fallback;
  };

  const price = Math.max(0, n(input.price));
  const cost = Math.max(0, n(input.cost));
  const shipping = Math.max(0, n(input.shipping));
  const packaging = Math.max(0, n(input.packaging));
  const insurance = Math.max(0, n(input.insurance));
  const returnLoss = Math.max(0, n(input.returnLoss));
  const platformRate = clampRate(n(input.platformRate));
  const commissionRate = clampRate(n(input.commissionRate));
  const returnRate = clampRate(n(input.returnRate));

  const fixedCost = cost + shipping + packaging + insurance + (returnRate / 100) * returnLoss;
  const revenueFactor = 1 - returnRate / 100 - platformRate / 100 - commissionRate / 100;
  const netProfit = price * revenueFactor - fixedCost;
  const margin = price > 0 ? (netProfit / price) * 100 : 0;
  const breakEvenPrice = revenueFactor > 0 ? fixedCost / revenueFactor : Infinity;
  const roi = fixedCost > 0 ? (netProfit / fixedCost) * 100 : 0;

  return {
    netProfit: round2(netProfit),
    margin: round2(margin),
    breakEvenPrice: Number.isFinite(breakEvenPrice) ? round2(breakEvenPrice) : null,
    roi: round2(roi),
    score: scoreProduct({ price, margin, returnRate, netProfit }),
    verdict: verdict(margin, netProfit),
  };
}

export function scoreProduct({ price, margin, returnRate, netProfit }) {
  let score = 0;
  // Margin is the main signal: 25%+ is excellent for small-ticket commerce.
  score += clamp(margin, 0, 30) / 30 * 55;
  // Absolute profit per order matters when scaling.
  score += clamp(netProfit, 0, 15) / 15 * 20;
  // Sweet-spot price band for impulse small products.
  if (price >= 19.9 && price <= 99) score += 15;
  else if (price > 9.9 && price < 149) score += 9;
  else if (price > 0) score += 4;
  // Return risk penalty.
  score += clamp(15 - returnRate, 0, 15) / 15 * 10;
  return Math.round(clamp(score, 0, 100));
}

export function verdict(margin, netProfit) {
  if (netProfit <= 0) return "亏钱，别上";
  if (margin >= 20) return "值得测款";
  if (margin >= 12) return "可以小测";
  if (margin >= 6) return "利润偏薄";
  return "不建议";
}

function clampRate(v) { return clamp(v, 0, 100); }
function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }
function round2(v) { return Math.round(v * 100) / 100; }
