import { useQuery } from "@tanstack/react-query";
import { useSession } from "../../features/auth/session";
import { api, ok } from "./client";

const rotulo = (v: { id: number; nome: string }, pre = "") => ({
  value: String(v.id),
  label: pre + v.nome,
});

type Pagina<T> = { content: T[]; total_pages: number };

/**
 * Junta todas as páginas de um recurso (a API limita `size` a 100). Os seletores precisam
 * oferecer todos os registros, não só os primeiros 100.
 */
async function listarTudo<T extends { id: number; nome: string }>(
  pagina: (page: number) => Promise<Pagina<T>>,
  prefixo: (v: T) => string = () => "",
) {
  const primeira = await pagina(0);
  const restantes = await Promise.all(
    Array.from({ length: Math.max(0, primeira.total_pages - 1) }, (_, i) => pagina(i + 1)),
  );
  return [primeira, ...restantes].flatMap((p) => p.content.map((v) => rotulo(v, prefixo(v))));
}

/** Cooperados para seleção (somente ADM e FIN podem listar). */
export const useCooperados = (enabled: boolean) =>
  useQuery({
    queryKey: ["opt-coop"],
    enabled,
    queryFn: () =>
      listarTudo(
        async (page) =>
          ok(await api.GET("/cooperados", { params: { query: { page, size: 100 } } })),
        (c) => `${c.matricula} · `,
      ),
  });
export const useClientes = (enabled = true) =>
  useQuery({
    queryKey: ["opt-cli"],
    enabled,
    queryFn: () =>
      listarTudo(async (page) =>
        ok(await api.GET("/clientes", { params: { query: { page, size: 100 } } })),
      ),
  });

/** Nomes de cliente e cooperado a partir do id, com o que cada papel pode consultar (RN10). */
export function useNomes() {
  const { user } = useSession();
  const papel = user!.papel;
  const cli = useClientes(papel !== "CLIENTE"),
    coop = useCooperados(papel === "ADMINISTRADOR" || papel === "FINANCEIRO");
  const achar = (d: { value: string; label: string }[] | undefined, id: number) =>
    d?.find((o) => o.value === String(id))?.label;
  return {
    cliente: (id: number) =>
      achar(cli.data, id) ??
      (papel === "CLIENTE" && id === user!.vinculo_id ? user!.nome : `#${id}`),
    cooperado: (id: number) =>
      achar(coop.data, id)?.replace(/^.*? · /, "") ??
      (papel === "MOTORISTA" && id === user!.vinculo_id ? user!.nome : `#${id}`),
  };
}
