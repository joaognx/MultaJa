package br.ufpi.multaja.usuarios.config;

import br.ufpi.multaja.api.enums.Perfil;
import br.ufpi.multaja.usuarios.model.Unidade;
import br.ufpi.multaja.usuarios.model.Usuario;
import br.ufpi.multaja.usuarios.repository.UnidadeRepository;
import br.ufpi.multaja.usuarios.repository.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seed (a especificação pede usuários e unidades sem tela de cadastro).
 * Roda só com o banco vazio. Com o banco novo os IDs ficam:
 *   usuários: 1 admin, 2 maria, 3 joao, 4 ana
 *   unidades: 1 A-101 (maria), 2 A-102 (maria), 3 B-201 (joao), 4 C-301 (ana)
 * O seed do notificacoes-service usa esses IDs.
 */
@Component
public class SeedRunner implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(SeedRunner.class);

    private final UsuarioRepository usuarios;
    private final UnidadeRepository unidades;
    private final PasswordEncoder encoder;

    public SeedRunner(UsuarioRepository usuarios, UnidadeRepository unidades, PasswordEncoder encoder) {
        this.usuarios = usuarios;
        this.unidades = unidades;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        if (usuarios.count() > 0) {
            return;
        }
        usuarios.save(new Usuario("Síndico Admin", "admin@multaja.com", encoder.encode("admin123"), Perfil.ADMIN));
        Usuario maria = usuarios.save(new Usuario("Maria Souza", "maria@multaja.com", encoder.encode("123456"), Perfil.PROPRIETARIO));
        Usuario joao = usuarios.save(new Usuario("João Lima", "joao@multaja.com", encoder.encode("123456"), Perfil.PROPRIETARIO));
        Usuario ana = usuarios.save(new Usuario("Ana Costa", "ana@multaja.com", encoder.encode("123456"), Perfil.PROPRIETARIO));
        Usuario pedro = usuarios.save(new Usuario("Pedro Alcantara", "pedrao@multaja.com", encoder.encode("123456"), Perfil.PROPRIETARIO));

        unidades.save(new Unidade("Bloco A - 101", maria));
        unidades.save(new Unidade("Bloco A - 102", maria));
        unidades.save(new Unidade("Bloco B - 201", joao));
        unidades.save(new Unidade("Bloco C - 301", ana));
        unidades.save(new Unidade("Bloco A - 104", pedro));
        log.info("Seed de usuários e unidades criado.");
    }
}
