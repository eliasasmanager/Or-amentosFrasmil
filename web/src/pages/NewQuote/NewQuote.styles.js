import styled, { css } from "styled-components";
import { colors } from "../../utils/colors.js";

// Layout do Figma "Frasmil" > Orçamento
const inner = css`
  flex: 1;
  min-width: 0;
  max-width: 1200px;
`;

const iconReset = css`
  display: grid;
  place-items: center;
  padding: 0;
  border: 0;
  background: none;
`;

export const Page = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: ${colors.panel};
`;

export const Soft = styled.p`
  font-size: 16px;
  font-weight: 400;
  color: ${colors.textSoft};
`;

export const Top = styled.header`
  display: flex;
  justify-content: center;
  padding: 40px 80px;

  @media (max-width: 900px) {
    padding: 24px;
  }
`;

export const TopInner = styled.div`
  ${inner}
  display: flex;
  align-items: center;
  gap: 24px;
`;

export const BackButton = styled.button`
  ${iconReset}
  width: 56px;
  height: 56px;
  flex-shrink: 0;
  border-radius: 16px;
  background: ${colors.backButton};
`;

export const TitleBlock = styled.div`
  display: flex;
  flex-direction: column;

  & h1 {
    font-size: 32px;
  }
  & h2 {
    font-size: 24px;
  }
  & ${Soft} {
    font-size: 18px;
    font-weight: 500;
  }
`;

export const Body = styled.main`
  flex: 1;
  display: flex;
  justify-content: center;
  padding: 0 80px;
  container-type: inline-size; /* com o menu lateral sobra menos espaço: os cartões empilham pela largura daqui */

  @media (max-width: 900px) {
    padding: 0 24px;
  }
`;

export const BodyInner = styled.div`
  ${inner}
  display: flex;
  align-items: flex-start;
  gap: 40px;

  @container (max-width: 1100px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const card = css`
  display: flex;
  flex-direction: column;
  background: ${colors.surface};
  border-radius: 24px;
  overflow: hidden;
`;

export const UploadCard = styled.section`
  ${card}
  flex-shrink: 0;
  max-width: 480px;

  /* Títulos em uma linha, como no Figma: a largura do cartão vem deles */
  & h2,
  & h3,
  & strong,
  & ${Soft} {
    white-space: nowrap;
  }

  @container (max-width: 1100px) {
    max-width: none;
  }
`;

export const MaterialsCard = styled.section`
  ${card}
  flex: 1;
  min-width: 0;
`;

export const CardHead = styled.div`
  padding: ${({ $plain }) => ($plain ? "24px 24px 0" : "24px")};
  border-bottom: ${({ $plain }) => ($plain ? "0" : `1px solid ${colors.panel}`)};

  & h2 {
    font-size: 20px;
  }
`;

// O input cobre a área toda: clicar ou soltar arquivos em cima funciona
export const DropZone = styled.label`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin: 24px;
  padding: 40px;
  border: 1px solid ${colors.panel};
  border-radius: 24px;
  text-align: center;
  cursor: pointer;

  & strong {
    font-size: 20px;
    font-weight: 500;
  }
  &:hover,
  &:focus-within {
    background: ${colors.hover};
  }
  & input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }
`;

export const FilesTitle = styled.h3`
  padding: 0 24px;
  font-size: 20px;
`;

export const FileList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 0;
  padding: 24px;
  list-style: none;
  /* Os nomes longos não alargam o cartão: cortam com reticências */
  width: 0;
  min-width: 100%;

  &:empty {
    padding: 12px;
  }
`;

export const FileItem = styled.li`
  display: flex;
  align-items: center;
  gap: 16px;
`;

// Nome do arquivo: abre o PDF ou a foto enviada em outra aba
export const FileLink = styled.a`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 16px;
  color: ${colors.textSoft};
  text-decoration: none;

  &:hover {
    color: ${colors.black};
    text-decoration: underline;
  }
`;

export const IconButton = styled.button`
  ${iconReset}
  flex-shrink: 0;
  color: ${({ "aria-expanded": expanded }) => (expanded === undefined ? colors.remove : colors.black)};
`;

export const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;

  &:not(:last-child) {
    border-bottom: 1px solid ${colors.panel};
  }
`;

export const SectionHead = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
`;

export const SectionToggle = styled.button`
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
  font-size: 20px;
  font-weight: 500;
`;

export const RemoveLink = styled.button`
  padding: 0;
  border: 0;
  background: none;
  font-size: 16px;
  font-weight: 500;
  color: ${colors.remove};
  text-decoration: underline;
  white-space: nowrap;
`;

export const Notice = styled.p`
  font-size: 16px;
  font-weight: 400;
  color: ${colors.remove};
`;

// Colunas do Figma: descrição, Ø, qtd, un., peso, valor unit., total e lixeira
export const Grid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow-x: auto;

  & > div {
    display: grid;
    grid-template-columns: minmax(120px, 1fr) 24px 100px 28px 64px 145px 84px 20px;
    align-items: center;
    gap: 8px;
    min-width: 640px;
  }
`;

export const Cell = styled.span`
  font-size: 16px;
  white-space: nowrap;
  ${({ $ellipsis }) =>
    $ellipsis &&
    css`
      overflow: hidden;
      text-overflow: ellipsis;
    `}
`;

export const Input = styled.input`
  width: 100%;
  padding: 10px;
  border: 1px solid ${colors.panel};
  border-radius: 8px;
  font-size: 16px;
  color: ${colors.black};

  &::placeholder {
    color: ${colors.black};
  }
  /* Sem as setinhas do campo numérico: no Figma o campo é limpo */
  appearance: textfield;
  &::-webkit-outer-spin-button,
  &::-webkit-inner-spin-button {
    appearance: none;
    margin: 0;
  }
`;

export const Totals = styled.div`
  margin-top: auto;
  padding: 24px;
  border-top: 1px solid ${colors.panel};

  & > div {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  & > div:first-child {
    justify-content: space-between;
  }
  & h3 {
    font-size: 20px;
  }
  & strong {
    font-size: 24px;
    font-weight: 500;
  }
  & span {
    font-size: 16px;
    color: ${colors.textSoft};
  }
  & b {
    font-size: 18px;
    font-weight: 500;
    color: ${colors.textSoft};
  }
`;

export const Footer = styled.footer`
  display: flex;
  justify-content: center;
  padding: 40px 80px;

  @media (max-width: 900px) {
    padding: 24px;
  }
`;

export const FooterInner = styled.div`
  ${inner}
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 24px;
`;

export const SaveButton = styled.button`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border: 0;
  border-radius: 16px;
  background: ${colors.accent};
  font-size: 20px;
  font-weight: 500;
  color: ${colors.black};

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
`;

export const SaveArea = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
`;

export const SaveStatus = styled.p`
  max-width: 360px;
  margin-top: 8px;
  font-size: 14px;
  font-weight: 400;
  text-align: right;
  color: ${({ $tone }) => ($tone === "erro" ? colors.remove : colors.felizText)};
`;

// Botões do topo em "Detalhes do orçamento": Apagar (vermelho) e Baixar planilha (amarelo)
export const TopActions = styled.div`
  display: flex;
  flex-shrink: 0;
  gap: 16px;
  margin-left: auto;
`;

export const DangerButton = styled(SaveButton)`
  background: ${colors.remove};
  color: ${colors.white};
`;
