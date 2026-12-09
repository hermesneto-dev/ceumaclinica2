import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import Home from "./Home";

const routes = [
  "/",
  "/especialidades",
  "/especialidades/biomedicina",
  "/agendamento",
  "/cadastro",
  "/login",
  "/confirmacao",
  "/sucesso",
  "/agendamentos",
  "/perfil",
  "/admin",
  "/informacoes",
  "/servicos",
  "/ajuda",
  "/sobre-proposta",
  "/whatsapp",
  "/privacidade",
];
function render(path: string) {
  // A renderização estática usa uma localização fixa, sem store de navegador.
  const hook = () => [path, () => {}] as [string, (path: string) => void];
  return renderToStaticMarkup(
    <Router hook={hook}>
      <Home />
    </Router>,
  );
}

describe("páginas principais", () => {
  for (const route of routes) {
    it(`renderiza ${route} com navegação e identificação institucional`, () => {
      const html = render(route);
      expect(html).toContain("Clínica-Escola Integrada");
      expect(html).toContain("Atendimento, informações e canais de contato");
      expect(html).toContain("Atendimento, informações e canais de contato");
      expect(html).toContain("<main");
    });
  }
  it("não exibe sucesso sem confirmar um agendamento", () => {
    const html = render("/sucesso");
    expect(html).toContain("Ainda não há confirmação nesta visita");
    expect(html).not.toContain("Agendamento realizado");
  });
  it("não inventa uma confirmação na lista inicial", () => {
    const html = render("/agendamentos");
    expect(html).toContain("Nenhum atendimento confirmado ainda");
    expect(html).not.toContain("Confirmado");
  });
  it("não transforma especialidade desconhecida em clínica médica", () => {
    expect(render("/especialidades/inexistente")).toContain(
      "Página não encontrada",
    );
  });
  it("protege a seleção de especialidades com login", () => {
    const html = render("/agendamento");
    expect(html).toContain("Entre na sua conta");
    expect(html).toContain("Use o e-mail e a senha cadastrados");
  });
  it("exibe os nomes das especialidades com capitalização natural", () => {
    const html = render("/especialidades");
    expect(html).toContain("Biomedicina");
    expect(html).not.toContain("BIOMEDICINA");
    expect(html).toContain("Fonoaudiologia");
    expect(html).not.toContain("FONOAUDIOLOGIA");
  });
  it("exibe o catálogo completo agrupado por categoria", () => {
    const html = render("/servicos");
    expect(html).toContain("Consultas, exames e procedimentos");
    expect(html).toContain("Frênulo lingual");
    expect(html).toContain("TRATAMENTOS ESTÉTICOS (GRADUAÇÃO)");
  });
  it("apresenta os detalhes da confirmação do atendimento", () => {
    const html = render("/whatsapp");
    expect(html).toContain("Consulte uma visualização da confirmação");
    expect(html).not.toContain("Você receberá");
  });
  it("mostra horários disponíveis no detalhe da especialidade", () => {
    const html = render("/especialidades/biomedicina");
    expect(html).toContain("Horários disponíveis");
    expect(html).toContain("08:00");
    expect(html).toContain("16:00");
  });
  it("inclui tipo de atendimento sem solicitar dados clínicos", () => {
    const html = render("/cadastro");
    expect(html).toContain("Crie sua conta para continuar");
    expect(html).toContain("Confirmar senha");
    expect(html).toContain("Tipo de atendimento (opcional)");
    expect(html).toContain("Não informe sintomas, diagnósticos");
  });
  it("apresenta login por e-mail e senha antes do agendamento", () => {
    const html = render("/login");
    expect(html).toContain("Entre na sua conta");
    expect(html).toContain("Acesse seu perfil");
    expect(html).toContain('type="password"');
    expect(html).toContain("Criar uma conta");
  });
  it("apresenta FAQ e informações sobre o atendimento", () => {
    expect(render("/ajuda")).toContain("Dúvidas frequentes");
    expect(render("/sobre-proposta")).toContain("Sobre o atendimento");
  });
  it("apresenta o perfil do paciente com exames e histórico", () => {
    const html = render("/perfil");
    expect(html).toContain("Entre na sua conta");
    expect(html).toContain("consultar exames e agendamentos");
  });
  it("apresenta o painel administrativo geral", () => {
    const html = render("/admin");
    expect(html).toContain("Painel administrativo");
    expect(html).toContain("Usuários");
    expect(html).toContain("Agendamentos");
    expect(html).toContain("Registrar médico");
    expect(html).toContain("Registrar serviço");
  });
  it("oferece controles de acessibilidade com estados semânticos", () => {
    const html = render("/");
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-controls="accessibility-panel"');
  });
  it("não duplica o botão de agendamento no cabeçalho", () => {
    expect(render("/")).not.toContain("nav-cta");
  });
});
