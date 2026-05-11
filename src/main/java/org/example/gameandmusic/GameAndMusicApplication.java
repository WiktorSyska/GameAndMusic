package org.example.gameandmusic;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;


@Controller
@SpringBootApplication
public class GameAndMusicApplication {
    @GetMapping("/")
    public String index(){
        return "index.html";
    }
    @GetMapping("/login")
    public String login(){
        return "login.html";
    }
    @GetMapping("/register")
    public String rejestracja(){
        return "register.html";
    }
    public static void main(String[] args) {
        SpringApplication.run(GameAndMusicApplication.class, args);
    }
}
