# Technical Decisions

## Why Prisma serializers between repository and app
A UI e as rotas já consumiam objetos prontos com relações aninhadas e datas em formato string. Em vez de alterar esses contratos, a migração para Prisma adicionou uma camada de serialização para manter o formato estável e reduzir mudanças na aplicação.

## Why cookie-based local auth first
Credenciais locais com cookie assinado entregam o menor caminho para validar autenticação do MVP. A camada pode evoluir depois para Auth.js, RBAC ou SSO sem mudar a separação entre UI e regras de autenticação.

## Why a dedicated classification module
As regras comerciais mudam com frequência. Manter a classificação fora da UI e fora das rotas facilita teste, ajuste de thresholds e futura externalização para settings por tenant.
