package org.example.gameandmusic.DTO;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.gameandmusic.entity.Product;
import org.example.gameandmusic.entity.Transaction;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductDTO {
    Long id;
    String title;
    float price;
    String seller;
    int stock;
    String image;
    String carrier;
    String platform;
    public ProductDTO(Product product){
        id = product.getId();
        title = product.getProductType().getTitle();
        price = product.getPrice();
        seller = product.getSeller().getName();
        stock = product.getStock();
        image = product.getImageUrl();
        if(product.getDataCarrier() != null) {
            carrier = product.getDataCarrier().getName();
            platform = product.getDataCarrier().getHardware();
        }
    }
    public ProductDTO(Transaction transaction, boolean inv){
        this(transaction.getProduct());
        price = transaction.getKoszt()*(inv?-1:1);
    }
}
