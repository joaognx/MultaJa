package br.ufpi.multaja.notificacoes.config;

import br.ufpi.multaja.api.enums.TipoInfracao;
import br.ufpi.multaja.notificacoes.model.Notificacao;
import br.ufpi.multaja.notificacoes.repository.NotificacaoRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Notificações de exemplo, usando os IDs do seed do usuarios-service
 * (unidade 1 e 2 = maria/id 2; unidade 3 = joao/id 3; unidade 4 = ana/id 4).
 * Todas PENDENTE para não precisar de contestação correspondente no outro banco.
 */
@Component
public class SeedRunner implements CommandLineRunner {

    private final NotificacaoRepository repo;

    public SeedRunner(NotificacaoRepository repo) {
        this.repo = repo;
    }

    @Override
    public void run(String... args) {
        if (repo.count() > 0) {
            return;
        }
        LocalDateTime agora = LocalDateTime.now();
        repo.save(new Notificacao(1L, 2L, TipoInfracao.BARULHO,
                "Som alto após as 22h no sábado.", LocalDate.now().minusDays(1), agora.minusDays(1)));
        repo.save(new Notificacao(2L, 2L, TipoInfracao.LIXO,
                "Saco de lixo deixado no corredor.", LocalDate.now().minusDays(7), agora.minusDays(6)));
        repo.save(new Notificacao(3L, 3L, TipoInfracao.ANIMAIS,
                "Cachorro sem coleira na área da piscina.", LocalDate.now().minusDays(2), agora.minusDays(2)));
        repo.save(new Notificacao(4L, 4L, TipoInfracao.ESTACIONAMENTO,
                "Carro estacionado em vaga de visitante.", LocalDate.now(), agora));
    }
}
