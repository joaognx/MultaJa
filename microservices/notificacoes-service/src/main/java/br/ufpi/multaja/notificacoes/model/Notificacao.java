package br.ufpi.multaja.notificacoes.model;

import br.ufpi.multaja.api.enums.StatusNotificacao;
import br.ufpi.multaja.api.enums.TipoInfracao;
import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "notificacao")
public class Notificacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** ID da unidade no usuarios-service (sem chave estrangeira: outro banco). */
    @Column(name = "unidade_id", nullable = false)
    private Long unidadeId;

    /** Copiado da unidade no momento do registro (RF-A02). */
    @Column(name = "proprietario_id", nullable = false)
    private Long proprietarioId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TipoInfracao tipo;

    @Column(nullable = false, length = 2000)
    private String descricao;

    @Column(name = "data_ocorrencia", nullable = false)
    private LocalDate dataOcorrencia;

    @Column(name = "data_registro", nullable = false)
    private LocalDateTime dataRegistro;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusNotificacao status;

    protected Notificacao() {
    }

    public Notificacao(Long unidadeId, Long proprietarioId, TipoInfracao tipo, String descricao,
                       LocalDate dataOcorrencia, LocalDateTime dataRegistro) {
        this.unidadeId = unidadeId;
        this.proprietarioId = proprietarioId;
        this.tipo = tipo;
        this.descricao = descricao;
        this.dataOcorrencia = dataOcorrencia;
        this.dataRegistro = dataRegistro;
        this.status = StatusNotificacao.PENDENTE;
    }

    public Long getId() { return id; }
    public Long getUnidadeId() { return unidadeId; }
    public Long getProprietarioId() { return proprietarioId; }
    public TipoInfracao getTipo() { return tipo; }
    public String getDescricao() { return descricao; }
    public LocalDate getDataOcorrencia() { return dataOcorrencia; }
    public LocalDateTime getDataRegistro() { return dataRegistro; }
    public StatusNotificacao getStatus() { return status; }

    public void setStatus(StatusNotificacao status) { this.status = status; }
}
