# SolarFlow AI Architecture

## Overview
- Frontend em Next.js App Router com páginas server-first e componentes reutilizáveis.
- Autenticação local por cookie assinado para o fluxo inicial de acesso.
- Camadas separadas em `src/server/domain`, `src/server/repositories` e `src/server/services`.
- Prisma como fonte principal de dados em PostgreSQL.

## Current MVP Decisions
- Repositórios em `src/server/repositories` usam Prisma e convertem o retorno para os tipos já consumidos pela UI e pelas APIs.
- Contratos REST disponíveis em `src/app/api/*`, já alinhados ao escopo do brief.
- Classificação de leads isolada em `src/server/domain/classification.ts`.
- Resumo comercial de IA encapsulado em `src/server/services/ai-service.ts`, pronto para trocar o provider.
- `src/lib/db/mock-data.ts` foi mantido apenas como fonte de seed e massa demo.

## Extension Points
- Multitenancy: introduzir `companyId` nas entidades e em todos os repositórios.
- RBAC: expandir `UserRole` e validar permissões por rota/ação.
- Canais: adicionar adapters por canal em `src/server/services` ou `src/lib`.
- Jobs: migrar `src/server/jobs/followup-runner.ts` para fila dedicada.
