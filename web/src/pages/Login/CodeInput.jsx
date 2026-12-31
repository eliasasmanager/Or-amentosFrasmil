import { useRef } from "react";
import { CodeBox, CodeRow } from "./Login.styles.js";

// Código de verificação com uma caixa por dígito.
// - digitar avança para a próxima caixa; Backspace volta; setas andam entre as caixas
// - colar o código inteiro (ou o celular preencher sozinho) distribui pelas caixas
// - chama onComplete quando todas as caixas estão preenchidas
export default function CodeInput({ length, value, onChange, onComplete, error, disabled, autoFocus }) {
  const refs = useRef([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  const focusBox = (i) => {
    const el = refs.current[Math.max(0, Math.min(length - 1, i))];
    el?.focus();
    el?.select();
  };

  function update(next) {
    const clean = next.replace(/\D/g, "").slice(0, length);
    onChange(clean);
    if (clean.length === length) onComplete?.(clean);
  }

  function handleChange(i, raw) {
    const typed = raw.replace(/\D/g, "");
    if (!typed) return;
    if (typed.length > 1) {
      // Colou ou o celular preencheu vários dígitos de uma vez
      update(value.slice(0, i) + typed);
      focusBox(i + typed.length);
      return;
    }
    const chars = digits.slice();
    chars[i] = typed;
    update(chars.join("").slice(0, length));
    focusBox(i + 1);
  }

  function handleKeyDown(i, e) {
    if (e.key === "Backspace") {
      e.preventDefault();
      const chars = digits.slice();
      if (chars[i]) {
        chars[i] = "";
        onChange(chars.join(""));
      } else if (i > 0) {
        chars[i - 1] = "";
        onChange(chars.join(""));
        focusBox(i - 1);
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusBox(i - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusBox(i + 1);
    }
  }

  function handlePaste(i, e) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    e.preventDefault();
    update((value.slice(0, i) + pasted).slice(0, length));
    focusBox(i + pasted.length);
  }

  return (
    <CodeRow role="group" aria-label={`Código de verificação de ${length} dígitos`}>
      {digits.map((d, i) => (
        <CodeBox
          key={i}
          ref={(el) => (refs.current[i] = el)}
          value={d}
          $error={error}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={i === 0 ? length : 1}
          placeholder="0"
          aria-label={`Dígito ${i + 1} de ${length}`}
          aria-invalid={error || undefined}
          disabled={disabled}
          autoFocus={autoFocus && i === 0}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={(e) => handlePaste(i, e)}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </CodeRow>
  );
}
