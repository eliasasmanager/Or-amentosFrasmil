import styled from "styled-components";
import { colors } from "../../utils/colors.js";

const card = `
  background: ${colors.surface};
  border-radius: 24px;
`;

export const Content = styled.main`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
  padding: 40px;
`;

export const Header = styled.header`
  & h1 {
    font-size: 32px;
  }
  & p {
    font-size: 18px;
    color: ${colors.textSoft};
  }
`;

export const Kpis = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

export const Kpi = styled.section`
  ${card}
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 24px;

  & strong {
    font-size: 40px;
    font-weight: 500;
    color: ${colors.accent};
  }
  & span {
    font-size: 16px;
  }
`;

export const ErrorText = styled.p`
  font-weight: 400;
  color: ${colors.remove};
`;

// Título com botão à direita (Figma "Orçamentos")
export const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
`;
