package org.example.gameandmusic.jpa;


import org.example.gameandmusic.entity.Client;
import org.example.gameandmusic.entity.Seller;
import org.example.gameandmusic.entity.Shop;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SellerRepository
        extends JpaRepository<Seller, Long> {
    Seller findByClient(Client client);
    Seller findByShop(Shop shop);
}
