import { describe, expect, it } from "vitest";
import { REGEX, validarCampo, validarSenha } from "./validacao";

describe("expressões regulares dos campos", () => {
  it("aceita CPF com 11 dígitos e rejeita formatado ou incompleto", () => {
    expect(REGEX.cpf.test("12345678909")).toBe(true);
    expect(REGEX.cpf.test("123.456.789-09")).toBe(false);
    expect(REGEX.cpf.test("1234567890")).toBe(false);
    expect(REGEX.cpf.test("1234567890a")).toBe(false);
  });
  it("aceita CNPJ com 14 dígitos e rejeita incompleto", () => {
    expect(REGEX.cnpj.test("12345678000195")).toBe(true);
    expect(REGEX.cnpj.test("12.345.678/0001-95")).toBe(false);
    expect(REGEX.cnpj.test("1234567800019")).toBe(false);
  });
  it("aceita CPF ou CNPJ no campo documento", () => {
    expect(REGEX.documento.test("12345678909")).toBe(true);
    expect(REGEX.documento.test("12345678000195")).toBe(true);
    expect(REGEX.documento.test("1234567890")).toBe(false);
    expect(REGEX.documento.test("123456780001950")).toBe(false);
  });
  it("aceita telefone com DDD nos formatos fixo e celular", () => {
    expect(REGEX.telefone.test("3532220000")).toBe(true);
    expect(REGEX.telefone.test("35999990000")).toBe(true);
    expect(REGEX.telefone.test("(35) 3821-0000")).toBe(true);
    expect(REGEX.telefone.test("(35) 99999-0000")).toBe(true);
    expect(REGEX.telefone.test("+55 (35) 99999-0000")).toBe(true);
    expect(REGEX.telefone.test("123")).toBe(false);
    expect(REGEX.telefone.test("(05) 99999-0000")).toBe(false);
    expect(REGEX.telefone.test("telefone")).toBe(false);
  });
  it("valida e-mail e data ISO", () => {
    expect(REGEX.email.test("maria@cooperativa.example")).toBe(true);
    expect(REGEX.email.test("maria@cooperativa")).toBe(false);
    expect(REGEX.email.test("maria cooperativa@example.com")).toBe(false);
    expect(REGEX.data.test("2026-12-31")).toBe(true);
    expect(REGEX.data.test("31/12/2026")).toBe(false);
  });
});

describe("validarCampo", () => {
  it("aplica obrigatoriedade, formato e limites", () => {
    expect(validarCampo("")).toBeNull();
    expect(validarCampo("", { obrigatorio: true }, "CPF")).toBe("Informe cpf.");
    expect(validarCampo("123", { formato: "cpf" }, "CPF")).toBe(
      "Informe um CPF com 11 dígitos, somente números.",
    );
    expect(validarCampo("123", { formato: "cnpj" })).toBe(
      "Informe um CNPJ com 14 dígitos, somente números.",
    );
    expect(validarCampo("123", { formato: "documento" })).toBe(
      "Informe um CPF (11 dígitos) ou CNPJ (14 dígitos), somente números.",
    );
    expect(validarCampo("123", { formato: "telefone" })).toBe(
      "Informe um telefone válido com DDD.",
    );
    expect(validarCampo("invalido", { formato: "email" })).toBe("Informe um e-mail válido.");
    expect(validarCampo("2026/01/01", { formato: "data" })).toBe(
      "Informe uma data válida no formato AAAA-MM-DD.",
    );
    expect(validarCampo("a", { min: 2 }, "Nome")).toBe("Nome deve ter ao menos 2 caracteres.");
    expect(validarCampo("abc", { max: 2 }, "Nome")).toBe("Nome deve ter no máximo 2 caracteres.");
    expect(validarCampo("  maria@coop.example  ", { formato: "email" }, "E-mail")).toBeNull();
    expect(validarCampo("12345678909", { formato: "cpf", min: 11, max: 11 })).toBeNull();
  });
  it("valida senha com mínimo e máximo do contrato", () => {
    expect(validarCampo("", { senha: true })).toBeNull();
    expect(validarCampo("curta", { senha: true })).toBe("Use ao menos 12 caracteres.");
    expect(validarCampo("a".repeat(73), { senha: true })).toBe("Use no máximo 72 caracteres.");
    expect(validarCampo("uma-senha-longa-1", { senha: true })).toBeNull();
  });
  it("validarSenha cobre limites e valor ausente", () => {
    expect(validarSenha(undefined)).toBe("Use ao menos 12 caracteres.");
    expect(validarSenha("a".repeat(11))).toBe("Use ao menos 12 caracteres.");
    expect(validarSenha("a".repeat(12))).toBeNull();
    expect(validarSenha("a".repeat(72))).toBeNull();
    expect(validarSenha("a".repeat(73))).toBe("Use no máximo 72 caracteres.");
  });
});
