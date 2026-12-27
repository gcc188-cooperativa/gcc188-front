import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { App } from "../../app/App";
import { server } from "../../mocks/server";
import { NOVO, renderApp } from "../../test/utils";

async function entrar(email: string, senha: string) {
  const u = userEvent.setup();
  await u.type(await screen.findByLabelText(/E-mail/), email);
  await u.type(screen.getByLabelText(/Senha/), senha);
  await u.click(screen.getByRole("button", { name: "Entrar" }));
}
async function abrirMenu(u: ReturnType<typeof userEvent.setup>) {
  await u.click(await screen.findByRole("button", { name: /^Menu do usuário / }));
  return screen.findByRole("menu");
}
async function abrirModalSenha(u: ReturnType<typeof userEvent.setup>) {
  await abrirMenu(u);
  await u.click(await screen.findByRole("menuitem", { name: "Mudar senha" }));
  return screen.findByRole("dialog");
}
describe("autenticação", () => {
  it("valida formato de e-mail e campos obrigatórios antes de chamar a API", async () => {
    renderApp(<App />, { porta: false });
    const u = userEvent.setup();
    await u.click(await screen.findByRole("button", { name: "Entrar" }));
    expect(await screen.findByText("Informe e-mail.")).not.toBeNull();
    expect(screen.getByText("Informe senha.")).not.toBeNull();
    await u.type(screen.getByLabelText(/E-mail/), "email-invalido");
    await u.type(screen.getByLabelText(/Senha/), "senha-correta-123");
    await u.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByText("Informe um e-mail válido.")).not.toBeNull();
    expect(screen.queryByText("Credenciais inválidas.")).toBeNull();
  });
  it("mostra erro com credenciais inválidas", async () => {
    renderApp(<App />, { porta: false });
    await entrar("fin@coop.example", "errada");
    expect(await screen.findByText("Credenciais inválidas.")).not.toBeNull();
  });
  it("entra e mostra o painel do papel", async () => {
    renderApp(<App />, { porta: false });
    await entrar("fin@coop.example", "senha-correta-123");
    expect(await screen.findByRole("heading", { name: /, Rafael$/ })).not.toBeNull();
    expect(screen.queryByRole("link", { name: /Usuários/ })).toBeNull(); // menu só do administrador
  });
  it("exige a troca de senha no primeiro acesso (CA-15)", async () => {
    renderApp(<App />, { porta: false });
    await entrar("novo@coop.example", "senha-correta-123");
    expect(await screen.findByText("Defina sua senha")).not.toBeNull();
  });
  it("volta ao login quando a sessão expira", async () => {
    renderApp(<App />, { como: NOVO + 1, porta: false }); // usuário inexistente: /auth/me responde 401
    expect(await screen.findByText("Entrar na cooperativa")).not.toBeNull();
  });
  it("alterna o menu lateral e o tema", async () => {
    renderApp(<App />, { como: 1, porta: false });
    const u = userEvent.setup();
    await u.click(await screen.findByRole("button", { name: "Recolher menu" }));
    expect(screen.getByRole("button", { name: "Expandir menu" })).not.toBeNull();
    await u.click(screen.getByRole("button", { name: "Alternar tema claro/escuro" }));
    expect(document.documentElement.getAttribute("data-theme")).toMatch(/dark|light/);
  });
  it("abre o menu do usuário com as ações de senha e saída", async () => {
    renderApp(<App />, { como: 1, porta: false });
    const u = userEvent.setup();
    const menu = await abrirMenu(u);
    expect(within(menu).getByRole("menuitem", { name: "Mudar senha" })).not.toBeNull();
    expect(within(menu).getByRole("menuitem", { name: "Sair" })).not.toBeNull();
  });
  it("não tem violações de acessibilidade na barra, no menu e no modal", async () => {
    const u = userEvent.setup();
    const { container } = renderApp(<App />, { como: 1, porta: false });
    await screen.findByRole("button", { name: /^Menu do usuário / });
    expect((await axe(container)).violations).toEqual([]);
    const menu = await abrirMenu(u);
    expect((await axe(menu)).violations).toEqual([]);
    await u.click(within(menu).getByRole("menuitem", { name: "Mudar senha" }));
    const dialog = await screen.findByRole("dialog");
    expect((await axe(dialog)).violations).toEqual([]);
  });
});
describe("troca de senha no primeiro acesso", () => {
  it("troca senha no primeiro acesso", async () => {
    renderApp(<App />, { porta: false });
    await entrar("novo@coop.example", "senha-correta-123");
    const u = userEvent.setup();
    await u.type(await screen.findByLabelText(/Senha atual/), "senha-correta-123");
    await u.type(screen.getByLabelText(/Nova senha/), "uma-senha-bem-longa-123");
    await u.click(screen.getByRole("button", { name: "Salvar senha" }));
    expect(await screen.findByText("Senha alterada.")).not.toBeNull();
  });
  it("mostra erro ao trocar senha inválida", async () => {
    renderApp(<App />, { porta: false });
    await entrar("novo@coop.example", "senha-correta-123");
    const u = userEvent.setup();
    await u.type(await screen.findByLabelText(/Senha atual/), "senha-correta-123");
    await u.type(screen.getByLabelText(/Nova senha/), "curta");
    await u.click(screen.getByRole("button", { name: "Salvar senha" }));
    expect((await screen.findAllByText(/Use ao menos 12 caracteres/)).length).toBeGreaterThan(0);
  });
});
describe("modal de mudar senha", () => {
  it("altera senha pelo modal", async () => {
    renderApp(<App />, { como: 1, porta: false });
    const u = userEvent.setup();
    const dialog = await abrirModalSenha(u);
    await u.type(within(dialog).getByLabelText(/Senha atual/), "senha-correta-123");
    await u.type(within(dialog).getByLabelText(/Nova senha/), "uma-senha-bem-longa-123");
    await u.type(within(dialog).getByLabelText(/Repita a nova senha/), "uma-senha-bem-longa-123");
    await u.click(within(dialog).getByRole("button", { name: "Mudar senha" }));
    expect(await screen.findByText("Senha alterada.")).not.toBeNull();
  });
  it("mostra erro no modal com senha inválida", async () => {
    renderApp(<App />, { como: 1, porta: false });
    const u = userEvent.setup();
    const dialog = await abrirModalSenha(u);
    await u.type(within(dialog).getByLabelText(/Senha atual/), "senha-correta-123");
    await u.type(within(dialog).getByLabelText(/Nova senha/), "curta");
    await u.type(within(dialog).getByLabelText(/Repita a nova senha/), "curta");
    await u.click(within(dialog).getByRole("button", { name: "Mudar senha" }));
    expect(
      (await within(dialog).findAllByText(/Use ao menos 12 caracteres/)).length,
    ).toBeGreaterThan(0);
  });
  it("valida campos obrigatórios e confirmação divergente no modal", async () => {
    renderApp(<App />, { como: 1, porta: false });
    const u = userEvent.setup();
    const dialog = await abrirModalSenha(u);
    await u.click(within(dialog).getByRole("button", { name: "Mudar senha" }));
    expect(await within(dialog).findByText("Informe a senha atual.")).not.toBeNull();
    expect(within(dialog).getByText("Use ao menos 12 caracteres.")).not.toBeNull();
    await u.type(within(dialog).getByLabelText(/Senha atual/), "senha-correta-123");
    await u.type(within(dialog).getByLabelText(/Nova senha/), "uma-senha-bem-longa-123");
    await u.type(within(dialog).getByLabelText(/Repita a nova senha/), "outra-senha-longa-123");
    await u.click(within(dialog).getByRole("button", { name: "Mudar senha" }));
    expect(await within(dialog).findByText("As senhas não coincidem.")).not.toBeNull();
    expect(screen.queryByText("Senha alterada.")).toBeNull();
  });
});
describe("erro do servidor no modal de senha", () => {
  it("mostra o erro junto ao campo e fecha ao cancelar", async () => {
    server.use(
      http.post("*/api/v1/auth/alterar-senha", () =>
        HttpResponse.json(
          {
            title: "Regra de negócio violada.",
            status: 422,
            campos_invalidos: [{ campo: "senha_atual", mensagem: "Senha atual incorreta." }],
          },
          { status: 422 },
        ),
      ),
    );
    renderApp(<App />, { como: 1, porta: false });
    const u = userEvent.setup();
    const dialog = await abrirModalSenha(u);
    await u.type(within(dialog).getByLabelText(/Senha atual/), "senha-correta-123");
    await u.type(within(dialog).getByLabelText(/Nova senha/), "uma-senha-bem-longa-123");
    await u.type(within(dialog).getByLabelText(/Repita a nova senha/), "uma-senha-bem-longa-123");
    await u.click(within(dialog).getByRole("button", { name: "Mudar senha" }));
    expect(await within(dialog).findByText("Senha atual incorreta.")).not.toBeNull();
    await u.click(within(dialog).getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
describe("sessão", () => {
  it("faz logout", async () => {
    renderApp(<App />, { como: 1, porta: false });
    const u = userEvent.setup();
    const menu = await abrirMenu(u);
    await u.click(within(menu).getByRole("menuitem", { name: "Sair" }));
    expect(await screen.findByText("Entrar na cooperativa")).not.toBeNull();
  });
  it("limpa sessão ao evento sessao-expirada", async () => {
    renderApp(<App />, { como: 1, porta: false });
    await screen.findByRole("button", { name: /^Menu do usuário / });
    window.dispatchEvent(new Event("sessao-expirada"));
    expect(await screen.findByText("Entrar na cooperativa")).not.toBeNull();
  });
});
