package br.ufpi.multaja.notificacoes;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication(scanBasePackages = {"br.ufpi.multaja.notificacoes", "br.ufpi.multaja.util"})
@EnableFeignClients
public class NotificacoesServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(NotificacoesServiceApplication.class, args);
    }
}
