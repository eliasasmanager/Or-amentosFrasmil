import logo from "../../assets/logo-claro.png";
import { Card, Logo, Screen } from "./Login.styles.js";

// Moldura das telas de acesso: foto ao fundo e cartão com o logo da Frasmil
export default function AuthShell({ onSubmit, children }) {
  return (
    <Screen>
      <Card onSubmit={onSubmit ?? ((e) => e.preventDefault())} noValidate>
        <Logo src={logo} alt="Frasmil" />
        {children}
      </Card>
    </Screen>
  );
}
