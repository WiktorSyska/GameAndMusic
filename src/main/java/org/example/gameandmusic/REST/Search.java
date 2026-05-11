package org.example.gameandmusic.REST;


import org.example.gameandmusic.DTO.ProductList;
import org.example.gameandmusic.entity.DataCarrier;
import org.example.gameandmusic.jpa.DataCarrierRepository;
import org.example.gameandmusic.jpa.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.List;

@RestController
public class Search {

    @Autowired
    ProductRepository produkty;

    @Autowired
    DataCarrierRepository nosniki;
    @GetMapping("/api/carrier")
    List<DataCarrier> getCarriers(){
        return nosniki.findAll();
    }
    @GetMapping("/api/products")
    ProductList findAll(){
        return new ProductList(produkty.findAllByStockGreaterThan(0));
    }
    @GetMapping("/api/products/{name}")
    ProductList findName(@PathVariable String name){
        ProductList productList = new ProductList(produkty.findAll());
        ProductList productr = new ProductList(new ArrayList<>());
        for (var p:productList.getProductList()) {
            if(p.getTitle().contains(name)){//todo replace with fuzzy search
                productr.getProductList().add(p);
            }
        }
        return productList;
    }
}
