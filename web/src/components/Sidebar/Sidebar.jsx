import { FileText, Gear, House, PencilSimple, SignOut } from "@phosphor-icons/react";
import logo from "../../assets/logo-escuro.png";
import { supabase } from "../../services/supabaseClient.js";
import { Avatar, Bottom, Item, Logo, Nav, Profile, Section, Side } from "./Sidebar.styles.js";

// Nome mostrado no menu: o cadastrado no Supabase (user_metadata.nome) ou o começo do e-mail
export const userName = (user) => user?.user_metadata?.nome || user?.user_metadata?.name || user?.email?.split("@")[0] || "";

// Menu lateral (Figma "Home"). "Opções" e "Ver perfil" aparecem desativados até existirem essas telas.
export default function Sidebar({ user, page, onNavigate }) {
  const name = userName(user);
  return (
    <Side>
      <Logo src={logo} alt="Frasmil" />

      <Profile>
        <Avatar aria-hidden="true">{name.charAt(0).toUpperCase()}</Avatar>
        <div>
          <strong>{name}</strong>
          <span>Ver perfil</span>
        </div>
        <PencilSimple size={18} aria-hidden="true" />
      </Profile>

      <Nav aria-label="Menu principal">
        <Section>Geral</Section>
        <Item type="button" $active={page === "home"} aria-current={page === "home" ? "page" : undefined} onClick={() => onNavigate("home")}>
          <House size={20} />
          Início
        </Item>
        <Item type="button" $active={page === "orcamentos"} aria-current={page === "orcamentos" ? "page" : undefined} onClick={() => onNavigate("orcamentos")}>
          <FileText size={20} />
          Orçamentos
        </Item>

        <Section>Configurações</Section>
        <Item type="button" disabled title="Em breve">
          <Gear size={20} />
          Opções
        </Item>
      </Nav>

      <Bottom>
        <Item type="button" $danger onClick={() => supabase.auth.signOut()}>
          <SignOut size={20} />
          Sair
        </Item>
      </Bottom>
    </Side>
  );
}
