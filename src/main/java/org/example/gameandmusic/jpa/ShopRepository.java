package org.example.gameandmusic.jpa;


import org.example.gameandmusic.entity.Shop;
import org.example.gameandmusic.entity.Worker;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShopRepository
        extends JpaRepository<Shop, Long> {
    Shop findByWorkersContains(Worker worker);
}
