import { useEffect, useState } from "react";
import QuotesTable from "../../components/QuotesTable/QuotesTable.jsx";
import { listQuotes } from "../../services/quotes.js";
import { startOfMonth, summarize } from "../../utils/quote.js";
import { formatBRL } from "../../utils/format.js";
import { Content, ErrorText, Header, Kpi, Kpis } from "./Home.styles.js";

// Home (Figma "Home"): cards do mês atual e a lista de orçamentos.
export default function Home({ onOpen }) {
  const [month, setMonth] = useState([]);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    listQuotes(startOfMonth()).then(setMonth).catch((err) => setError(err.message));
  }, [reload]);

  const kpi = summarize(month);

  return (
    <Content>
      <Header>
        <h1>Dashboard</h1>
        <p>Veja as informações gerais da sua conta e orçamentos</p>
      </Header>

      {error && <ErrorText role="alert">{error}</ErrorText>}
      <Kpis>
        <Kpi>
          <strong>{formatBRL(kpi.total)}</strong>
          <span>Em orçamentos esse mês</span>
        </Kpi>
        <Kpi>
          <strong>{formatBRL(kpi.aprovado)}</strong>
          <span>Em orçamentos aprovados</span>
        </Kpi>
        <Kpi>
          <strong>{kpi.quantidade}</strong>
          <span>Orçamentos criados</span>
        </Kpi>
      </Kpis>

      <QuotesTable onOpen={onOpen} onDeleted={() => setReload((n) => n + 1)} />
    </Content>
  );
}
