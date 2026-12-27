/**
 * Expressões regulares e regras de formato dos formulários, alinhadas ao contrato OpenAPI
 * (cpf/documento somente dígitos, e-mail, datas AAAA-MM-DD) e aos formatos brasileiros de telefone.
 */
export const REGEX = {
  cpf: /^\d{11}$/,
  cnpj: /^\d{14}$/,
  documento: /^(?:\d{11}|\d{14})$/,
  telefone: /^(?:\+55\s?)?\(?[1-9]{2}\)?\s?(?:9\d{4}-?\d{4}|[2-9]\d{3}-?\d{4})$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  data: /^\d{4}-\d{2}-\d{2}$/,
} as const;

export type Formato = keyof typeof REGEX;

const MENSAGENS_FORMATO: Record<Formato, string> = {
  cpf: "Informe um CPF com 11 dígitos, somente números.",
  cnpj: "Informe um CNPJ com 14 dígitos, somente números.",
  documento: "Informe um CPF (11 dígitos) ou CNPJ (14 dígitos), somente números.",
  telefone: "Informe um telefone válido com DDD.",
  email: "Informe um e-mail válido.",
  data: "Informe uma data válida no formato AAAA-MM-DD.",
};

export type RegraCampo = {
  obrigatorio?: boolean;
  formato?: Formato;
  min?: number;
  max?: number;
  senha?: boolean;
};

export const SENHA_MIN = 12;
export const SENHA_MAX = 72;

/** Valida senha de criação/troca: mínimo de 12 e máximo de 72 caracteres (contrato/PolíticaSenha). */
export function validarSenha(valor: unknown): string | null {
  const s = String(valor ?? "");
  if (s.length < SENHA_MIN) return `Use ao menos ${SENHA_MIN} caracteres.`;
  if (s.length > SENHA_MAX) return `Use no máximo ${SENHA_MAX} caracteres.`;
  return null;
}

function validarFormato(formato: Formato, valor: string) {
  return REGEX[formato].test(valor) ? null : MENSAGENS_FORMATO[formato];
}

function validarTamanho(valor: string, regra: RegraCampo, rotulo: string) {
  if (regra.min !== undefined && valor.length < regra.min)
    return `${rotulo} deve ter ao menos ${regra.min} caracteres.`;
  if (regra.max !== undefined && valor.length > regra.max)
    return `${rotulo} deve ter no máximo ${regra.max} caracteres.`;
  return null;
}

/** Aplica formato, obrigatoriedade e limites de tamanho a um campo; vazio só é validado se obrigatório. */
export function validarCampo(
  valor: unknown,
  regra: RegraCampo = {},
  rotulo = "Campo",
): string | null {
  const v = String(valor ?? "").trim();
  if (!v) return regra.obrigatorio ? `Informe ${rotulo.toLowerCase()}.` : null;
  if (regra.formato) {
    const erro = validarFormato(regra.formato, v);
    if (erro) return erro;
  }
  if (regra.senha) return validarSenha(valor);
  return validarTamanho(v, regra, rotulo);
}
