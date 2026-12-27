import { Button, NativeSelect, TextInput } from "@mantine/core";
import { useForm, type UseFormReturnType } from "@mantine/form";
import { useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { msgErro } from "../api/client";
import { Acoes, type Acao } from "./acoes";
import { confirmar } from "./confirm";
import { Campo, aplicarErros, type Op, type Resultado, type Valores } from "./form";
import { Icone } from "./icons";
import { Cartao, PageHeader, Paginacao, StatusBadge } from "./index";
import { Tabela, type Col } from "./tabela";
import { toast } from "./toast";
import { validarCampo, type RegraCampo } from "./validacao";

export type Row = { id: number; ativo: boolean; [k: string]: unknown };
export type CampoCfg = {
  name: string;
  label: string;
  type?: string;
  criacao?: boolean;
  opcoes?: Op[];
  hint?: string;
  regra?: RegraCampo;
};
export type CadastroCfg = {
  chave: string;
  base: string;
  singular: string;
  titulo: string;
  sub: string;
  subNovo: string;
  busca?: string;
  opcoesPapel?: Op[];
  podeEscrever: boolean;
  colunas: Col<Row>[];
  secoes: { titulo: string; campos: CampoCfg[] }[];
  listar: (f: {
    page: number;
    busca: string;
    ativo?: boolean;
    papel?: string;
  }) => Promise<{ content: Row[]; total_pages: number }>;
  obter: (id: number) => Promise<Row>;
  criar: (v: Valores) => Promise<Resultado>;
  atualizar: (r: Row, v: Valores) => Promise<Resultado>;
  situacao: (id: number, ativo: boolean) => Promise<Resultado>;
  extra?: (r: Row) => Acao[];
};
const get = (o: unknown, p: string) =>
  p.split(".").reduce<unknown>((a, k) => (a as Valores | undefined)?.[k], o);
function set(o: Valores, p: string, v: unknown) {
  const ks = p.split(".");
  let c = o;
  ks.slice(0, -1).forEach((k) => {
    c = (c[k] ??= {}) as Valores;
  });
  c[ks[ks.length - 1]] = v;
}
const limpar = (v: Valores): Valores =>
  Object.fromEntries(
    Object.entries(v)
      .filter(([, x]) => x !== "")
      .map(([k, x]) => [k, x && typeof x === "object" ? limpar(x as Valores) : x]),
  );

function alternarSituacao(cfg: CadastroCfg, qc: QueryClient, r: Row) {
  return confirmar({
    titulo: r.ativo ? "Inativar cadastro?" : "Reativar cadastro?",
    perigo: r.ativo,
    aoConfirmar: async () => {
      const x = await cfg.situacao(r.id, !r.ativo);
      if (x.error) toast(msgErro(x.error), true);
      else qc.invalidateQueries({ queryKey: [cfg.chave] });
    },
  });
}

function OpcoesPapel({ opcoes }: { opcoes: Op[] }) {
  return (
    <>
      {opcoes.map((o) =>
        typeof o === "string" ? null : (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ),
      )}
    </>
  );
}

function FiltrosLista({
  cfg,
  busca,
  setBusca,
  sit,
  setSit,
  papel,
  setPapel,
  voltar,
}: {
  cfg: CadastroCfg;
  busca: string;
  setBusca: (v: string) => void;
  sit: string;
  setSit: (v: string) => void;
  papel: string;
  setPapel: (v: string) => void;
  voltar: () => void;
}) {
  const alterar = (set: (v: string) => void, v: string) => {
    set(v);
    voltar();
  };
  return (
    <div className="fl">
      {cfg.busca && (
        <TextInput
          placeholder={cfg.busca}
          aria-label={cfg.busca}
          value={busca}
          onChange={(e) => alterar(setBusca, e.target.value)}
        />
      )}
      {cfg.opcoesPapel && (
        <NativeSelect
          aria-label="Papel"
          value={papel}
          onChange={(e) => alterar(setPapel, e.target.value)}
        >
          <option value="">Papel: todos</option>
          <OpcoesPapel opcoes={cfg.opcoesPapel} />
        </NativeSelect>
      )}
      <NativeSelect
        aria-label="Situação"
        value={sit}
        onChange={(e) => alterar(setSit, e.target.value)}
      >
        <option value="">Situação: todas</option>
        <option value="true">Ativo</option>
        <option value="false">Inativo</option>
      </NativeSelect>
    </div>
  );
}

/** Listagem do protótipo: filtros, tabela ordenável e ações em botão dividido. */
export function CadastroLista({ cfg }: { cfg: CadastroCfg }) {
  const [page, setPage] = useState(0),
    [busca, setBusca] = useState(""),
    [sit, setSit] = useState(""),
    [papel, setPapel] = useState("");
  const qc = useQueryClient(),
    nav = useNavigate();
  const ativo = sit ? sit === "true" : undefined;
  const { data } = useQuery({
    queryKey: [cfg.chave, page, busca, sit, papel],
    queryFn: () => cfg.listar({ page, busca, ativo, papel: papel || undefined }),
  });
  const acoes = (r: Row): Acao[] => [
    { rotulo: "Editar", fazer: () => nav(`${cfg.base}/${r.id}/editar`) },
    ...(cfg.extra?.(r) ?? []),
    r.ativo
      ? { rotulo: "Inativar", perigo: true, fazer: () => alternarSituacao(cfg, qc, r) }
      : { rotulo: "Reativar", fazer: () => alternarSituacao(cfg, qc, r) },
  ];
  const cols = cfg.podeEscrever
    ? [...cfg.colunas, { t: "Ações", r: (r: Row) => <Acoes acoes={acoes(r)} /> }]
    : cfg.colunas;
  return (
    <>
      <PageHeader
        title={cfg.titulo}
        sub={cfg.sub}
        actions={
          cfg.podeEscrever && (
            <Button component={Link} variant="default" className="bt pri" to={`${cfg.base}/novo`}>
              <Icone n="plus" />
              Novo {cfg.singular}
            </Button>
          )
        }
      />
      <FiltrosLista
        cfg={cfg}
        busca={busca}
        setBusca={setBusca}
        sit={sit}
        setSit={setSit}
        papel={papel}
        setPapel={setPapel}
        voltar={() => setPage(0)}
      />
      <Tabela cols={cols} rows={data?.content ?? []} k={(r) => r.id} />
      {data?.content.length === 0 && <p className="sub">Nada cadastrado ainda.</p>}
      <Paginacao page={page} total={data?.total_pages ?? 0} onChange={setPage} />
    </>
  );
}
export const SituacaoBadge = ({ r }: { r: Row }) => (
  <StatusBadge s={r.ativo ? "ATIVO" : "INATIVO"} />
);

type Secao = CadastroCfg["secoes"][number];

function validarSecoes(secoes: Secao[], valores: Valores) {
  const erros: Record<string, string> = {};
  secoes.forEach((s) =>
    s.campos.forEach((c) => {
      const erro = validarCampo(get(valores, c.name), c.regra, c.label);
      if (erro) erros[c.name] = erro;
    }),
  );
  return erros;
}

function SecoesForm({ secoes, form }: { secoes: Secao[]; form: UseFormReturnType<Valores> }) {
  return (
    <>
      {secoes.map((s) => (
        <Cartao key={s.titulo} t={s.titulo}>
          <div className="two">
            {s.campos.map((c) => (
              <Campo
                key={c.name}
                form={form}
                name={c.name}
                label={c.label}
                type={c.type}
                opcoes={c.opcoes}
                vazio={c.opcoes ? "Selecione" : undefined}
                hint={c.hint}
              />
            ))}
          </div>
        </Cartao>
      ))}
    </>
  );
}

/** Formulário em página (criar e editar), em cartões por seção, como no protótipo. */
export function CadastroForm({ cfg }: { cfg: CadastroCfg }) {
  const id = Number(useParams().id) || null,
    nav = useNavigate(),
    qc = useQueryClient();
  const secoes = useMemo(
    () =>
      cfg.secoes
        .map((s) => ({ ...s, campos: s.campos.filter((c) => !id || !c.criacao) }))
        .filter((s) => s.campos.length),
    [cfg.secoes, id],
  );
  const iniciais = useMemo(() => {
    const v: Valores = {};
    secoes.forEach((s) => s.campos.forEach((c) => set(v, c.name, "")));
    return v;
  }, [secoes]);
  const validar = useMemo(() => (v: Valores) => validarSecoes(secoes, v), [secoes]);
  const form = useForm<Valores>({ initialValues: iniciais, validate: validar });
  // useForm devolve um objeto novo a cada renderização; a ref evita recriar o efeito sem
  // adicionar `form` às dependências e sobrescrever edições em andamento.
  const formRef = useRef(form);
  formRef.current = form;
  const { data: atual } = useQuery({
    queryKey: [cfg.chave, "um", id],
    enabled: !!id,
    queryFn: () => cfg.obter(id!),
  });
  useEffect(() => {
    if (!atual) return;
    const v: Valores = {};
    secoes.forEach((s) => s.campos.forEach((c) => set(v, c.name, get(atual, c.name) ?? "")));
    formRef.current.setValues(v);
  }, [atual, secoes]);
  async function salvar(v: Valores) {
    const body = limpar(v);
    const r = atual ? await cfg.atualizar(atual, body) : await cfg.criar(body);
    if (r.error) return aplicarErros(form, r.error);
    toast("Cadastro salvo.");
    qc.invalidateQueries({ queryKey: [cfg.chave] });
    nav(cfg.base);
  }
  return (
    <>
      <PageHeader
        title={`${id ? "Editar" : "Novo"} ${cfg.singular}`}
        sub={id ? undefined : cfg.subNovo}
      />
      <form noValidate onSubmit={form.onSubmit(salvar)}>
        <SecoesForm secoes={secoes} form={form} />
        <div className="acts">
          <Link className="bt" to={cfg.base}>
            Cancelar
          </Link>
          <Button variant="default" className="bt pri" type="submit">
            <Icone n="check" />
            Salvar cadastro
          </Button>
        </div>
      </form>
    </>
  );
}
