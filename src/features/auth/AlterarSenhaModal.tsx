import { Button, Modal } from "@mantine/core";
import { useForm } from "@mantine/form";
import { api } from "../../shared/api/client";
import { Campo, aplicarErros } from "../../shared/ui/form";
import { toast } from "../../shared/ui/toast";
import { validarSenha } from "../../shared/ui/validacao";

const VAZIO = { senha_atual: "", nova_senha: "", repetir_senha: "" };

/** UC05: o próprio usuário altera a senha informando a atual. */
export function AlterarSenhaModal({ opened, onClose }: { opened: boolean; onClose: () => void }) {
  const form = useForm({
    initialValues: VAZIO,
    validate: {
      senha_atual: (v) => (v ? null : "Informe a senha atual."),
      nova_senha: validarSenha,
      repetir_senha: (v, values) => (v === values.nova_senha ? null : "As senhas não coincidem."),
    },
  });
  function fechar() {
    form.reset();
    onClose();
  }
  async function salvar(v: typeof VAZIO) {
    const r = await api.POST("/auth/alterar-senha", {
      body: { senha_atual: v.senha_atual, nova_senha: v.nova_senha },
    });
    if (r.error) return aplicarErros(form, r.error);
    toast("Senha alterada.");
    fechar();
  }
  return (
    <Modal
      opened={opened}
      onClose={fechar}
      title="Mudar senha"
      centered
      size={420}
      transitionProps={{ duration: 0 }}
      classNames={{ content: "dlg", title: "dlg-t" }}
      closeButtonProps={{ "aria-label": "Fechar" }}
    >
      <form onSubmit={form.onSubmit(salvar)} noValidate>
        <Campo form={form} name="senha_atual" label="Senha atual" type="password" />
        <Campo
          form={form}
          name="nova_senha"
          label="Nova senha (mínimo de 12 caracteres)"
          type="password"
        />
        <Campo form={form} name="repetir_senha" label="Repita a nova senha" type="password" />
        <div className="acts" style={{ justifyContent: "flex-end" }}>
          <Button variant="default" className="bt" type="button" onClick={fechar}>
            Cancelar
          </Button>
          <Button variant="default" className="bt pri" type="submit">
            Mudar senha
          </Button>
        </div>
      </form>
    </Modal>
  );
}
