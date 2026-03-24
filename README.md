# SolarFlow AI

Base funcional do MVP comercial para empresas de energia solar, construida com Next.js 16, TypeScript, autenticacao local com verificacao por codigo via e-mail e Prisma com PostgreSQL.

## Stack
- Next.js App Router
- TypeScript
- Tailwind CSS v4
- Autenticacao local com cookie assinado e verificacao por e-mail
- Prisma 6.16 com PostgreSQL
- Vitest para testes de dominio e servicos

## Como rodar localmente
1. Instale as dependencias:
```bash
npm install
```
2. Configure o ambiente:
```bash
copy .env.example .env
```
Para producao, use `.env.production.example` como base e preencha com segredos reais.
3. Ajuste `DATABASE_URL` no `.env` com um usuario e senha validos do PostgreSQL.
4. Se quiser IA real no resumo, configure:
```bash
AI_PROVIDER="openai"
OPENAI_API_KEY="sua-chave"
OPENAI_MODEL="gpt-4.1-mini"
OPENAI_BASE_URL="https://api.openai.com/v1"
```
5. Se for expor o webhook em staging, configure um segredo:
```bash
LEAD_WEBHOOK_SECRET="segredo-forte"
```
6. Gere o client do Prisma:
```bash
npm run prisma:generate
```
7. Aplique a migration inicial:
```bash
npm run prisma:migrate -- --name init_postgres_runtime
```
8. Popule o banco:
```bash
npm run prisma:seed
```
9. Inicie o projeto:
```bash
npm run dev
```

## Credenciais de demonstracao
- O seed local usa `SEED_ADMIN_EMAIL` e `SEED_ADMIN_PASSWORD`.
- Em desenvolvimento, os defaults continuam `admin@solarflow.ai / solar123`.
- Em producao, defina credenciais fortes proprias antes de rodar o seed.

## Variaveis de ambiente
- `DATABASE_URL`: conexao com PostgreSQL
- `AUTH_SECRET`: segredo da sessao assinada
- `AUTH_EMAIL_FROM`: remetente usado no envio do codigo
- `RESEND_API_KEY`: chave opcional para envio real do codigo por e-mail
- `NEXTAUTH_URL`: URL base usada no ambiente
- `AI_PROVIDER`: provider atual da camada de IA
- `OPENAI_API_KEY`: chave do provider real
- `OPENAI_MODEL`: modelo usado no resumo comercial
- `OPENAI_BASE_URL`: endpoint base da API do provider
- `LEAD_WEBHOOK_SECRET`: segredo opcional para proteger o webhook em staging/piloto
- `SEED_DEFAULT_USERS`: controla se o seed cria usuarios padrao
- `SEED_ADMIN_EMAIL`: e-mail do admin inicial criado pelo seed
- `SEED_ADMIN_PASSWORD`: senha do admin inicial criada pelo seed

### Exemplo de ambiente de producao
- Use o arquivo [`.env.production.example`](c:/Users/saulv/OneDrive/Área%20de%20Trabalho/MVP/solarflow-ai/.env.production.example) como template.
- Nao versiona um `.env.production` com segredos reais.
- Gere `AUTH_SECRET` e `LEAD_WEBHOOK_SECRET` com valores aleatorios longos.
- Configure `AUTH_EMAIL_FROM` com um remetente valido no seu dominio.
- Configure `RESEND_API_KEY` antes de publicar o login com verificacao por e-mail.

## Entrada real de lead
- O caminho mais rapido para staging e piloto e o webhook `POST /api/webhooks/leads`.
- Sem `LEAD_WEBHOOK_SECRET`, o webhook fica aberto para desenvolvimento local.
- Com `LEAD_WEBHOOK_SECRET`, envie o header `x-solarflow-webhook-secret`.
- O fluxo do webhook faz classificacao, persiste o lead, registra mensagem inicial, tenta gerar resumo comercial e mantem compatibilidade com as automacoes de follow-up.

Exemplo:
```bash
curl -X POST http://localhost:3000/api/webhooks/leads ^
  -H "Content-Type: application/json" ^
  -H "x-solarflow-webhook-secret: segredo-forte" ^
  -d "{\"name\":\"Larissa Prado\",\"phone\":\"11988887777\",\"email\":\"larissa@example.com\",\"city\":\"Campinas\",\"state\":\"SP\",\"propertyType\":\"RESIDENTIAL\",\"averageBill\":780,\"ownershipType\":\"OWNER\",\"areaAvailable\":90,\"interestLevel\":\"HIGH\",\"urgency\":\"THIS_MONTH\",\"channel\":\"WEB_FORM\",\"initialMessage\":\"Quero entender economia e prazo de retorno.\"}"
```

## Staging e deploy
1. Configure `DATABASE_URL`, `AUTH_SECRET`, `NEXTAUTH_URL`, `AUTH_EMAIL_FROM`, `RESEND_API_KEY`, `LEAD_WEBHOOK_SECRET` e, se aplicavel, as variaveis da OpenAI.
2. Rode `npm run prisma:generate`.
3. Rode `npm run prisma:migrate -- --name init_postgres_runtime`.
4. Rode `npm run prisma:seed` para ambiente demo ou de homologacao inicial.
5. Rode `npm run build`.
6. Suba a aplicacao com `npm run start`.

## Checklist pos-deploy
- Login com o admin configurado em `SEED_ADMIN_EMAIL` e codigo de verificacao enviado por e-mail
- Tela de settings carregando e salvando
- Dashboard mostrando metricas
- Webhook aceitando payload valido
- Lead entrando no painel `/leads`
- Detalhe do lead exibindo resumo e proxima acao
- Fila de follow-ups carregando
- Logs server-side com prefixo `solarflow:*`

## Checklist diario do piloto
1. Conferir `Leads Hoje` e `Ultimo lead recebido` no dashboard.
2. Verificar `Quentes sem responsavel` e atribuir imediatamente.
3. Revisar `Aguardando Acao` e limpar pendencias do dia.
4. Validar `Resumos Hoje` para garantir que a IA esta respondendo.
5. Verificar `Follow-ups Pendentes` e processar a fila.
6. Registrar notas internas nos leads com negociacao ativa.

## Onboarding do piloto
1. Acesse `/settings` e ajuste nome da empresa, cobertura, horario, thresholds e mensagem inicial.
2. Teste o webhook com um lead realista.
3. Confirme classificacao, resumo e mensagem inicial no detalhe do lead.
4. Atribua um responsavel para os leads quentes.
5. Revise a fila em `/followups` e processe os disparos manuais se necessario.

## Fluxo operacional recomendado para o cliente piloto
1. Entrada de lead pelo webhook.
2. Triagem inicial no dashboard.
3. Atribuicao rapida dos leads quentes sem responsavel.
4. Revisao da recomendacao da IA no detalhe do lead.
5. Atualizacao de status, notas e responsavel pela equipe comercial.
6. Monitoramento da fila de follow-up ao longo do dia.

## Como interpretar as metricas
- `Leads Hoje`: volume de entrada no dia do piloto.
- `Resumos Hoje`: confirma se a camada de IA conseguiu gerar leitura comercial.
- `Follow-ups Hoje`: quantidade de follow-ups criados no dia, automaticos ou operacionais.
- `Follow-ups Pendentes`: volume ainda exigindo acao da equipe.
- `Enviados Hoje`: total efetivamente disparado no mesmo periodo.
- `Aguardando Acao`: soma operacional dos leads que ainda pedem resposta humana.
- `Quentes sem responsavel`: gargalo mais critico do piloto.

## Observabilidade basica
- Falhas de intake, IA, settings e follow-up geram logs server-side com prefixo `solarflow:*`.
- O objetivo desta etapa e diagnostico rapido em staging sem introduzir stack pesada.
- Os logs incluem nivel, timestamp e contexto minimo do evento.
- Em producao, a aplicacao falha cedo se `AUTH_SECRET`, `NEXTAUTH_URL`, `AUTH_EMAIL_FROM`, `RESEND_API_KEY` ou `LEAD_WEBHOOK_SECRET` estiverem ausentes ou inseguros.

## Scripts uteis
- `npm run dev`
- `npm run build`
- `npm run start`
- `npm run lint`
- `npm run test`
- `npm run test:e2e`
- `npm run test:e2e:ui`
- `npm run test:e2e:headed`
- `npm run prisma:generate`
- `npm run prisma:migrate`
- `npm run prisma:seed`

## Estrutura relevante
- `docs/architecture/*`: visao de arquitetura e decisoes tecnicas
- `docs/testing/*`: plano de testes e payloads de apoio
- `prisma/schema.prisma`: modelo relacional do dominio
- `prisma/seed.ts`: seed realista e reproduzivel
- `scripts/testing/*`: utilitarios para execucao de testes manuais
- `src/shared/*`: configuracao, tipos e utilitarios compartilhados
- `src/server/repositories/*`: acesso a dados via Prisma
- `src/server/domain/operations.ts`: regras operacionais e automacoes iniciais
- `src/server/services/lead-intake-service.ts`: intake ponta a ponta do lead
- `src/server/services/ai-service.ts`: resumo comercial com fallback seguro
- `src/shared/logger.ts`: logging basico server-side

## Observacoes
- `src/lib/db/mock-data.ts` permanece apenas como base da seed e nao e usado no runtime.
- A area autenticada permanece dinamica para evitar acesso ao banco em build.
- O provider de IA pode ser trocado com impacto baixo, desde que implemente a interface de `LeadSummaryProvider`.

## E2E com Playwright
- A suite E2E cobre o fluxo critico: webhook intake, operacao do lead, follow-ups, settings e webhook invalido.
- Os testes reutilizam o webhook real `POST /api/webhooks/leads` como ponto de entrada sempre que isso faz sentido.
- A estrategia de dados e pragmatica: leads de teste usam prefixo `ZZ E2E` e sao limpos automaticamente por utilitarios isolados em `tests/e2e/support`.
- Para nao deixar efeito colateral permanente em configuracoes globais, o teste de settings captura o estado atual e restaura o valor original ao final.
- A autenticacao usa senha e um segundo fator por codigo de e-mail. Nos E2E, o ambiente de teste usa `AUTH_EMAIL_TEST_CODE=123456` para permitir automacao sem depender de um provedor externo.

### Como rodar os E2E
1. Garanta que `DATABASE_URL` esteja apontando para um PostgreSQL valido e que a seed ja tenha sido aplicada.
2. Instale as dependencias:
```bash
npm install
```
3. Instale o browser do Playwright:
```bash
npx playwright install chromium
```
4. Rode a suite:
```bash
npm run test:e2e
```

### Scripts E2E
- `npm run test:e2e`: executa a suite em modo headless
- `npm run test:e2e:ui`: abre a UI do Playwright
- `npm run test:e2e:headed`: executa com browser visivel

### Estrutura E2E
- `playwright.config.ts`: configuracao da suite, `baseURL` e `webServer`
- `tests/e2e/global-setup.ts`: login reutilizavel e limpeza inicial
- `tests/e2e/fixtures/lead-payloads.ts`: payloads e builders compartilhados
- `tests/e2e/support/db.ts`: limpeza controlada, aging do lead e restore de settings
- `tests/e2e/support/webhook.ts`: helper para postar no webhook oficial
- `tests/e2e/webhook-intake.spec.ts`: intake valido e webhook invalido
- `tests/e2e/lead-operations.spec.ts`: status, responsavel e nota interna
- `tests/e2e/followups.spec.ts`: sync e disparo manual
- `tests/e2e/settings.spec.ts`: persistencia de configuracoes
