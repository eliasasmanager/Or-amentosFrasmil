import styled from "styled-components";
import { colors } from "../../utils/colors.js";

// Figma "Novo orçamento" > modal "Salve seu orçamento"
export const Dialog = styled.dialog`
  width: min(610px, calc(100vw - 32px));
  padding: 48px;
  border: 0;
  border-radius: 32px;
  background: ${colors.surface};
  color: ${colors.black};

  &::backdrop {
    background: rgba(0, 0, 0, 0.5);
  }
  & > svg {
    color: ${({ $danger }) => ($danger ? colors.remove : colors.accent)};
  }
  & h2 {
    margin-top: 40px;
    font-size: 28px;
    font-weight: 500;
  }
  & > p {
    font-size: 18px;
    font-weight: 400;
    color: ${colors.textSoft};
  }
  & form {
    display: flex;
    flex-direction: column;
    gap: 30px;
    margin-top: 32px;
  }

  @media (max-width: 600px) {
    padding: 24px;
  }
`;

export const ModalInput = styled.input`
  height: 66px;
  padding: 0 20px;
  border: 1px solid ${colors.panel};
  border-radius: 8px;
  font-size: 18px;
  color: ${colors.black};

  &:focus {
    outline: 2px solid ${colors.accent};
  }
`;

export const ModalActions = styled.div`
  display: flex;
  gap: 16px;

  & > * {
    flex: 1;
  }
`;

export const ModalButton = styled.button`
  height: 64px;
  border: 0;
  border-radius: 8px;
  background: ${({ $variant }) =>
    $variant === "danger" ? colors.remove : $variant === "plain" ? colors.panel : colors.accent};
  font-size: 18px;
  font-weight: 500;
  color: ${({ $variant }) => ($variant === "danger" ? colors.white : colors.black)};

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
`;

export const ModalError = styled.p`
  font-size: 14px;
  font-weight: 400;
  color: ${colors.remove};
`;
