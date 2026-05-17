package org.example.gameandmusic.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String surname;

    private String login ;//todo @unique but i don't know how
    private String email ;//@unique?
    @JsonIgnore
    private String password  ;
    @JsonIgnore
    private byte[] salt;

    @OneToOne
    private Client client;
    @OneToOne
    private Worker worker;


}
