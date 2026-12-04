# Contrato da API — MultaJá

Fechado na Fase 0. **Mudou algo aqui? Avise o grupo antes de mexer no código.**

## Rotas públicas (sempre pelo Gateway, `http://localhost:8080`)

| Método | Rota | Serviço | Perfil | Requisito |
|---|---|---|---|---|
| POST | `/api/auth/login` | usuarios | livre | RF-A01 / RF-P01 |
| GET | `/api/admin/unidades` | usuarios | ADMIN | select do RF-A02 |
| POST | `/api/admin/notificacoes` | notificacoes | ADMIN | RF-A02 |
| GET | `/api/admin/notificacoes?unidadeId=&status=` | notificacoes | ADMIN | RF-A03 |
| GET | `/api/admin/notificacoes/{id}` | notificacoes | ADMIN | RF-A04 |
| POST | `/api/admin/contestacoes/{id}/resposta` | contestacoes | ADMIN | RF-A05 |
| GET | `/api/proprietario/notificacoes` | notificacoes | PROPRIETARIO | RF-P02 |
| GET | `/api/proprietario/notificacoes/{id}` | notificacoes | PROPRIETARIO | RF-P02 / RF-P04 |
| POST | `/api/proprietario/notificacoes/{id}/contestacao` | contestacoes | PROPRIETARIO | RF-P03 |

O Gateway valida o JWT e o perfil e repassa `X-User-Id` e `X-User-Perfil` aos serviços.

## Rotas internas (entre serviços, via Feign + Eureka; o Gateway não as expõe)

| Quem chama | Rota | Para quê |
|---|---|---|
| notificacoes | `GET usuarios-service/internal/unidades/{id}` | RF-A02: validar a unidade e obter o proprietário |
| notificacoes | `GET contestacoes-service/internal/contestacoes?notificacaoId=` | RF-A04 / RF-P04 (Circuit Breaker com fallback) |
| contestacoes | `GET notificacoes-service/internal/notificacoes/{id}` | RF-P03: dono, status e prazo |
| contestacoes | `PUT notificacoes-service/internal/notificacoes/{id}/status` | RF-P03 → CONTESTADA; RF-A05 → ENCERRADA; compensação → PENDENTE |

> PUT, e não PATCH: o cliente HTTP padrão do Feign não suporta PATCH.

## Corpos (DTOs no módulo `:api`)

- `LoginRequest {email, senha}` → `LoginResponse {token, usuarioId, nome, perfil}`
- `NotificacaoRequest {unidadeId, tipo, descricao, dataOcorrencia}` → `NotificacaoDTO`
- `NotificacaoDetalheDTO {notificacao, contestacao, contestacaoIndisponivel}`
- `ContestacaoRequest {texto}` → `ContestacaoDTO`
- `RespostaContestacaoRequest {decisao: ACEITAR|REJEITAR, justificativa}` → `ContestacaoDTO`
- `AtualizarStatusRequest {status}` (interna)

## Códigos de erro (módulo `:util`)

| Exceção | HTTP | Quando |
|---|---|---|
| `NaoAutenticadoException` | 401 | login inválido |
| `AcessoNegadoException` | 403 | perfil errado / recurso de outro usuário |
| `RecursoNaoEncontradoException` | 404 | id inexistente |
| `RegraNegocioException` | 422 | prazo vencido, status errado, contestação duplicada, rejeição sem justificativa |
| validação (`@Valid`) | 400 | campos obrigatórios ausentes |

## Regras de status

- Registro → notificação **PENDENTE**.
- Contestação enviada (só se PENDENTE e até 5 dias corridos após `data_registro`) → notificação **CONTESTADA**, contestação **AGUARDANDO_ANALISE**.
- Aceitar → contestação **ACEITA**, notificação **ENCERRADA**.
- Rejeitar (justificativa obrigatória) → contestação **REJEITADA**, notificação **ENCERRADA**.
- Dois bancos ⇒ sem transação única: o contestacoes-service muda o status primeiro e, se gravar a contestação falhar, volta a notificação para PENDENTE.
