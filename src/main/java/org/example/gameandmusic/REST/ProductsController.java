package org.example.gameandmusic.REST;


import org.example.gameandmusic.DTO.AddProduct;
import org.example.gameandmusic.entity.*;
import org.example.gameandmusic.jpa.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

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
    Login sessions;



    @PostMapping("/api/products")
    String addnew(@RequestBody AddProduct p){
        Seller seller = sessions.getSeller();
        if(seller==null)return "{\"ok\":false}";

        DataCarrier dataCarrier = dataCarrierRepository.findById((long) p.getCarrier()).get();
        ProductType productType = productTypeRepository.save(new ProductType(null,p.getTitle(),"Brak opisu."));

        String image=ImageController.downloadAndSaveImage(p.getLink());

        Product product = new Product(null, dataCarrier, seller, productType,p.getStock(), p.getPrice(),image);

        produkty.save(product);
        return "{\"ok\":true}";
    }
    @PutMapping("/api/products")
    void modify(@RequestBody Product p){
        Seller seller = sessions.getSeller();
        if(seller==null)return;
        Product product = produkty.findById(p.getId()).get();
        if(!Objects.equals(product.getSeller().getId(), seller.getId()))
            return;
        product.setStock(p.getStock());
        product.setPrice(p.getPrice());
        produkty.save(product);
    }
}
