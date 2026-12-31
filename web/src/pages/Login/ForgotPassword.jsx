import { useState } from "react";
import { CaretLeft, Envelope } from "@phosphor-icons/react";
import { supabase } from "../../services/supabaseClient.js";
import AuthShell from "./AuthShell.jsx";
import CodeInput from "./CodeInput.jsx";
import PasswordInput from "./PasswordInput.jsx";
import { friendlyAuthError, validateNewPassword } from "./password.js";
import {
  ErrorText,
  Fields,
  InputBox,
  PrimaryButton,
  TextButton,
  TitleBlock,
  VisuallyHidden,
  Waiting,
} from "./Login.styles.js";

const CODE_LENGTH = 6;
const REDIRECT_MS = 2500;

// "Esqueci minha senha" (Figma, 4 telas): e-mail -> código de 6 dígitos -> nova senha -> sucesso.
// O código vale 15 minutos (Supabase > Email OTP Expiration) e chega pelo Gmail da Frasmil.
// onRecovery(true) avisa o App para não trocar de tela quando o código cria a sessão;
// onRecovery(false) libera a Home no fim (ou se o código falhar).
export default function ForgotPassword({ initialEmail = "", onBack, onRecovery }) {
  const [step, setStep] = useState("email"); // email | code | password | done
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const cleanEmail = email.trim();

  // Voltar depois de validar o código encerra a sessão criada por ele
  async function back() {
    if (step === "password") {
      await supabase.auth.signOut();
      onRecovery?.(false);
    }
    onBack();
  }

  async function sendCode(e) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return setError("Informe um e-mail válido.");
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail);
    setLoading(false);
    // Por segurança, segue igual exista ou não uma conta com esse e-mail; só o limite de envios aparece
    if (error && friendlyAuthError(error).startsWith("Muitas")) return setError(friendlyAuthError(error));
    setStep("code");
  }

  async function verifyCode(token = code) {
    if (token.length < CODE_LENGTH) return setError(`Digite os ${CODE_LENGTH} dígitos do código.`);
    setLoading(true);
    setError("");
    onRecovery?.(true);
    const { error } = await supabase.auth.verifyOtp({ email: cleanEmail, token, type: "recovery" });
    setLoading(false);
    if (error) {
      onRecovery?.(false);
      return setError(friendlyAuthError(error));
    }
    setStep("password");
  }

  async function savePassword(e) {
    e.preventDefault();
    const invalid = validateNewPassword(password, confirm);
    if (invalid) return setError(invalid);
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return setError(friendlyAuthError(error));
    setStep("done");
    setTimeout(() => onRecovery?.(false), REDIRECT_MS);
  }

  const backButton = (
    <TextButton type="button" onClick={back}>
      <CaretLeft size={20} />
      Voltar ao início
    </TextButton>
  );
  const errorText = error && <ErrorText role="alert">{error}</ErrorText>;

  if (step === "email") {
    return (
      <AuthShell onSubmit={sendCode}>
        <TitleBlock>
          <h1>Recuperar senha</h1>
          <p>Informe o email cadastrado e enviaremos um código para recuperar sua senha.</p>
        </TitleBlock>
        <Fields>
          <InputBox>
            <Envelope size={20} aria-hidden="true" />
            <VisuallyHidden>E-mail</VisuallyHidden>
            <input
              type="email"
              autoComplete="email"
              placeholder="Email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              autoFocus
            />
          </InputBox>
          {errorText}
        </Fields>
        <PrimaryButton type="submit" disabled={loading}>
          {loading ? "Enviando…" : "Enviar código"}
        </PrimaryButton>
        {backButton}
      </AuthShell>
    );
  }

  if (step === "code") {
    return (
      <AuthShell
        onSubmit={(e) => {
          e.preventDefault();
          verifyCode();
        }}
      >
        <TitleBlock>
          <h1>Código enviado!</h1>
          <p>Se o email estiver correto, você receberá um código para alterar sua senha.</p>
        </TitleBlock>
        <Fields>
          <CodeInput
            length={CODE_LENGTH}
            value={code}
            onChange={(v) => {
              setCode(v);
              setError("");
            }}
            onComplete={(v) => verifyCode(v)}
            error={Boolean(error)}
            disabled={loading}
            autoFocus
          />
          {errorText}
        </Fields>
        <PrimaryButton type="submit" disabled={loading}>
          {loading ? "Verificando…" : "Confirmar código"}
        </PrimaryButton>
        {backButton}
      </AuthShell>
    );
  }

  if (step === "password") {
    return (
      <AuthShell onSubmit={savePassword}>
        <TitleBlock>
          <h1>Altere a sua senha!</h1>
          <p>Código confirmado! Agora, altere a sua senha.</p>
        </TitleBlock>
        <Fields>
          <PasswordInput
            label="Nova senha"
            placeholder="Nova senha"
            autoComplete="new-password"
            value={password}
            onChange={(v) => {
              setPassword(v);
              setError("");
            }}
            autoFocus
          />
          <PasswordInput
            label="Repita a sua nova senha"
            placeholder="Repita a sua nova senha"
            autoComplete="new-password"
            value={confirm}
            onChange={(v) => {
              setConfirm(v);
              setError("");
            }}
          />
          {errorText}
        </Fields>
        <PrimaryButton type="submit" disabled={loading}>
          {loading ? "Salvando…" : "Confirmar"}
        </PrimaryButton>
        {backButton}
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <TitleBlock role="status">
        <h1>Sua senha foi alterada com sucesso!</h1>
        <p>Estamos redirecionando você até a tela inicial.</p>
      </TitleBlock>
      <Waiting>Aguarde alguns instantes...</Waiting>
    </AuthShell>
  );
}
