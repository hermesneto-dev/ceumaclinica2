# Integração futura com Supabase

O site já possui o contrato de domínio em `client/src/lib/supabase-contract.ts` e o schema inicial em `schema.sql`. Nesta etapa o modo executável continua sendo local, pois o formulário reúne dados pessoais e o frontend estático não tem autenticação nem servidor para controlar acesso.

## Ordem recomendada

1. Criar o projeto Supabase e executar `schema.sql` em um ambiente separado do ambiente de produção.
2. Definir como o paciente será identificado: autenticação própria, link de acesso de uso único ou fluxo mediado pela equipe. Não usar CPF/telefone isolados como autorização de leitura.
3. Criar uma Edge Function ou API de servidor para validar os campos, consultar disponibilidade, impedir conflito de horário e gravar o agendamento.
4. Criar políticas RLS para o modelo de identidade escolhido. Por padrão, manter leitura e gravação fechadas para `anon` e `authenticated` até as políticas serem revisadas.
5. Configurar no frontend apenas valores públicos, como `VITE_SUPABASE_URL` e a chave pública anon, se a arquitetura aprovada realmente precisar deles. A `service_role` deve existir somente no ambiente protegido da função/API.
6. Implementar o repositório remoto atrás da mesma fronteira de persistência usada pelo `Home.tsx` e adicionar testes de concorrência, cancelamento e indisponibilidade do serviço.

## Regras de segurança

- Não registrar CPF, telefone ou endereço em logs do navegador, analytics ou mensagens de erro.
- Não permitir que uma consulta pública por CPF/telefone revele agendamentos.
- Não considerar a confirmação visual local como confirmação no sistema da clínica antes da resposta do servidor.
- Validar disponibilidade no servidor no momento da gravação; a agenda exibida no celular é apenas uma fotografia.
- Usar HTTPS, RLS, variáveis protegidas e rotação de credenciais.
