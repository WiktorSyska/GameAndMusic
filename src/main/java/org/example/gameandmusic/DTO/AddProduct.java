package org.example.gameandmusic.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddProduct {
    Long id;
    String title;
    Float price;
    Integer stock;
    Integer carrier;
    String link;
}
