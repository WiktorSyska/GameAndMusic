package org.example.gameandmusic.jpa;


import org.example.gameandmusic.entity.Worker;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WorkerRepository
        extends JpaRepository<Worker, Long> {
}
