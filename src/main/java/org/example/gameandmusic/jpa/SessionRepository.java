package org.example.gameandmusic.jpa;


import org.example.gameandmusic.entity.Session;
import org.example.gameandmusic.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

public interface SessionRepository
        extends JpaRepository<Session, Long> {
    Session findByToken(String token);
    Session findByUser(User user);
    @Transactional
    void removeByToken(String token);
}
