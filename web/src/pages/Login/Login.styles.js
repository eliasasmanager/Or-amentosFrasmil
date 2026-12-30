import styled from "styled-components";
import { colors } from "../../utils/colors.js";

// Mesmo visual da tela de orçamento (sem layout próprio no Figma ainda)
export const Screen = styled.main`
  display: grid;
  place-items: center;
  min-height: 100vh;
  padding: 24px;
  background: ${colors.panel};
`;

export const Card = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 400px;
  padding: 32px;
  background: ${colors.surface};
  border-radius: 24px;

  & h1 {
    font-size: 28px;
  }
  & p {
    font-size: 16px;
    font-weight: 400;
    color: ${colors.textSoft};
  }
`;

export const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 16px;

  & input {
    padding: 12px;
    border: 1px solid ${colors.panel};
    border-radius: 8px;
    font-size: 16px;
  }
`;

export const ErrorText = styled.p`
  && {
    color: ${colors.remove};
  }
`;

export const SubmitButton = styled.button`
  padding: 14px;
  border: 0;
  border-radius: 16px;
  background: ${colors.accent};
  font-size: 18px;
  font-weight: 500;

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
`;
