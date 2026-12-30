// Conferência rápida das regras: npm run check
import assert from "node:assert/strict";
import { lineTotal, materialKey, parseNumber, parseQty, sum } from "./quote.js";

assert.equal(parseNumber("949,54"), 949.54);
assert.equal(parseNumber("1.234,5"), 1234.5);
assert.equal(parseNumber("33.6"), 33.6);
assert.equal(parseNumber(""), null);
assert.deepEqual(parseQty("33.6M"), { qty: 33.6, unit: "m" });
assert.deepEqual(parseQty("5"), { qty: 5, unit: "pç" });
assert.equal(
  materialKey({ diametro: '6"', descricao: "TUBO SCH. 40 ASTM A106 GR.B" }),
  materialKey({ diametro: '6"', descricao: "tubo  sch. 40 astm a106 gr.b " }),
);
assert.equal(lineTotal(33.6, 100.5), 3376.8);
assert.equal(sum([{ t: 1.5 }, { t: 2 }], (x) => x.t), 3.5);

console.log("quote.js ok");
