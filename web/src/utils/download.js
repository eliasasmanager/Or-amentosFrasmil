// Baixa um arquivo gerado ou lido no navegador (planilhas do orçamento)
export function downloadBlob(blob, fileName) {
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: fileName });
  link.click();
  URL.revokeObjectURL(link.href);
}
