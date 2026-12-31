import { Plus } from "@phosphor-icons/react";
import QuotesTable from "../../components/QuotesTable/QuotesTable.jsx";
import { Content, Header, HeaderRow } from "../Home/Home.styles.js";
import { SaveButton } from "../NewQuote/NewQuote.styles.js";

// Figma "Orçamentos": lista completa, com o botão de novo orçamento
export default function Quotes({ onNew, onOpen }) {
  return (
    <Content>
      <HeaderRow>
        <Header>
          <h1>Orçamentos</h1>
          <p>Essa é a sua lista completa de orçamentos</p>
        </Header>
        <SaveButton type="button" onClick={onNew}>
          Novo orçamento
          <Plus size={24} />
        </SaveButton>
      </HeaderRow>
      <QuotesTable onOpen={onOpen} />
    </Content>
  );
}
