// Conferência rápida das regras: npm run check
import assert from "node:assert/strict";
import { daysAgo, itemFromAi, lineTotal, materialKey, pageList, parseNumber, parseQty, quoteName, startOfMonth, sum, summarize } from "./quote.js";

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

assert.deepEqual(
  summarize([
    { valor_total: 100, status: "aprovado" },
    { valor_total: 50.5, status: "pendente" },
  ]),
  { total: 150.5, aprovado: 100, quantidade: 2 },
);
assert.deepEqual(startOfMonth(new Date(2026, 11, 31, 15)), new Date(2026, 11, 1));
assert.equal(daysAgo(15, new Date(2026, 11, 31)).getDate(), 16);

assert.deepEqual(pageList(1, 3), [1, 2, 3]);
assert.deepEqual(pageList(1, 14), [1, 2, 3, 4, null, 14]);
assert.deepEqual(pageList(7, 14), [1, null, 6, 7, 8, null, 14]);
assert.deepEqual(pageList(14, 14), [1, null, 11, 12, 13, 14]);
assert.equal(quoteName({ nome: "Linha 6", cliente: "X" }), "Linha 6");
assert.equal(quoteName({ numero: 3 }), "Orçamento nº 3");
assert.deepEqual(itemFromAi({ descricao: "Tubo", diametro: "6", qtd: "2M", peso: "1,5" }, { "6|TUBO": 10 }), {
  descricao: "Tubo", diametro: "6", quantidade: 2, unidade: "m", peso: 1.5, valor_unitario: 10, total: 20,
});

console.log("quote.js ok");
