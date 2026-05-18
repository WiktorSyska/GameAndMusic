package org.example.gameandmusic.jpa;


import org.example.gameandmusic.entity.Client;
import org.example.gameandmusic.entity.Product;
import org.example.gameandmusic.entity.Seller;
import org.example.gameandmusic.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransactionRepository
        extends JpaRepository<Transaction, Long> {
    List<Transaction> findByClient(Client c);

    List<Transaction> findAllByProduct_Seller(Seller seller);

    List<Transaction> findAllByProduct(Product product);
}
