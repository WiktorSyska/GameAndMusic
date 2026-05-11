package org.example.gameandmusic.jpa;


import org.example.gameandmusic.entity.DataCarrier;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DataCarrierRepository
        extends JpaRepository<DataCarrier, Long> {
    DataCarrier findByName(String name);
}
