package br.ufpi.multaja.contestacoes;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication(scanBasePackages = {"br.ufpi.multaja.contestacoes", "br.ufpi.multaja.util"})
@EnableFeignClients
public class ContestacoesServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(ContestacoesServiceApplication.class, args);
    }
}
