// Paleta de cores do painel (base Tailwind: neutral, green, amber, red e slate).
// Use nos estilos com styled-components: `color: ${colors.text};`

export const colors = {
  // Neutros
  white: "#ffffff",
  background: "#ffffff", // fundo da página
  canvas: "#ebebeb", // fundo da área de conversa e das telas de login
  surface: "#ffffff", // cartões, barras e janelas
  border: "#e5e5e5", // neutral-200
  borderStrong: "#d4d4d4", // neutral-300
  divider: "#eeeeee", // linhas do menu do avatar
  text: "#171717", // neutral-900
  muted: "#737373", // neutral-500 (texto secundário)
  subtle: "#a3a3a3", // neutral-400 (texto de apoio, placeholders)
  hover: "#fafafa", // neutral-50
  avatar: "#f0f0f0", // fundo dos avatares
  avatarHover: "#e7e7e7",
  iconHover: "#f2f2f2",

  // Escuro (botões principais)
  dark: "#0f172a", // slate-900
  darkHover: "#1e293b", // slate-800
  dragOver: "#f1f5f9", // slate-100 (arrastar arquivo sobre o campo)

  // Status de espera
  feliz: "#16a34a", // green-600
  felizSoft: "#f0fdf4", // green-50
  felizText: "#166534", // green-800 (texto sobre felizSoft)
  ok: "#d97706", // amber-600
  okBadge: "#f59e0b", // amber-500
  okSoft: "#fffbeb", // amber-50
  okText: "#92400e", // amber-800 (texto sobre okSoft)
  nervoso: "#dc2626", // red-600
  nervosoBadge: "#ef4444", // red-500
  nervosoSoft: "#fef2f2", // red-50
  nervosoBorder: "#fecaca", // red-200

  // Ações
  primary: "#16a34a", // contorno de foco
  danger: "#dc2626", // erros e "Sair"

  // Conversa
  bubbleOut: "#dcf5e3", // balão das mensagens enviadas
  bubbleOutMeta: "#5f8a6c", // data e status dentro do balão enviado
  escHint: "#dcdcdc", // fundo do aviso "Aperte Esc"
  escHintText: "#525252",

  // Marca ASManager (nova tela de login)
  brand: "#2f0f26", // botão "Entrar", link e linhas sobre a imagem
  brandHover: "#4a1a3d",
  black: "#000000", // título da tela de login
  textLight: "#a9a9a9", // subtítulo e rodapé da tela de login
  inputBorder: "#dfe4ea",
  inputIcon: "#6b7280",
  placeholder: "#9ca3af",

  // Layout novo: menu lateral e Dashboard (Figma "Home")
  panel: "#eeeeee", // fundo da área principal, item ativo do menu e bordas dos cartões
  ink: "#111928", // ícone e texto do item ativo e do caminho "Home"
  sectionLabel: "#bebebe", // títulos "Atendimentos", "Configurações", "Outros"
  logout: "#e04d4d", // botão "Sair"
  logoutSoft: "rgba(224, 77, 77, 0.08)",
  chartTrack: "#d9d9d9", // parte não usada do gráfico de uso
  trendUp: "#6bc02a",
  felizIcon: "#6bc02a", // rosto "Feliz" na lista e no topo da conversa (Figma)
  brandSoft: "rgba(47, 15, 38, 0.08)", // conversas não lidas e balão enviado
  brandSoftStrong: "rgba(47, 15, 38, 0.14)", // conversa aberta
  mutedNew: "#637381", // textos de apoio em "Meus dados" (caminho, subtítulo, índice)
  dividerNew: "#dedede", // linhas dos cartões e botão voltar em "Meus dados"

  // Orçamentos (Figma "Frasmil")
  textSoft: "#797979", // subtítulos, cabeçalho da tabela e lista de arquivos
  remove: "#ed2121", // "Remover arquivo" e lixeiras
  accent: "#ffc71d", // botões principais, links do login e valores da Home
  accentSoft: "#fff6dd", // item ativo do menu lateral
  backButton: "#d9d9d9",

  // Transparências (fundos de janelas e sombras)
  overlay: "rgba(23, 23, 23, 0.45)", // fundo atrás das janelas
  lightboxOverlay: "rgba(15, 23, 42, 0.85)", // fundo da foto ampliada
  lightboxButton: "rgba(255, 255, 255, 0.15)",
  focusRing: "rgba(15, 23, 42, 0.08)", // brilho do campo de resposta em foco
  shadowSoft: "rgba(0, 0, 0, 0.1)",
  shadowMedium: "rgba(0, 0, 0, 0.18)",
  shadowStrong: "rgba(0, 0, 0, 0.4)",
};
