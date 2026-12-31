import { useEffect, useState } from "react";
import { CaretDown, CaretLeft, CaretRight, DownloadSimple, Eye, MagnifyingGlass, Trash } from "@phosphor-icons/react";
import DeleteQuoteModal from "../Modal/DeleteQuoteModal.jsx";
import { exportQuote, getQuote, pageQuotes } from "../../services/quotes.js";
import { daysAgo, pageList, quoteName } from "../../utils/quote.js";
import { formatBRL, formatDate } from "../../utils/format.js";
import { downloadBlob } from "../../utils/download.js";
import {
  ActionButton,
  Actions,
  Empty,
  ErrorText,
  PageButton,
  Pager,
  Period,
  Search,
  Table,
  TableCard,
  Toolbar,
  tone,
} from "./QuotesTable.styles.js";

const PAGE_SIZE = 10;
const PERIODS = [
  { days: 15, label: "Últimos 15 dias" },
  { days: 30, label: "Últimos 30 dias" },
  { days: 90, label: "Últimos 90 dias" },
  { days: 0, label: "Todos" },
];

// Lista de orçamentos usada na Home e em "Orçamentos": busca e paginação no Supabase,
// ações de baixar a planilha, ver detalhes e apagar.
export default function QuotesTable({ onOpen, onDeleted }) {
  const [days, setDays] = useState(15);
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState(""); // busca aplicada, 300 ms depois de parar de digitar
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null); // { rows, total }; null = carregando
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      setTerm(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let alive = true; // ignora respostas de buscas antigas
    setData(null);
    pageQuotes({ since: days ? daysAgo(days) : null, search: term, page, pageSize: PAGE_SIZE })
      .then((d) => alive && setData(d))
      .catch((err) => {
        if (!alive) return;
        setError(err.message);
        setData({ rows: [], total: 0 });
      });
    return () => {
      alive = false;
    };
  }, [days, term, page, reload]);

  // A planilha sai sempre com os dados atuais do orçamento
  async function handleDownload(q) {
    try {
      downloadBlob(await exportQuote(await getQuote(q.id)), `orcamento-${q.numero}.xlsx`);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleDeleted() {
    setDeleting(null);
    // Apagou o último da página: volta uma
    if (data.rows.length === 1 && page > 1) setPage(page - 1);
    else setReload((n) => n + 1);
    onDeleted?.();
  }

  const rows = data?.rows ?? [];
  const pages = Math.ceil((data?.total ?? 0) / PAGE_SIZE);

  return (
    <TableCard>
      <Toolbar>
        <Search>
          <MagnifyingGlass size={20} aria-hidden="true" />
          <input
            type="search"
            placeholder="Pesquise por nome"
            aria-label="Pesquisar orçamento por nome"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Search>
        <Period>
          <select
            aria-label="Período"
            value={days}
            onChange={(e) => {
              setDays(Number(e.target.value));
              setPage(1);
            }}
          >
            {PERIODS.map((p) => (
              <option key={p.days} value={p.days}>
                {p.label}
              </option>
            ))}
          </select>
          <CaretDown size={16} aria-hidden="true" />
        </Period>
      </Toolbar>

      {error && <ErrorText role="alert">{error}</ErrorText>}

      <Table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Valor</th>
            <th>Qtd. de plantas</th>
            <th>Data</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((q) => (
            <tr key={q.id}>
              <td>{quoteName(q)}</td>
              <td>{formatBRL(q.valor_total)}</td>
              <td>{q.plantas}</td>
              <td>{formatDate(q.criado_em)}</td>
              <td>
                <Actions>
                  <ActionButton type="button" $color={tone.download} onClick={() => handleDownload(q)} title="Baixar planilha" aria-label={`Baixar planilha de ${quoteName(q)}`}>
                    <DownloadSimple size={20} />
                  </ActionButton>
                  <ActionButton type="button" $color={tone.view} onClick={() => onOpen(q.id)} title="Ver detalhes" aria-label={`Ver detalhes de ${quoteName(q)}`}>
                    <Eye size={20} />
                  </ActionButton>
                  <ActionButton type="button" $color={tone.remove} onClick={() => setDeleting(q)} title="Apagar" aria-label={`Apagar ${quoteName(q)}`}>
                    <Trash size={20} />
                  </ActionButton>
                </Actions>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
      {data === null && <Empty>Carregando orçamentos…</Empty>}
      {data !== null && rows.length === 0 && (
        <Empty>{term ? "Nenhum orçamento com esse nome." : "Nenhum orçamento neste período."}</Empty>
      )}

      {pages > 0 && (
        <Pager>
          <span>
            Mostrando agora {rows.length} de {data.total}
          </span>
          {pages > 1 && (
            <nav aria-label="Páginas">
              <PageButton type="button" aria-label="Página anterior" disabled={page === 1} onClick={() => setPage(page - 1)}>
                <CaretLeft size={16} />
              </PageButton>
              {pageList(page, pages).map((p, i) =>
                p === null ? (
                  <span key={`gap${i}`}>…</span>
                ) : (
                  <PageButton key={p} type="button" aria-current={p === page ? "page" : undefined} onClick={() => setPage(p)}>
                    {p}
                  </PageButton>
                ),
              )}
              <PageButton type="button" aria-label="Próxima página" disabled={page === pages} onClick={() => setPage(page + 1)}>
                <CaretRight size={16} />
              </PageButton>
            </nav>
          )}
        </Pager>
      )}

      {deleting && <DeleteQuoteModal quote={deleting} onClose={() => setDeleting(null)} onDeleted={handleDeleted} />}
    </TableCard>
  );
}
