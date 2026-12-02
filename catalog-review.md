# Relatório de cadastro do catálogo

## Fonte analisada

Foram analisadas as cinco imagens HEIC extraídas de `Camera.zip`:

- `IMG_20261118_100356.HEIC`
- `IMG_20261118_100359.HEIC`
- `IMG_20261118_100401.HEIC`
- `IMG_20261118_100405.HEIC`
- `IMG_20261118_100409.HEIC`

## Resultado cadastrado no frontend

| Grupo | Quantidade |
| --- | ---: |
| Especialidades | 11 |
| Consultas | 11 |
| Exames | 41 |
| Procedimentos | 63 |
| **Serviços selecionáveis** | **115** |

O catálogo está centralizado em `client/src/lib/catalog.ts`, separado por consultas, exames e procedimentos e agrupado por especialidade quando essa relação aparece na fonte. Todos os 115 serviços possuem identificador único e podem ser selecionados na página de agendamento.

## Funcionamento enquanto o banco não está integrado

Os serviços sem uma agenda específica previamente cadastrada usam uma grade frontal genérica de datas e horários. Isso mantém o fluxo utilizável para seleção, cadastro do paciente, revisão e confirmação local. A disponibilidade definitiva ainda deverá ser validada no servidor quando a etapa do Supabase for implementada.

## Pontos que devem ser conferidos na fonte original

As imagens foram lidas visualmente, mas alguns trechos têm baixa nitidez. Os textos abaixo foram preservados conforme a melhor leitura disponível e devem ser confirmados antes da publicação definitiva do catálogo:

- `CKNAC / CPK` — sigla e separador pouco nítidos.
- `HEMOGLOBINA GLICADA (HSA1C)` — confirmar a sigla final exatamente como impressa.
- `CORRENTE AUSSIE` — confirmar grafia da modalidade/procedimento.
- `FRÊNULO LINGUAL ((CIRURGIA DA LINGUAL))` — confirmar a redação entre parênteses.
- Uma linha da tabela odontológica apresenta valor parcialmente visível, mas o nome não ficou legível. Ela não foi inventada nem incluída como serviço sem nome.

Os valores/preços foram mantidos apenas quando legíveis nas imagens; nenhum preço ilegível foi completado por suposição.

## Validações realizadas

- Contagens e categorias verificadas por testes automatizados.
- Duplicidades de IDs e nomes verificadas.
- Seleção de serviço novo testada no fluxo frontal.
- Página `/servicos` verificada para exibir as três categorias.
- Página `/agendamento` verificada para exibir o catálogo completo.
- `pnpm check` aprovado; `pnpm test -- --run` aprovado com 49 testes; `pnpm build` aprovado; `git diff --check` aprovado.
- As páginas `/servicos` e `/agendamento` foram capturadas e conferidas em desktop (1280x900) e mobile (375x812), sem quebra visual observada.
- Checkpoint local criado no commit `42f4e94`; `presentation-assets/` e `.camera-import/` ficaram fora do checkpoint.
