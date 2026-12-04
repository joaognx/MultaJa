package br.ufpi.multaja.usuarios.model;

import jakarta.persistence.*;

@Entity
@Table(name = "unidade")
public class Unidade {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Ex.: "Bloco A - 101". */
    @Column(nullable = false, unique = true)
    private String identificacao;

    @ManyToOne(optional = false)
    @JoinColumn(name = "proprietario_id")
    private Usuario proprietario;

    protected Unidade() {
    }

    public Unidade(String identificacao, Usuario proprietario) {
        this.identificacao = identificacao;
        this.proprietario = proprietario;
    }

    public Long getId() { return id; }
    public String getIdentificacao() { return identificacao; }
    public Usuario getProprietario() { return proprietario; }
}
