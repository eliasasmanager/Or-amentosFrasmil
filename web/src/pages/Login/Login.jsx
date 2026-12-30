import { useState } from "react";
import { supabase } from "../../services/supabaseClient.js";
import { Card, ErrorText, Field, Screen, SubmitButton } from "./Login.styles.js";

// Entrada da equipe. Os usuários são criados no painel do Supabase (cadastro aberto desligado).
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError("E-mail ou senha incorretos.");
    setLoading(false);
  }

  return (
    <Screen>
      <Card onSubmit={handleSubmit}>
        <div>
          <h1>Orçamentos</h1>
          <p>Entre com seu e-mail e senha.</p>
        </div>
        <Field>
          E-mail
          <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field>
          Senha
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        {error && <ErrorText role="alert">{error}</ErrorText>}
        <SubmitButton type="submit" disabled={loading}>
          {loading ? "Entrando…" : "Entrar"}
        </SubmitButton>
      </Card>
    </Screen>
  );
}
