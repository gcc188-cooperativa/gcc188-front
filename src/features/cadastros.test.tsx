import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "../mocks/server";
import { ADM, MOT, renderApp } from "../test/utils";
import { CadastroForm } from "../shared/ui/cadastro";
import { ClientesPage, clientesCfg } from "./clientes/ClientesPage";
import { CooperadosPage, cooperadosCfg } from "./cooperados/CooperadosPage";
import { UsuariosPage } from "./usuarios/UsuariosPage";
import { DespesaFormPage } from "./despesas/DespesaFormPage";
import { PainelPage } from "./painel/PainelPage";
import { RelatoriosPage } from "./relatorios/RelatoriosPage";

describe("cadastros", () => {
  it("lista cooperados com CPF mascarado e situação", async () => {
    renderApp(<CooperadosPage />, { como: ADM });
    expect(await screen.findByText("•••.456.789-••")).not.toBeNull();
    expect(screen.getAllByText("Ativo").length).toBeGreaterThan(0);
  });
  it("cria cooperado com usuário e mostra conflito de e-mail junto ao campo", async () => {
    renderApp(
      <Routes>
        <Route path="/cooperados/novo" element={<CadastroForm cfg={cooperadosCfg} />} />
      </Routes>,
      { como: ADM, rota: "/cooperados/novo" },
    );
    const u = userEvent.setup();
    await u.type(await screen.findByLabelText(/Nome completo/), "Paulo Nunes");
    await u.type(screen.getByLabelText(/Matrícula/), "0099");
    await u.type(screen.getByLabelText(/CPF/), "11122233344");
    await u.type(screen.getByLabelText(/Data de ingresso/), "2026-01-10");
    await u.type(screen.getByLabelText(/E-mail de acesso/), "mot@coop.example");
    await u.type(screen.getByLabelText(/Senha temporária/), "uma-senha-longa-1");
    await u.click(screen.getByRole("button", { name: "Salvar cadastro" }));
    expect(await screen.findByText("E-mail já cadastrado.")).not.toBeNull();
  });
});
describe("despesas e relatórios", () => {
  it("registra despesa da cooperativa", async () => {
    renderApp(<DespesaFormPage />, { como: ADM });
    const u = userEvent.setup();
    await u.type(await screen.findByLabelText(/Valor/), "10");
    await u.type(screen.getByLabelText("Data"), "2026-11-01");
    await u.type(screen.getByLabelText(/Descrição/), "Teste");
    await u.click(screen.getByRole("button", { name: "Registrar despesa" }));
    expect(await screen.findByText("Despesa registrada.")).not.toBeNull();
  });
  it("motorista não escolhe a origem da despesa", async () => {
    renderApp(<DespesaFormPage />, { como: MOT });
    await screen.findByLabelText("Categoria");
    expect(screen.queryByText("Origem")).toBeNull();
  });
  it("resumo financeiro mostra as roscas", async () => {
    renderApp(<RelatoriosPage />, { como: ADM });
    expect(await screen.findByRole("img", { name: /Divisão do valor recebido/ })).not.toBeNull();
  });
  it("painel mostra aviso de aprovação pendente e próximos vencimentos", async () => {
    renderApp(<PainelPage />, { como: ADM });
    expect(await screen.findByText(/aguarda a sua aprovação/)).not.toBeNull();
    expect(screen.getByText("Próximos vencimentos")).not.toBeNull();
  });
  it("painel não exibe NaN quando indicadores vêm inválidos", async () => {
    server.use(
      http.get("*/api/v1/painel/indicadores", () =>
        HttpResponse.json({
          contratos_pendentes_aprovacao: null,
          contratos_ativos: null,
          pagamentos_a_receber: { quantidade: null, valor: null },
          pagamentos_a_repassar: { quantidade: null, valor: null },
          pagamentos_em_atraso: { quantidade: null, valor: null },
          proximos_vencimentos: [],
        }),
      ),
    );
    renderApp(<PainelPage />, { como: ADM });
    expect(await screen.findByText("A receber")).not.toBeNull();
    expect(document.body.textContent).not.toMatch(/NaN/);
  });
});

describe("cadastros adicionais", () => {
  it("filtra cooperados por busca e situação", async () => {
    renderApp(<CooperadosPage />, { como: ADM });
    const u = userEvent.setup();
    await screen.findAllByText("Carlos Mendes");
    await u.type(screen.getByLabelText("Buscar por nome ou matrícula"), "Carlos");
    await u.selectOptions(screen.getByLabelText("Situação"), "true");
    expect(screen.getAllByText("Ativo").length).toBeGreaterThan(0);
  });
  it("executa ação editar", async () => {
    renderApp(<CooperadosPage />, { como: ADM });
    const u = userEvent.setup();
    await screen.findAllByText("Carlos Mendes");
    await u.click((await screen.findAllByRole("button", { name: "Editar" }))[0]);
  });

  it("inativa um cooperado", async () => {
    renderApp(<CooperadosPage />, { como: ADM });
    const u = userEvent.setup();
    await screen.findAllByText("Carlos Mendes");
    await u.click((await screen.findAllByRole("button", { name: "Escolher outra ação" }))[0]);
    await u.click(await screen.findByRole("menuitem", { name: "Inativar" }));
    await u.click(await screen.findByRole("button", { name: "Confirmar" }));
    expect(await screen.findByText("Carlos Mendes")).not.toBeNull();
  });
});
describe("validação por expressão regular nos cadastros", () => {
  it("impede salvar cooperado com CPF, telefone, e-mail e senha inválidos", async () => {
    renderApp(
      <Routes>
        <Route path="/cooperados/novo" element={<CadastroForm cfg={cooperadosCfg} />} />
      </Routes>,
      { como: ADM, rota: "/cooperados/novo" },
    );
    const u = userEvent.setup();
    await u.type(await screen.findByLabelText(/Nome completo/), "Paulo Nunes");
    await u.type(screen.getByLabelText(/Matrícula/), "0099");
    await u.type(screen.getByLabelText(/CPF/), "123");
    await u.type(screen.getByLabelText(/Telefone/), "abc");
    await u.type(screen.getByLabelText(/Data de ingresso/), "2026-01-10");
    await u.type(screen.getByLabelText(/E-mail de acesso/), "invalido");
    await u.type(screen.getByLabelText(/Senha temporária/), "curta");
    await u.click(screen.getByRole("button", { name: "Salvar cadastro" }));
    expect(
      await screen.findByText("Informe um CPF com 11 dígitos, somente números."),
    ).not.toBeNull();
    expect(screen.getByText("Informe um telefone válido com DDD.")).not.toBeNull();
    expect(screen.getByText("Informe um e-mail válido.")).not.toBeNull();
    expect(screen.getByText("Use ao menos 12 caracteres.")).not.toBeNull();
    expect(screen.queryByText("Cadastro salvo.")).toBeNull();
  });
  it("aceita CNPJ válido e rejeita documento inválido no cadastro de cliente", async () => {
    renderApp(
      <Routes>
        <Route path="/clientes/novo" element={<CadastroForm cfg={clientesCfg(true)} />} />
      </Routes>,
      { como: ADM, rota: "/clientes/novo" },
    );
    const u = userEvent.setup();
    await u.type(await screen.findByLabelText(/Nome ou razão social/), "Nova Empresa");
    await u.type(screen.getByLabelText(/CPF ou CNPJ/), "123");
    await u.type(screen.getByLabelText(/E-mail de contato/), "contato@empresa.example");
    await u.type(screen.getByLabelText(/E-mail de acesso/), "acesso@empresa.example");
    await u.type(screen.getByLabelText(/Senha temporária/), "uma-senha-longa-1");
    await u.click(screen.getByRole("button", { name: "Salvar cadastro" }));
    expect(
      await screen.findByText("Informe um CPF (11 dígitos) ou CNPJ (14 dígitos), somente números."),
    ).not.toBeNull();
    const doc = screen.getByLabelText(/CPF ou CNPJ/);
    await u.clear(doc);
    await u.type(doc, "12345678000195");
    await u.click(screen.getByRole("button", { name: "Salvar cadastro" }));
    expect(await screen.findByText("Cadastro salvo.")).not.toBeNull();
  });
});
describe("cadastros adicionais", () => {
  it("filtra usuários por papel e situação", async () => {
    renderApp(<UsuariosPage />, { como: ADM });
    const u = userEvent.setup();
    await screen.findAllByText("Marina Lopes");
    await u.selectOptions(screen.getByLabelText("Papel"), "ADMINISTRADOR");
    await u.selectOptions(screen.getByLabelText("Situação"), "true");
    expect(screen.getAllByText("Ativo").length).toBeGreaterThan(0);
  });
  it("edita cooperado", async () => {
    renderApp(
      <Routes>
        <Route path="/cooperados/:id/editar" element={<CadastroForm cfg={cooperadosCfg} />} />
      </Routes>,
      { como: ADM, rota: "/cooperados/1/editar" },
    );
    const u = userEvent.setup();
    const nome = await screen.findByDisplayValue("Carlos Mendes");
    await u.clear(nome);
    await u.type(nome, "Carlos Editado");
    await u.click(screen.getByRole("button", { name: "Salvar cadastro" }));
    expect(await screen.findByText("Cadastro salvo.")).not.toBeNull();
  });
  it("cria cooperado com sucesso", async () => {
    renderApp(
      <Routes>
        <Route path="/cooperados/novo" element={<CadastroForm cfg={cooperadosCfg} />} />
      </Routes>,
      { como: ADM, rota: "/cooperados/novo" },
    );
    const u = userEvent.setup();
    await u.type(await screen.findByLabelText(/Nome completo/), "Paulo Nunes");
    await u.type(screen.getByLabelText(/Matrícula/), "0099");
    await u.type(screen.getByLabelText(/CPF/), "11122233344");
    await u.type(screen.getByLabelText(/Data de ingresso/), "2026-01-10");
    await u.type(screen.getByLabelText(/E-mail de acesso/), "novo.coop@coop.example");
    await u.type(screen.getByLabelText(/Senha temporária/), "uma-senha-longa-1");
    await u.click(screen.getByRole("button", { name: "Salvar cadastro" }));
    expect(await screen.findByText("Cadastro salvo.")).not.toBeNull();
  });
  it("lista vazia de cooperados", async () => {
    server.use(
      http.get("*/api/v1/cooperados", () =>
        HttpResponse.json({ content: [], page: 0, size: 20, total_elements: 0, total_pages: 0 }),
      ),
    );
    renderApp(<CooperadosPage />, { como: ADM });
    expect(await screen.findByText("Nada cadastrado ainda.")).not.toBeNull();
  });
  it("motorista lista somente a identificação dos clientes, sem ações", async () => {
    renderApp(<ClientesPage />, { como: MOT });
    expect(await screen.findByText("Transportes Alvorada")).not.toBeNull();
    expect(screen.getByRole("columnheader", { name: "Nome" })).not.toBeNull();
    expect(screen.getByRole("columnheader", { name: "Documento" })).not.toBeNull();
    expect(screen.queryByRole("columnheader", { name: "Telefone" })).toBeNull();
    expect(screen.queryByRole("columnheader", { name: "Situação" })).toBeNull();
    expect(screen.queryByRole("columnheader", { name: "Ações" })).toBeNull();
  });
});
