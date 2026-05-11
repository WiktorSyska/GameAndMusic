package org.example.gameandmusic.jpa;


import org.example.gameandmusic.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository
        extends JpaRepository<User, Long> {
    User findByLogin(String login);
    User findByEmail(String email);
}
