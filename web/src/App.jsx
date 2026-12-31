import { useEffect, useState } from "react";
import styled from "styled-components";
import { supabase } from "./services/supabaseClient.js";
import Login from "./pages/Login/Login.jsx";
import Home from "./pages/Home/Home.jsx";
import NewQuote from "./pages/NewQuote/NewQuote.jsx";
import Quotes from "./pages/Quotes/Quotes.jsx";
import QuoteDetails from "./pages/QuoteDetails/QuoteDetails.jsx";
import Sidebar from "./components/Sidebar/Sidebar.jsx";

const Layout = styled.div`
  display: flex;
  min-height: 100vh;
`;

export default function App() {
  const [session, setSession] = useState(undefined);
  // Durante "Esqueci minha senha" o código cria a sessão antes da senha nova: segura a tela de acesso
  const [recovering, setRecovering] = useState(false);
  const [page, setPage] = useState("home"); // home | orcamentos | novo | detalhes
  const [quoteId, setQuoteId] = useState(null);
  const [from, setFrom] = useState("home"); // para onde o voltar dos detalhes leva

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined) return null; // checando a sessão salva
  if (!session || recovering) return <Login onRecovery={setRecovering} />;

  // "Novo orçamento" segue o Figma: tela cheia, sem o menu lateral
  if (page === "novo") return <NewQuote onBack={() => setPage("orcamentos")} onSaved={() => setPage("orcamentos")} />;

  const open = (id) => {
    setQuoteId(id);
    setFrom(page);
    setPage("detalhes");
  };
  return (
    <Layout>
      <Sidebar user={session.user} page={page === "detalhes" ? from : page} onNavigate={setPage} />
      {page === "home" && <Home onOpen={open} />}
      {page === "orcamentos" && <Quotes onNew={() => setPage("novo")} onOpen={open} />}
      {page === "detalhes" && <QuoteDetails key={quoteId} id={quoteId} onBack={() => setPage(from)} />}
    </Layout>
  );
}
