import { Button, PasswordInput, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { api, msgErro } from "../../shared/api/client";
import { Icone } from "../../shared/ui/icons";
import { validarCampo } from "../../shared/ui/validacao";
import { useSession } from "./session";

export function LoginPage() {
  const { setUser } = useSession();
  const [erro, setErro] = useState(""),
    [busy, setBusy] = useState(false);
  const form = useForm({
    initialValues: { email: "", senha: "" },
    validate: {
      email: (v) => validarCampo(v, { obrigatorio: true, formato: "email", max: 160 }, "E-mail"),
      senha: (v) => validarCampo(v, { obrigatorio: true, max: 72 }, "Senha"),
    },
  });
  async function entrar(v: { email: string; senha: string }) {
    setBusy(true);
    setErro("");
    const r = await api.POST("/auth/login", { body: v });
    setBusy(false);
    if (r.error) setErro(msgErro(r.error));
    else setUser(r.data!);
  }
  return (
    <form className="card login" noValidate onSubmit={form.onSubmit(entrar)}>
      <p className="logo">Cooperativa</p>
      <h2 style={{ marginBottom: 14 }}>Entrar na cooperativa</h2>
      {erro && (
        <div className="msg" role="alert" style={{ marginBottom: 10 }}>
          <Icone n="alert" />
          <span>{erro}</span>
        </div>
      )}
      <TextInput
        mb="sm"
        label="E-mail"
        type="email"
        autoComplete="username"
        {...form.getInputProps("email")}
      />
      <PasswordInput
        mb="md"
        label="Senha"
        autoComplete="current-password"
        {...form.getInputProps("senha")}
      />
      <Button variant="default" className="bt pri" type="submit" disabled={busy}>
        Entrar
      </Button>
    </form>
  );
}
