package org.example.gameandmusic.jpa;


import org.example.gameandmusic.entity.Product;
import org.example.gameandmusic.entity.Seller;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductRepository
        extends JpaRepository<Product, Long> {
    List<Product> findAllByStockGreaterThan(float x);
    List<Product> findAllBySeller(Seller seller);
}
