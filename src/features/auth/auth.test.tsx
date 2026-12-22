import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { App } from "../../app/App";
import { NOVO, renderApp } from "../../test/utils";

async function entrar(email: string, senha: string) {
  const u = userEvent.setup();
  await u.type(await screen.findByLabelText(/E-mail/), email);
  await u.type(screen.getByLabelText(/Senha/), senha);
  await u.click(screen.getByRole("button", { name: "Entrar" }));
}
describe("autenticação", () => {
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
    await u.click(screen.getByRole("button", { name: "Claro/escuro" }));
    expect(document.documentElement.getAttribute("data-theme")).toMatch(/dark|light/);
  });
});
describe("troca de senha", () => {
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
  it("altera senha pelo modal", async () => {
    renderApp(<App />, { como: 1, porta: false });
    const u = userEvent.setup();
    await u.click(await screen.findByRole("button", { name: "Alterar senha" }));
    await u.type(await screen.findByLabelText(/Senha atual/), "senha-correta-123");
    await u.type(screen.getByLabelText(/Nova senha/), "uma-senha-bem-longa-123");
    await u.click(screen.getByRole("button", { name: "Salvar senha" }));
    expect(await screen.findByText("Senha alterada.")).not.toBeNull();
  });
  it("mostra erro no modal com senha inválida", async () => {
    renderApp(<App />, { como: 1, porta: false });
    const u = userEvent.setup();
    await u.click(await screen.findByRole("button", { name: "Alterar senha" }));
    await u.type(await screen.findByLabelText(/Senha atual/), "senha-correta-123");
    await u.type(screen.getByLabelText(/Nova senha/), "curta");
    await u.click(screen.getByRole("button", { name: "Salvar senha" }));
    expect((await screen.findAllByText(/Use ao menos 12 caracteres/)).length).toBeGreaterThan(0);
  });
});
describe("sessão", () => {
  it("faz logout", async () => {
    renderApp(<App />, { como: 1, porta: false });
    const u = userEvent.setup();
    await u.click(await screen.findByRole("button", { name: "Sair" }));
    expect(await screen.findByText("Entrar na cooperativa")).not.toBeNull();
  });
  it("limpa sessão ao evento sessao-expirada", async () => {
    renderApp(<App />, { como: 1, porta: false });
    await screen.findByText(/Entrou como/);
    window.dispatchEvent(new Event("sessao-expirada"));
    expect(await screen.findByText("Entrar na cooperativa")).not.toBeNull();
  });
});
