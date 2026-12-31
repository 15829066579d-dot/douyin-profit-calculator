import assert from "node:assert/strict";
import { calculate } from "../core.js";

// price 49.9, fixed = 12+4+1+0.5+0.08*6=17.98
// factor = 1-.08-.05-.15=.72; net=49.9*.72-17.98=17.948
const r = calculate({ price: 49.9, cost: 12, shipping: 4, packaging: 1, insurance: 0.5, returnLoss: 6, platformRate: 5, commissionRate: 15, returnRate: 8 });
assert.equal(r.netProfit, 17.95);
assert.equal(r.verdict, "值得测款");
assert.ok(r.score >= 70);
assert.ok(r.breakEvenPrice > 24 && r.breakEvenPrice < 26);

const loss = calculate({ price: 19.9, cost: 15, shipping: 5, packaging: 1, insurance: 0.5, returnLoss: 6, platformRate: 5, commissionRate: 20, returnRate: 15 });
assert.ok(loss.netProfit < 0);
assert.equal(loss.verdict, "亏钱，别上");

const impossible = calculate({ price: 10, cost: 1, shipping: 0, packaging: 0, insurance: 0, returnLoss: 0, platformRate: 60, commissionRate: 50, returnRate: 0 });
assert.equal(impossible.breakEvenPrice, null);

console.log("all tests passed");
