package org.example.gameandmusic.jpa;


import org.example.gameandmusic.entity.Address;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AddressRepository
        extends JpaRepository<Address, Long> {
}
