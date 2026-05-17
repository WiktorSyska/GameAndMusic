package org.example.gameandmusic.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private DataCarrier dataCarrier;
    @ManyToOne
    private Seller seller;
    @ManyToOne
    private ProductType productType;

    private int stock;
    private float price;
    private String imageUrl;
}
