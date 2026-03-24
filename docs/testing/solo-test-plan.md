# SolarFlow AI - Teste Solo (End-to-End)

> **Objetivo:** permitir que uma unica pessoa execute uma validacao ponta a ponta do SolarFlow AI em ambiente local (dev) usando o webhook oficial de entrada de leads, o painel web, o mecanismo de classificacao/IA e a automacao de follow-up.

---

## 1. Pre-requisitos

Antes de iniciar, garanta que o ambiente esteja pronto:

- Codigo atualizado (branch principal em dia).
- Dependencias instaladas: `npm install`.
- Banco de dados PostgreSQL configurado e acessivel.
- Variaveis de ambiente carregadas.
- Se for usar segredo de webhook, defina `LEAD_WEBHOOK_SECRET`.
- Servidor Next.js em execucao (`npm run dev`).
- Dados iniciais carregados via seed.

> Nota: este plano assume `http://localhost:3000`.

---

## 2. Como o webhook funciona

O ponto oficial de ingestao de leads e:

- `POST http://localhost:3000/api/webhooks/leads`

### Esquema de validacao

Campos esperados:

- `name`: string com minimo de 2 caracteres
- `phone`: string com minimo de 8 caracteres
- `email`: string opcional e valida
- `city`: string com minimo de 2 caracteres
- `state`: string com 2 caracteres
- `propertyType`: `RESIDENTIAL | COMMERCIAL | RURAL`
- `averageBill`: inteiro positivo
- `ownershipType`: `OWNER | TENANT | BUSINESS_OWNER`
- `interestLevel`: `HIGH | MEDIUM | LOW`
- `urgency`: `IMMEDIATE | THIS_MONTH | EXPLORING`
- `channel`: `WEB_FORM | WHATSAPP | CHAT | EMAIL`
- `initialMessage`: string opcional com minimo de 4 caracteres

---

## 3. Comandos de teste

Voce pode usar `docs/testing/test-payloads.json` como fonte de payloads.

### Sem segredo

```powershell
$baseUrl = "http://localhost:3000/api/webhooks/leads"

Invoke-RestMethod -Uri $baseUrl -Method POST -ContentType "application/json" -Body (
  '{"name":"Teste","phone":"+55 11 99999-0000","city":"Campinas","state":"SP","propertyType":"RESIDENTIAL","averageBill":500,"ownershipType":"OWNER","interestLevel":"MEDIUM","urgency":"THIS_MONTH","channel":"WEB_FORM"}'
)
```

### Com segredo

```powershell
$baseUrl = "http://localhost:3000/api/webhooks/leads"
$secret = "test-secret"

Invoke-RestMethod -Uri $baseUrl -Method POST -ContentType "application/json" -Headers @{"x-solarflow-webhook-secret" = $secret} -Body (
  '{"name":"Teste","phone":"+55 11 99999-0000","city":"Campinas","state":"SP","propertyType":"RESIDENTIAL","averageBill":500,"ownershipType":"OWNER","interestLevel":"MEDIUM","urgency":"THIS_MONTH","channel":"WEB_FORM"}'
)
```

### Script opcional

```powershell
.\.\scripts\testing\solo-test-payloads.ps1
```

---

## 4. Cenarios de teste

Os payloads cobrem:

- lead HOT residencial
- lead HOT comercial
- lead WARM pesquisando preco
- lead COLD exploratorio
- lead INVALID fora da cobertura
- lead com imovel alugado
- lead com dados minimos
- lead para validacao manual de automacao
- payload invalido para erro `400`

---

## 5. Checklist por lead

- O webhook retorna `202` para payload valido.
- O lead aparece no painel e no detalhe.
- A classificacao bate com o esperado.
- Resumo e recomendacao aparecem no detalhe do lead.
- Quando aplicavel, o follow-up entra na fila e pode ser processado.
- Alteracoes manuais de status, responsavel e nota persistem.

---

## 6. QA final

- Login com usuario demo.
- Dashboard refletindo os leads de teste.
- Lista e detalhe de leads funcionando.
- Follow-ups manuais e pendentes funcionando.
- Settings carregando e salvando.
- Prisma Studio mostrando relacoes de mensagens, notas, resumos e follow-ups.

---

## 7. Limpeza apos os testes

- Localize os leads de teste por `createdAt`, `source` ou pelos nomes usados no teste.
- Remova apenas os leads de teste no Prisma Studio.
- As relacoes associadas sao removidas em cascata.

---

## 8. Limitacoes

- O follow-up automatico depende de datas reais (`createdAt` e `updatedAt`).
- Sem `OPENAI_API_KEY`, o sistema usa fallback para resumo e recomendacao.
- A classificacao depende das regras atuais em `CompanySetting.classificationRules`.

---

## 9. Arquivos de referencia

- `docs/testing/solo-test-plan.md`
- `docs/testing/test-payloads.json`
- `scripts/testing/solo-test-payloads.ps1`
