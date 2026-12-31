import { useState } from "react";
import { Eye, EyeSlash, Password } from "@phosphor-icons/react";
import { EyeButton, InputBox, VisuallyHidden } from "./Login.styles.js";

// Campo de senha com o botão de olho (login e nova senha)
export default function PasswordInput({ label, placeholder, autoComplete, value, onChange, autoFocus }) {
  const [show, setShow] = useState(false);
  return (
    <InputBox>
      <Password size={20} aria-hidden="true" />
      <VisuallyHidden>{label}</VisuallyHidden>
      <input
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoFocus={autoFocus}
        required
      />
      <EyeButton
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? "Esconder senha" : "Mostrar senha"}
        aria-pressed={show}
      >
        {show ? <EyeSlash size={20} /> : <Eye size={20} />}
      </EyeButton>
    </InputBox>
  );
}
