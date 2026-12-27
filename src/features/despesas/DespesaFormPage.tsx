import { Button, NativeSelect } from "@mantine/core";
import { useForm, type UseFormReturnType } from "@mantine/form";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, ok, type Schemas } from "../../shared/api/client";
import { useCooperados } from "../../shared/api/opcoes";
import { CATEGORIA, Cartao, PageHeader } from "../../shared/ui";
import { Campo, Seg, aplicarErros, type Op } from "../../shared/ui/form";
import { Icone } from "../../shared/ui/icons";
import { toast } from "../../shared/ui/toast";
import { validarCampo } from "../../shared/ui/validacao";
import { useSession } from "../auth/session";

const VAZIO = {
  origem: "COOPERATIVA",
  categoria: "COMBUSTIVEL",
  descricao: "",
  valor: "",
  data_despesa: "",
  cooperado_id: "",
  contrato_id: "",
};
type V = typeof VAZIO;
const OPCOES_ORIGEM = [
  { value: "COOPERATIVA", label: "Cooperativa" },
  { value: "COOPERADO", label: "Cooperado" },
];
const OPCOES_CATEGORIA = Object.entries(CATEGORIA).map(([value, label]) => ({ value, label }));

function valoresDe(atual: Schemas["Despesa"]): V {
  return {
    ...VAZIO,
    origem: atual.origem,
    categoria: atual.categoria,
    descricao: atual.descricao,
    valor: String(atual.valor),
    data_despesa: atual.data_despesa,
    cooperado_id: atual.cooperado_id ? String(atual.cooperado_id) : "",
    contrato_id: atual.contrato_id ? String(atual.contrato_id) : "",
  };
}

function corpoDespesa(v: V, coopId: number | null) {
  const coop = v.origem === "COOPERADO";
  return {
    origem: v.origem as "COOPERADO",
    categoria: v.categoria as "OUTROS",
    descricao: v.descricao,
    valor: Number(v.valor),
    data_despesa: v.data_despesa,
    cooperado_id: coop ? coopId : null,
    contrato_id: coop && v.contrato_id ? Number(v.contrato_id) : null,
  };
}

function CamposDespesa({
  form,
  mot,
  nomeUsuario,
  coops,
  contratos,
}: {
  form: UseFormReturnType<V>;
  mot: boolean;
  nomeUsuario: string;
  coops: Op[];
  contratos: Op[];
}) {
  const coop = form.values.origem === "COOPERADO";
  return (
    <Cartao>
      {!mot && <Seg form={form} name="origem" label="Origem" opcoes={OPCOES_ORIGEM} />}
      {coop && (
        <div className="two">
          {mot ? (
            <div className="fd">
              <label htmlFor="coop">Cooperado</label>
              <NativeSelect id="coop" disabled>
                <option>{nomeUsuario}</option>
              </NativeSelect>
            </div>
          ) : (
            <Campo
              form={form}
              name="cooperado_id"
              label="Cooperado"
              opcoes={coops}
              vazio="Selecione"
            />
          )}
          <Campo
            form={form}
            name="contrato_id"
            label="Contrato (opcional)"
            opcoes={contratos}
            vazio="Nenhum"
            hint="Só contratos do cooperado."
          />
        </div>
      )}
      <div className="two">
        <Campo form={form} name="categoria" label="Categoria" opcoes={OPCOES_CATEGORIA} />
        <Campo form={form} name="data_despesa" label="Data" type="date" />
      </div>
      <Campo form={form} name="descricao" label="Descrição" />
      <Campo form={form} name="valor" label="Valor (R$)" type="number" placeholder="0,00" />
    </Cartao>
  );
}

function AcoesDespesa() {
  return (
    <div className="acts">
      <Button component={Link} variant="default" className="bt" to="/despesas">
        Cancelar
      </Button>
      <Button variant="default" className="bt pri" type="submit">
        <Icone n="check" />
        Registrar despesa
      </Button>
    </div>
  );
}

function validarDespesa(v: V, mot: boolean) {
  const erros: Record<string, string> = {};
  const descricao = validarCampo(v.descricao, { obrigatorio: true, max: 300 }, "Descrição");
  if (descricao) erros.descricao = descricao;
  const data = validarCampo(v.data_despesa, { obrigatorio: true, formato: "data" }, "Data");
  if (data) erros.data_despesa = data;
  const valor = validarCampo(v.valor, { obrigatorio: true }, "Valor");
  if (valor) erros.valor = valor;
  else if (!Number.isFinite(Number(v.valor)) || Number(v.valor) <= 0)
    erros.valor = "Informe um valor maior que zero.";
  if (v.origem === "COOPERADO" && !mot) {
    const cooperado = validarCampo(v.cooperado_id, { obrigatorio: true }, "Cooperado");
    if (cooperado) erros.cooperado_id = cooperado;
  }
  return erros;
}

export function DespesaFormPage() {
  const id = Number(useParams().id) || null,
    nav = useNavigate(),
    { user } = useSession(),
    mot = user!.papel === "MOTORISTA";
  const form = useForm<V>({
    initialValues: { ...VAZIO, origem: mot ? "COOPERADO" : "COOPERATIVA" },
    validate: (v) => validarDespesa(v, mot),
  });
  const coops = useCooperados(!mot);
  const coopId = mot ? user!.vinculo_id : Number(form.values.cooperado_id) || null;
  const { data: atual } = useQuery({
    queryKey: ["despesa", id],
    enabled: !!id,
    queryFn: async () => ok(await api.GET("/despesas/{id}", { params: { path: { id: id! } } })),
  });
  const { data: contratos } = useQuery({
    queryKey: ["opt-contratos", coopId],
    enabled: form.values.origem === "COOPERADO" && !!coopId,
    queryFn: async () =>
      ok(
        await api.GET("/contratos", { params: { query: { size: 100, cooperado_id: coopId! } } }),
      ).content.map((c) => ({ value: String(c.id), label: String(c.id).padStart(4, "0") })),
  });
  // useForm devolve um objeto novo a cada renderização; a ref evita recriar o efeito sem
  // adicionar `form` às dependências e sobrescrever edições em andamento.
  const formRef = useRef(form);
  formRef.current = form;
  useEffect(() => {
    if (atual) formRef.current.setValues(valoresDe(atual));
  }, [atual]);
  async function salvar(v: V) {
    const body = corpoDespesa(v, coopId);
    const r = id
      ? await api.PUT("/despesas/{id}", {
          params: { path: { id } },
          body: { ...body, versao: atual!.versao },
        })
      : await api.POST("/despesas", { body });
    if (r.error) return aplicarErros(form, r.error);
    toast("Despesa registrada.");
    nav("/despesas");
  }
  return (
    <>
      <PageHeader title={id ? "Editar despesa" : "Nova despesa"} />
      <form noValidate onSubmit={form.onSubmit(salvar)}>
        <CamposDespesa
          form={form}
          mot={mot}
          nomeUsuario={user!.nome}
          coops={coops.data ?? []}
          contratos={contratos ?? []}
        />
        <AcoesDespesa />
      </form>
    </>
  );
}
