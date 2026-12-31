import styled, { css } from "styled-components";
import { colors } from "../../utils/colors.js";
import fundo from "../../assets/fundo-login.jpg";

// Telas de acesso (Figma "Frasmil" > Login e Esqueci minha senha):
// foto da indústria ao fundo e cartão translúcido no centro.
export const Screen = styled.main`
  display: grid;
  place-items: center;
  min-height: 100vh;
  padding: 24px;
  background: ${colors.black} url(${fundo}) center / cover no-repeat;
`;

export const Card = styled.form`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  width: 100%;
  max-width: 383px;
  padding: 40px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.24);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  color: ${colors.surface};
  text-align: center;
`;

export const Logo = styled.img`
  width: 126px;
  height: auto;
`;

export const TitleBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;

  & h1 {
    font-size: 22px;
  }
  & p {
    font-size: 14px;
    font-weight: 400;
    color: rgba(255, 255, 255, 0.8);
  }
`;

export const Fields = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
`;

export const InputBox = styled.label`
  display: flex;
  align-items: center;
  gap: 12px;
  height: 48px;
  padding: 0 16px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.24);
  cursor: text;

  & input {
    flex: 1;
    min-width: 0;
    border: 0;
    background: none;
    color: ${colors.surface};
    font-size: 16px;
    outline: none;
  }
  & input::placeholder {
    color: rgba(255, 255, 255, 0.8);
  }
  &:focus-within {
    outline: 2px solid ${colors.accent};
  }
`;

export const EyeButton = styled.button`
  display: grid;
  place-items: center;
  padding: 0;
  border: 0;
  background: none;
  color: ${colors.surface};
`;

export const PrimaryButton = styled.button`
  width: 100%;
  height: 48px;
  border: 0;
  border-radius: 12px;
  background: ${colors.accent};
  color: ${colors.black};
  font-size: 18px;
  font-weight: 500;

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
`;

export const TextButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  border: 0;
  background: none;
  color: ${colors.accent};
  font-size: 16px;
`;

export const ErrorText = styled.p`
  color: #ffb4b4;
  font-size: 14px;
  font-weight: 500;
`;

export const Waiting = styled.p`
  color: ${colors.accent};
  font-size: 18px;
`;

export const CodeRow = styled.div`
  display: flex;
  justify-content: center;
  gap: 8px;
  width: 100%;
`;

export const CodeBox = styled.input`
  width: 44px;
  height: 52px;
  border: 0;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.24);
  color: ${colors.surface};
  font-size: 20px;
  text-align: center;
  outline: none;

  &::placeholder {
    color: rgba(255, 255, 255, 0.6);
  }
  &:focus {
    outline: 2px solid ${colors.accent};
  }
  ${({ $error }) =>
    $error &&
    css`
      outline: 2px solid #ffb4b4;
    `}
`;

export const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
`;
