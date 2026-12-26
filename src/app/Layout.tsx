import {
  ActionIcon,
  Button,
  Menu,
  useComputedColorScheme,
  useMantineColorScheme,
} from "@mantine/core";
import { useDisclosure, useLocalStorage } from "@mantine/hooks";
import { useEffect, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { AlterarSenhaModal } from "../features/auth/AlterarSenhaModal";
import { useSession } from "../features/auth/session";
import { MENU, type Papel } from "../shared/permissions";
import { PAPEL } from "../shared/ui";
import { Icone } from "../shared/ui/icons";

function iniciaisDe(nome: string) {
  return nome
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
function TopBar({
  nome,
  papel,
  onTema,
  onSenha,
  onLogout,
}: {
  nome: string;
  papel: string;
  onTema: () => void;
  onSenha: () => void;
  onLogout: () => void;
}) {
  const iniciais = iniciaisDe(nome);
  return (
    <div className="top">
      <div className="tr">
        <ActionIcon
          variant="default"
          className="tb"
          aria-label="Alternar tema claro/escuro"
          title="Alternar tema claro/escuro"
          onClick={onTema}
        >
          <Icone n="sol" className="sol" />
          <Icone n="lua" className="lua" />
        </ActionIcon>
        <Menu
          position="bottom-end"
          shadow="md"
          withInitialFocusPlaceholder={false}
          classNames={{ dropdown: "mn-dd", item: "mn-i" }}
        >
          <Menu.Target>
            <Button
              variant="default"
              className="bt ub"
              aria-label={`Menu do usuário ${nome}`}
              title={`${nome} · ${PAPEL[papel]}`}
            >
              <span className="av" aria-hidden="true">
                {iniciais}
              </span>
              <span className="un">{nome}</span>
              <Icone n="chevD" />
            </Button>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item onClick={onSenha}>Mudar senha</Menu.Item>
            <Menu.Item className="dg" onClick={onLogout}>
              Sair
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </div>
    </div>
  );
}

function MenuLateral({
  mini,
  setMini,
  pathname,
  papel,
}: {
  mini: boolean;
  setMini: (mini: boolean) => void;
  pathname: string;
  papel: Papel;
}) {
  const menu = MENU.filter((m) => m.papeis.includes(papel));
  const ativo = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));
  const rotuloMenu = mini ? "Expandir menu" : "Recolher menu";
  return (
    <aside className="side">
      <div className="sh">
        <p className="logo">Cooperativa</p>
        <ActionIcon
          variant="default"
          className="cl"
          aria-controls="nav"
          aria-expanded={!mini}
          aria-label={rotuloMenu}
          title={rotuloMenu}
          onClick={() => setMini(!mini)}
        >
          <Icone n="chevL" />
        </ActionIcon>
      </div>
      <nav className="nav" id="nav" aria-label="Menu principal">
        {menu.map((m) => (
          <Link
            key={m.to}
            to={m.to}
            className={ativo(m.to) ? "on" : ""}
            aria-current={ativo(m.to) ? "page" : undefined}
            title={m.label}
          >
            <Icone n={m.icone} />
            <span className="lb">{m.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}

/** Estrutura do protótipo: barra superior, menu lateral recolhível (ícones no tablet, barra inferior no celular) e conteúdo. */
export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useSession();
  const [mini, setMini] = useLocalStorage({ key: "mini", defaultValue: false });
  const [senha, { open, close }] = useDisclosure(false);
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const atual = useComputedColorScheme("light");
  const { pathname } = useLocation();
  // Os tokens do protótipo reagem a data-theme; em "auto" o atributo sai e vale prefers-color-scheme.
  useEffect(() => {
    const r = document.documentElement;
    if (colorScheme === "auto") r.removeAttribute("data-theme");
    else r.setAttribute("data-theme", colorScheme);
  }, [colorScheme]);
  return (
    <>
      <TopBar
        nome={user!.nome}
        papel={user!.papel}
        onTema={() => setColorScheme(atual === "dark" ? "light" : "dark")}
        onSenha={open}
        onLogout={logout}
      />
      <div className={`app${mini ? " mini" : ""}`}>
        <MenuLateral mini={mini} setMini={setMini} pathname={pathname} papel={user!.papel} />
        <main>{children}</main>
      </div>
      <AlterarSenhaModal opened={senha} onClose={close} />
    </>
  );
}
