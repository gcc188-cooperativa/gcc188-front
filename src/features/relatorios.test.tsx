import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import dayjs from "dayjs";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../mocks/server";
import { ADM, renderApp } from "../test/utils";
import { RelatoriosPage } from "./relatorios/RelatoriosPage";

describe("relatórios", () => {
  it("inadimplência envia o período e mostra agrupamentos por cliente e cooperado", async () => {
    const periodos: string[] = [];
    server.use(
      http.get("*/api/v1/relatorios/inadimplencia", ({ request }) => {
        const q = new URL(request.url).searchParams;
        periodos.push(`${q.get("data_inicio")}:${q.get("data_fim")}`);
        return HttpResponse.json({
          referencia: "2026-12-26",
          quantidade_total: 2,
          valor_total: 4000,
          por_cliente: [
            {
              cliente: { id: 1, nome: "Transportes Alfa Ltda", documento: "12345678000195" },
              quantidade: 2,
              valor_total: 4000,
            },
          ],
          por_cooperado: [
            {
              cooperado: { id: 1, nome: "João Pereira", matricula: "C-0001" },
              quantidade: 2,
              valor_total: 4000,
            },
          ],
        });
      }),
    );
    renderApp(<RelatoriosPage />, { como: ADM });
    const u = userEvent.setup();
    await u.click(await screen.findByRole("tab", { name: "Inadimplência" }));
    expect(await screen.findByRole("cell", { name: "Transportes Alfa Ltda" })).not.toBeNull();
    expect(screen.getByRole("cell", { name: "João Pereira" })).not.toBeNull();
    expect(periodos[0]).toBe(
      `${dayjs().startOf("month").format("YYYY-MM-DD")}:${dayjs().endOf("month").format("YYYY-MM-DD")}`,
    );
    await u.selectOptions(screen.getByLabelText("Período"), "ano");
    await waitFor(() => expect(periodos.length).toBeGreaterThanOrEqual(2));
    expect(periodos.at(-1)).toBe(
      `${dayjs().startOf("year").format("YYYY-MM-DD")}:${dayjs().endOf("year").format("YYYY-MM-DD")}`,
    );
  });
});
