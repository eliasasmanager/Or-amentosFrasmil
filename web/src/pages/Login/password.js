// Regras e mensagens de senha usadas no login e na recuperação
export const MIN_PASSWORD_LENGTH = 8;

export function validateNewPassword(password, confirm) {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `A senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  }
  if (password !== confirm) return "As senhas não são iguais.";
  return "";
}

export function friendlyAuthError(error) {
  const msg = (error?.message || "").toLowerCase();
  if (msg.includes("weak") || msg.includes("password should")) return "Senha fraca. Use letras, números e símbolos.";
  if (msg.includes("same") && msg.includes("password")) return "A nova senha precisa ser diferente da anterior.";
  if (msg.includes("rate") || msg.includes("seconds")) return "Muitas tentativas seguidas. Aguarde um minuto e tente de novo.";
  if (msg.includes("expired") || msg.includes("invalid") || msg.includes("token")) {
    return "Código incorreto ou vencido. Volte ao início e peça um novo.";
  }
  return "Não foi possível concluir. Tente novamente.";
}
