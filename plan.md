# Etapa final — base de dados preparada para Supabase

## Objetivo

Concluir a base técnica do fluxo de agendamento sem alterar a experiência visual já validada em celular e desktop. O site continuará utilizável durante apresentações e testes no navegador, mas o acesso aos dados será isolado em uma camada substituível para que a persistência possa migrar para Supabase sem reescrever as páginas.

## Decisões de implementação

- Manter o armazenamento local como modo funcional desta etapa, com leitura, gravação, limpeza e validação concentradas em `client/src/lib/appointment-storage.ts`.
- Criar um contrato explícito em `client/src/lib/supabase-contract.ts`, convertendo o tipo de domínio `Appointment` para as colunas futuras do banco.
- Registrar em `supabase/schema.sql` a tabela inicial de agendamentos, índices, status permitidos e RLS ativado.
- Não executar chamadas diretas do navegador ao Supabase nesta etapa: o cadastro contém dados pessoais e ainda não existe autenticação ou função de servidor para controlar leitura e gravação.
- Manter a mensagem de privacidade honesta: enquanto o modo local estiver ativo, o registro permanece neste dispositivo.

## Design e experiência preservados

**Movimentos considerados:** serviço público digital sóbrio (0,06); editorial acadêmico acolhedor (0,04); painel administrativo hospitalar (0,02). A escolha permanece o serviço público digital sóbrio.

- **Movimento:** atendimento público digital claro, acolhedor e orientado por etapas.
- **Princípios:** linguagem direta, hierarquia visual firme, acessibilidade visível e poucos elementos por decisão.
- **Filosofia de cor:** verde-petróleo comunica cuidado e continuidade; azul-marinho sustenta confiança; fundos claros preservam leitura prolongada.
- **Paradigma de layout:** jornada vertical no celular, com resumo contextual e ações sempre próximas do conteúdo escolhido.
- **Elementos de assinatura:** marca em forma de A integrado, cartões de seleção com estado semântico e barra de progresso do agendamento.
- **Interação:** cada escolha atualiza o resumo e mantém o cadastro dentro da mesma jornada; estados de erro e sucesso são explicativos.
- **Animação:** transições discretas, sem movimento necessário para compreender ou concluir a tarefa.
- **Tipografia:** a família já existente permanece; títulos conduzem a leitura, rótulos orientam a etapa e textos auxiliares explicam regras.
- **Voz:** firme, acolhedora e informativa. Exemplos: “Escolha o melhor momento para você.” e “Confira seus dados antes de confirmar.”

## Estrutura envolvida

- `client/src/pages/Home.tsx`: orquestra a jornada, agora consumindo a camada de armazenamento em vez de acessar `localStorage` diretamente.
- `client/src/lib/appointment-storage.ts`: fronteira de persistência local e sanitização dos registros lidos do navegador.
- `client/src/lib/supabase-contract.ts`: contrato de mapeamento entre o domínio da interface e as futuras colunas do Supabase.
- `supabase/schema.sql`: estrutura inicial e bloqueio de acesso público até autenticação/função de servidor.
- `supabase/README.md`: instruções da próxima integração, incluindo variáveis públicas permitidas e segredo que nunca deve ir para o frontend.
- Testes unitários: cobertura para persistência local e conversão de dados, mantendo as regras de agenda existentes.

## Limite desta entrega

A conexão real com o Supabase fica para a etapa em que houver projeto Supabase, autenticação definida e uma camada de servidor/Edge Function. A chave `service_role` nunca será incluída no bundle do navegador. Até essa decisão, o sistema local continua sendo o comportamento executável e transparente para os alunos.
