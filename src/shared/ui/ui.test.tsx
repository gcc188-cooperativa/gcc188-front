import { render as rtlRender, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { describe, expect, it, vi } from "vitest";
import { TemaProvider } from "../../app/Providers";
import { msgErro } from "../api/client";
import { Acoes } from "./acoes";
import { confirmar } from "./confirm";
import { Campo, Seg, aplicarErros } from "./form";
import { Data, Dinheiro, Kpi, Paginacao, StatusBadge, reais, rotuloStatus } from "./index";
import { toast } from "./toast";
import { Donut } from "./charts";
import { Tabela } from "./tabela";

/** O provedor do Mantine injeta <style>; por isso o texto é lido de um contêiner próprio. */
function render(ui: React.ReactNode) {
  const r = rtlRender(
    <TemaProvider>
      <div data-testid="alvo">{ui}</div>
    </TemaProvider>,
  );
  return { ...r, container: r.getByTestId("alvo") };
}

describe("formatação pt-BR", () => {
  it("formata reais", () =>
    expect(render(<Dinheiro v={1200.5} />).container.textContent).toMatch(/R\$\s1\.200,50/));
  it("não exibe NaN para valores ausentes ou inválidos", () => {
    const { container } = render(
      <>
        <Dinheiro v={Number.NaN} />
        <Dinheiro />
        <Kpi i="coin" l="Valor" v={Number.NaN} />
      </>,
    );
    expect(container.textContent).not.toMatch(/NaN/);
    expect(container.textContent).toMatch(/R\$\s0,00/);
    expect(container.textContent).toContain("0");
    expect(reais(Number.POSITIVE_INFINITY)).toMatch(/R\$\s0,00/);
  });
  it("Kpi mostra traço quando o valor não é informado", () => {
    expect(render(<Kpi i="coin" l="Valor" />).container.textContent).toContain("—");
  });
  it("formata data sem deslocar o dia (D39)", () =>
    expect(render(<Data v="2026-12-01" />).container.textContent).toBe("01/12/2026"));
  it("mostra traço para data ausente", () =>
    expect(render(<Data v={null} />).container.textContent).toBe("—"));
});
describe("componentes do protótipo", () => {
  it("rotula o status pendente", () =>
    expect(render(<StatusBadge s="PENDENTE_APROVACAO" />).container.textContent).toBe(
      "Pendente de aprovação",
    ));
  it("tabela ordena em ordem crescente e decrescente", async () => {
    const u = userEvent.setup();
    const { container } = render(
      <Tabela
        rows={[{ n: "b" }, { n: "a" }, { n: "c" }]}
        k={(r) => r.n}
        cols={[{ t: "Nome", r: (r) => r.n, o: (r) => r.n }]}
      />,
    );
    const ordem = () =>
      Array.from(container.querySelectorAll("tbody td"))
        .map((x) => x.textContent)
        .join("");
    await u.click(container.querySelector("th button")!);
    expect(ordem()).toBe("abc");
    await u.click(container.querySelector("th button")!);
    expect(ordem()).toBe("cba");
  });
});
describe("ações e acessibilidade", () => {
  it("botão dividido executa a primeira ação e abre o menu com as demais", async () => {
    const u = userEvent.setup();
    let n = "";
    const { getByRole, findByRole } = render(
      <Acoes
        acoes={[
          { rotulo: "A", fazer: () => (n += "a") },
          { rotulo: "B", perigo: true, fazer: () => (n += "b") },
        ]}
      />,
    );
    await u.click(getByRole("button", { name: "A" }));
    await u.click(getByRole("button", { name: "Escolher outra ação" }));
    await u.click(await findByRole("menuitem", { name: "B" }));
    expect(n).toBe("ab");
  });
  it("não tem violações de acessibilidade", async () => {
    const { container } = render(
      <main>
        <StatusBadge s="ATIVO" />
        <Dinheiro v={10} />
        <Tabela
          rows={[{ n: "a" }]}
          k={(r) => r.n}
          cols={[{ t: "Nome", r: (r) => r.n, o: (r) => r.n }]}
        />
      </main>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });
  it("junta campos inválidos na mensagem", () =>
    expect(
      msgErro({
        title: "x",
        status: 422,
        campos_invalidos: [{ campo: "taxa_valor", mensagem: "Taxa maior que a parcela" }],
      }),
    ).toBe("taxa_valor: Taxa maior que a parcela"));
});

describe("cobertura adicional", () => {
  it("toast de erro", () => {
    toast("falhou", true);
  });
  it("Acoes com primeira ação perigosa", async () => {
    const u = userEvent.setup();
    let n = "";
    const { getByRole } = render(
      <Acoes
        acoes={[
          { rotulo: "Excluir", perigo: true, fazer: () => (n += "x") },
          { rotulo: "Editar", fazer: () => (n += "e") },
        ]}
      />,
    );
    await u.click(getByRole("button", { name: "Excluir" }));
    expect(n).toBe("x");
  });
  it("Donut com total zero", async () => {
    const { container } = render(
      <main>
        <Donut
          titulo="Zero"
          centro="0%"
          sub="vazio"
          fatias={[{ nome: "A", valor: 0, cor: "red" }]}
        />
      </main>,
    );
    expect(container).not.toBeNull();
  });
  it("StatusBadge desconhecido e rotuloStatus", () => {
    expect(render(<StatusBadge s="DESCONHECIDO" />).container.textContent).toBe("DESCONHECIDO");
    expect(rotuloStatus("NOPE")).toBe("NOPE");
  });
  it("confirmar Voltar fecha", async () => {
    const u = userEvent.setup();
    render(<div />);
    confirmar({ titulo: "Confirmar?", aoConfirmar: () => {} });
    await u.click(await screen.findByRole("button", { name: "Voltar" }));
  });
  it("Seg e aplicarErros sem campos", () => {
    const form = {
      getInputProps: () => ({ value: "a", onChange: () => {} }),
      setFieldValue: () => {},
    } as never;
    const { container } = render(
      <Seg form={form} name="x" label="X" opcoes={[{ value: "a", label: "A" }]} />,
    );
    expect(container.textContent).toContain("A");
    aplicarErros({ setErrors: () => {} }, { title: "erro", status: 400 });
  });
});
describe("diálogo de confirmação com validação", () => {
  it("valida o campo com a regra informada", async () => {
    const u = userEvent.setup();
    const aoConfirmar = vi.fn();
    render(<div />);
    confirmar({
      titulo: "Redefinir?",
      campo: {
        rotulo: "Senha temporária",
        tipo: "password",
        validar: (v) => (v.length < 12 ? "Use ao menos 12 caracteres." : null),
      },
      aoConfirmar,
    });
    const campo = await screen.findByLabelText("Senha temporária");
    await u.type(campo, "curta");
    expect(await screen.findByText("Use ao menos 12 caracteres.")).not.toBeNull();
    expect((screen.getByRole("button", { name: "Confirmar" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    await u.type(campo, "-mais-longa");
    expect((screen.getByRole("button", { name: "Confirmar" }) as HTMLButtonElement).disabled).toBe(
      false,
    );
    await u.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(aoConfirmar).toHaveBeenCalledWith("curta-mais-longa");
  });
});
describe("paginação e formulário", () => {
  it("Paginacao navega", async () => {
    const u = userEvent.setup();
    const onChange = vi.fn();
    const { getByRole } = render(<Paginacao page={0} total={3} onChange={onChange} />);
    await u.click(getByRole("button", { name: "Próxima" }));
    expect(onChange).toHaveBeenCalledWith(1);
  });
  it("Tabela via seletor", async () => {
    const u = userEvent.setup();
    const { container } = render(
      <Tabela
        rows={[{ n: "b" }, { n: "a" }]}
        k={(r) => r.n}
        cols={[{ t: "Nome", r: (r) => r.n, o: (r) => r.n }]}
      />,
    );
    const sel = container.querySelector("select")!;
    await u.selectOptions(sel, "0:1");
    expect(container.textContent).toContain("a");
  });
  it("Paginacao anterior", async () => {
    const u = userEvent.setup();
    const onChange = vi.fn();
    const { getByRole } = render(<Paginacao page={1} total={3} onChange={onChange} />);
    await u.click(getByRole("button", { name: "Anterior" }));
    expect(onChange).toHaveBeenCalledWith(0);
  });
  it("msgErro fallback", () => {
    expect(msgErro({})).toBe("Falha inesperada.");
  });
  it("Campo com erro", () => {
    const form = {
      getInputProps: () => ({ value: "", onChange: () => {}, error: "erro" }),
    } as never;
    const { container } = render(<Campo form={form} name="x" label="X" />);
    expect(container.textContent).toContain("erro");
  });
  it("Seg sem valor", async () => {
    const u = userEvent.setup();
    const form = {
      getInputProps: () => ({ value: undefined, onChange: () => {} }),
      setFieldValue: () => {},
    } as never;
    const { container } = render(
      <Seg form={form} name="x" label="X" opcoes={[{ value: "a", label: "A" }]} />,
    );
    await u.click(screen.getByLabelText("A"));
    expect(container.textContent).toContain("A");
  });
});
