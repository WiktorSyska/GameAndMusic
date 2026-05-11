package org.example.gameandmusic.jpa;


import org.example.gameandmusic.entity.Client;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClientRepository
        extends JpaRepository<Client, Long> {
    //test
}
