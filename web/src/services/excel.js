import writeXlsxFile from "write-excel-file";

const money = '"R$" #,##0.00';
const decimal = "#,##0.00";
const bold = (value) => ({ value, fontWeight: "bold" });

// Planilha do orçamento. sections: [{ arquivo, cabecalho, rows: [{ descricao, diametro, qtd, unidade, peso, preco, total }] }]
// Devolve um Blob (.xlsx)
export function buildQuoteExcel({ numero, data, cliente, os, sections, valorTotal, pesoTotal }) {
  const header = ["Arquivo", "Desenho", "Descrição", "Ø", "Qtd", "Un.", "Peso (kg)", "Valor unit. (R$/m)", "Total"];
  const rows = [
    [bold(`Orçamento nº ${numero}`)],
    [{ value: `Data: ${data.toLocaleDateString("pt-BR")}` }],
    [{ value: `Cliente: ${cliente || "—"}` }],
    [{ value: `O.S.: ${os || "—"}` }],
    [],
    header.map(bold),
  ];

  for (const s of sections) {
    for (const r of s.rows) {
      rows.push([
        { value: s.arquivo },
        { value: s.cabecalho?.desenho ?? "" },
        { value: r.descricao },
        { value: r.diametro ?? "" },
        { type: Number, value: r.qtd, format: decimal },
        { value: r.unidade },
        { type: Number, value: r.peso, format: decimal },
        { type: Number, value: r.preco, format: money },
        { type: Number, value: r.total, format: money },
      ]);
    }
  }

  rows.push(
    [],
    [bold("Peso total (kg)"), null, null, null, null, null, { type: Number, value: pesoTotal, format: decimal, fontWeight: "bold" }],
    [bold("Valor final"), null, null, null, null, null, null, null, { type: Number, value: valorTotal, format: money, fontWeight: "bold" }],
  );

  const columns = [{ width: 36 }, { width: 18 }, { width: 48 }, { width: 6 }, { width: 10 }, { width: 6 }, { width: 12 }, { width: 18 }, { width: 16 }];
  return writeXlsxFile(rows, { columns });
}
