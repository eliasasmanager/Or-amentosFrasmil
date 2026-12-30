import { createGlobalStyle } from "styled-components";
import { colors } from "../utils/colors.js";
import { hanken } from "./fonts.js";

export const GlobalStyle = createGlobalStyle`
  :root {
    font-family: ${hanken};
    letter-spacing: -0.03em;
    color: ${colors.black};
    background: ${colors.panel};
    -webkit-font-smoothing: antialiased;
  }

  * { box-sizing: border-box; }
  body { margin: 0; }
  h1, h2, h3, p { margin: 0; font-weight: 500; }
  button { font: inherit; color: inherit; letter-spacing: inherit; cursor: pointer; }
  input { font: inherit; letter-spacing: inherit; }
  :focus-visible { outline: 2px solid ${colors.brand}; outline-offset: 2px; }
`;
