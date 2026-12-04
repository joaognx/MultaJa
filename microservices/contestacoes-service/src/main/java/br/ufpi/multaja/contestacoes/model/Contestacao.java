package br.ufpi.multaja.contestacoes.model;

import br.ufpi.multaja.api.enums.StatusContestacao;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "contestacao")
public class Contestacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** ID no notificacoes-service. unique = no máximo uma contestação por notificação (RF-P03). */
    @Column(name = "notificacao_id", nullable = false, unique = true)
    private Long notificacaoId;

    @Column(name = "proprietario_id", nullable = false)
    private Long proprietarioId;

    @Column(nullable = false, length = 2000)
    private String texto;

    @Column(name = "data_envio", nullable = false)
    private LocalDateTime dataEnvio;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusContestacao status;

    @Column(length = 2000)
    private String justificativa;

    @Column(name = "data_analise")
    private LocalDateTime dataAnalise;

    protected Contestacao() {
    }

    public Contestacao(Long notificacaoId, Long proprietarioId, String texto) {
        this.notificacaoId = notificacaoId;
        this.proprietarioId = proprietarioId;
        this.texto = texto;
        this.dataEnvio = LocalDateTime.now();
        this.status = StatusContestacao.AGUARDANDO_ANALISE;
    }

    /** RF-A05. */
    public void analisar(StatusContestacao resultado, String justificativa) {
        this.status = resultado;
        this.justificativa = justificativa;
        this.dataAnalise = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public Long getNotificacaoId() { return notificacaoId; }
    public Long getProprietarioId() { return proprietarioId; }
    public String getTexto() { return texto; }
    public LocalDateTime getDataEnvio() { return dataEnvio; }
    public StatusContestacao getStatus() { return status; }
    public String getJustificativa() { return justificativa; }
    public LocalDateTime getDataAnalise() { return dataAnalise; }
}
