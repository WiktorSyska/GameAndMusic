package org.example.gameandmusic.REST;


import org.example.gameandmusic.DTO.AddProduct;
import org.example.gameandmusic.DTO.ProductList;
import org.example.gameandmusic.entity.*;
import org.example.gameandmusic.jpa.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Objects;

@RestController
public class ProductsController {
    @Autowired
    ProductRepository produkty;
    @Autowired
    ShopRepository sklepy;
    @Autowired
    SellerRepository sprzedawcy;
    @Autowired
    DataCarrierRepository dataCarrierRepository;
    @Autowired
    ProductTypeRepository productTypeRepository;
    @Autowired
    TransactionRepository transakcje;
    @Autowired
    Login sessions;

    @GetMapping("/api/myproducts")
    ProductList getMyProducts(){
        Seller seller = sessions.getSeller();
        if(seller==null) return new ProductList(java.util.Collections.emptyList());
        return new ProductList(produkty.findAllBySeller(seller));
    }

    @PostMapping("/api/products")
    String addnew(@RequestBody AddProduct p){
        Seller seller = sessions.getSeller();
        if(seller==null)return "{\"ok\":false}";

        DataCarrier dataCarrier = dataCarrierRepository.findById(p.getCarrier().longValue()).get();
        ProductType productType = productTypeRepository.save(new ProductType(null,p.getTitle(),"Brak opisu."));

        String image=ImageController.downloadAndSaveImage(p.getLink());

        Product product = new Product(null, dataCarrier, seller, productType, p.getStock(), p.getPrice(), image);

        produkty.save(product);
        return "{\"ok\":true}";
    }

    @PutMapping("/api/products")
    String modify(@RequestBody AddProduct p){
        Seller seller = sessions.getSeller();
        if(seller==null) return "{\"ok\":false}";
        Product product = produkty.findById(p.getId()).orElse(null);
        if(product==null || !Objects.equals(product.getSeller().getId(), seller.getId()))
            return "{\"ok\":false}";
        if(p.getTitle() != null && !p.getTitle().isEmpty()) {
            product.getProductType().setTitle(p.getTitle());
            productTypeRepository.save(product.getProductType());
        }
        product.setStock(p.getStock());
        product.setPrice(p.getPrice());
        produkty.save(product);
        return "{\"ok\":true}";
    }

    @DeleteMapping("/api/products/{id}")
    String delete(@PathVariable Long id){
        Seller seller = sessions.getSeller();
        if(seller==null) return "{\"ok\":false}";
        Product product = produkty.findById(id).orElse(null);
        if(product==null || !Objects.equals(product.getSeller().getId(), seller.getId()))
            return "{\"ok\":false}";
        var powiazane = transakcje.findAllByProduct(product);
        if(!powiazane.isEmpty()) {
            transakcje.deleteAll(powiazane);
        }
        produkty.delete(product);
        return "{\"ok\":true}";
    }
}
