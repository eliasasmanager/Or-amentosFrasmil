import styled from "styled-components";
import { colors } from "../../utils/colors.js";

// Tabela de orçamentos (Figma "Home" e "Orçamentos")
export const TableCard = styled.section`
  background: ${colors.surface};
  border-radius: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  overflow-x: auto;
`;

export const Toolbar = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
`;

const box = `
  display: flex;
  align-items: center;
  gap: 8px;
  height: 44px;
  padding: 0 12px;
  border: 1px solid ${colors.panel};
  border-radius: 8px;
`;

export const Search = styled.label`
  ${box}
  width: 280px;
  max-width: 100%;

  & input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: none;
    font-size: 16px;
  }
  &:focus-within {
    outline: 2px solid ${colors.accent};
  }
`;

export const Period = styled.label`
  ${box}
  position: relative;

  & select {
    appearance: none;
    padding-right: 24px;
    border: 0;
    background: none;
    font: inherit;
    font-size: 16px;
    cursor: pointer;
    outline: none;
  }
  & svg {
    position: absolute;
    right: 12px;
    pointer-events: none;
  }
  &:focus-within {
    outline: 2px solid ${colors.accent};
  }
`;

export const Table = styled.table`
  width: 100%;
  min-width: 640px;
  border-collapse: collapse;
  font-size: 16px;

  & th {
    padding: 14px 16px;
    background: ${colors.panel};
    font-weight: 400;
    text-align: left;
  }
  & th:first-child {
    border-radius: 8px 0 0 8px;
  }
  & th:last-child {
    border-radius: 0 8px 8px 0;
  }
  & td {
    padding: 14px 16px;
  }
`;

export const ActionButton = styled.button`
  display: grid;
  place-items: center;
  padding: 4px;
  border: 0;
  border-radius: 8px;
  background: none;
  color: ${({ $color }) => $color ?? "inherit"};

  &:hover:not(:disabled) {
    background: ${colors.panel};
  }
  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`;

export const Empty = styled.p`
  padding: 24px 0;
  text-align: center;
  font-weight: 400;
  color: ${colors.textSoft};
`;

export const ErrorText = styled.p`
  font-weight: 400;
  color: ${colors.remove};
`;

export const Actions = styled.div`
  display: flex;
  gap: 8px;
`;

// Cores dos ícones de ação no Figma: baixar amarelo, ver preto, apagar vermelho
export const tone = { download: colors.accent, view: colors.black, remove: colors.remove };

export const Pager = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 16px;
  color: ${colors.textSoft};

  & nav {
    display: flex;
    align-items: center;
    gap: 4px;
  }
`;

export const PageButton = styled.button`
  min-width: 36px;
  height: 36px;
  padding: 0 8px;
  border: 0;
  border-radius: 8px;
  background: ${({ "aria-current": current }) => (current ? colors.accent : "none")};
  font-size: 16px;
  color: ${colors.black};

  &:hover:not(:disabled) {
    background: ${({ "aria-current": current }) => (current ? colors.accent : colors.panel)};
  }
  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`;
