# MultaJá

Trabalho final de Engenharia de Software I (UFPI). Sistema de notificações de infração em condomínio,
em microsserviços Spring Boot + Spring Cloud, seguindo a arquitetura das aulas (Mini-iFood).

## Arquitetura

```
React (5173) ──> Gateway (8080) ──> usuarios-service (8081) ──> db_usuarios
                    │  valida JWT    notificacoes-service (8082) ──> db_notificacoes
                    │  e perfil      contestacoes-service (8083) ──> db_contestacoes
                    └── Eureka (8761): registro e descoberta dos serviços
```

| Módulo | Conteúdo | Dono |
|---|---|---|
| `:api` | DTOs e enums compartilhados | todos (mudar só combinando) |
| `:util` | exceções e `GlobalExceptionHandler` | Pessoa 1 |
| `:spring-cloud:eureka-server`, `:spring-cloud:gateway` | infraestrutura | Pessoa 1 |
| `:microservices:usuarios-service` | login, JWT, unidades, seed | Pessoa 1 |
| `:microservices:notificacoes-service` | notificações | Pessoa 2 |
| `:microservices:contestacoes-service` | contestações | Pessoa 3 |
| `frontend/` | React + Vite | P1 base, P2 telas admin, P3 telas proprietário |

Contrato completo da API e regras de status: [`docs/contrato-api.md`](docs/contrato-api.md).
Cada serviço segue **Controller → Service → Repository**. Os `TODO` marcam o que cada pessoa implementa.

## Pré-requisitos

Java 17, Docker + Docker Compose, Node 20+. O Gradle vem pelo wrapper (`./gradlew`).

## Rodar tudo (como na demonstração)

```bash
cp .env.example .env          # opcional
docker compose up --build
```

- **Sistema:** http://localhost:3000 (frontend React servido pelo nginx, que repassa `/api` para o gateway)
- Painel do Eureka: http://localhost:8761 (devem aparecer GATEWAY e os 3 serviços)
- API: http://localhost:8080/api/...

Na primeira vez o build demora alguns minutos (Gradle e npm baixam as dependências).
Depois que tudo subir, espere uns 30 segundos para o gateway encontrar os serviços no Eureka.

## Rodar no desenvolvimento (um serviço pela IDE)

```bash
docker compose up -d db-usuarios db-notificacoes db-contestacoes eureka-server gateway
./gradlew :microservices:notificacoes-service:bootRun   # o seu serviço
```

Frontend com recarga automática (fala com o gateway em `localhost:8080`):

```bash
cd frontend && npm install && npm run dev   # http://localhost:5173
```

Os bancos ficam acessíveis em `localhost:5433` (usuarios), `5434` (notificacoes) e `5435` (contestacoes).

## Usuários do seed

| E-mail | Senha | Perfil | Unidades |
|---|---|---|---|
| admin@multaja.com | admin123 | ADMIN | — |
| maria@multaja.com | 123456 | PROPRIETARIO | Bloco A - 101, Bloco A - 102 |
| joao@multaja.com | 123456 | PROPRIETARIO | Bloco B - 201 |
| ana@multaja.com | 123456 | PROPRIETARIO | Bloco C - 301 |

O seed de notificações inclui uma notificação de 6 dias atrás (prazo de contestação vencido) para testar o RF-P03.
Para recriar os dados do zero: `docker compose down -v`.

## Fluxo de trabalho no Git

- Uma branch por pessoa (`p1-infra`, `p2-notificacoes`, `p3-contestacoes`), PR para a `main`.
- Mudança no `:api` ou em `docs/contrato-api.md`: avisar o grupo antes.
# MultaJa
