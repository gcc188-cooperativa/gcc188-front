import { render, screen } from "@testing-library/react";
import { axe } from "vitest-axe";
import { describe, expect, it } from "vitest";
import { Donut } from "./charts";

describe("Donut", () => {
  it("não exibe NaN quando uma fatia tem valor inválido", () => {
    const { container } = render(
      <main>
        <Donut
          titulo="Inválido"
          centro="0%"
          sub="vazio"
          fatias={[{ nome: "A", valor: Number.NaN, cor: "red" }]}
        />
      </main>,
    );
    expect(container.textContent).not.toMatch(/NaN/);
    expect(container.textContent).toContain("0%");
  });
  it("descreve valores no rótulo, mostra percentuais e passa no axe", async () => {
    const { container } = render(
      <main>
        <Donut
          titulo="Teste"
          centro="30%"
          sub="é A"
          fatias={[
            { nome: "A", valor: 30, cor: "red" },
            { nome: "B", valor: 70, cor: "blue" },
          ]}
        />
      </main>,
    );
    expect(screen.getByRole("img", { name: "Teste: A 30, B 70" })).not.toBeNull();
    expect(screen.getByText("70%")).not.toBeNull();
    expect((await axe(container)).violations).toEqual([]);
  });
});
