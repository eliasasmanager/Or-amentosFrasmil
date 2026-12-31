import { useState } from "react";
import { Envelope } from "@phosphor-icons/react";
import { supabase } from "../../services/supabaseClient.js";
import AuthShell from "./AuthShell.jsx";
import ForgotPassword from "./ForgotPassword.jsx";
import PasswordInput from "./PasswordInput.jsx";
import { ErrorText, Fields, InputBox, PrimaryButton, TextButton, TitleBlock, VisuallyHidden } from "./Login.styles.js";

// Entrada da equipe. Os usuários são criados no painel do Supabase (cadastro aberto desligado).
export default function Login({ onRecovery }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgot, setForgot] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setError("E-mail ou senha incorretos.");
    setLoading(false);
  }

  if (forgot) {
    return <ForgotPassword initialEmail={email} onBack={() => setForgot(false)} onRecovery={onRecovery} />;
  }

  return (
    <AuthShell onSubmit={handleSubmit}>
      <TitleBlock>
        <h1>Seja bem-vindo(a) novamente!</h1>
        <p>Informe seu e-mail e senha para acessar o sistema</p>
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
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </InputBox>
        <PasswordInput
          label="Senha"
          placeholder="Senha"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
        />
        {error && <ErrorText role="alert">{error}</ErrorText>}
      </Fields>

      <PrimaryButton type="submit" disabled={loading}>
        {loading ? "Entrando…" : "Entrar"}
      </PrimaryButton>
      <TextButton type="button" onClick={() => setForgot(true)}>
        Esqueci minha senha
      </TextButton>
    </AuthShell>
  );
}
