package org.example.gameandmusic.REST;


import org.example.gameandmusic.entity.Address;
import org.example.gameandmusic.entity.Client;
import org.example.gameandmusic.jpa.AddressRepository;
import org.example.gameandmusic.jpa.ClientRepository;
import org.example.gameandmusic.jpa.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class Profile {
    @Autowired
    private AddressRepository adres;
    @Autowired
    Login sessions;
    @Autowired
    private UserRepository users;
    @Autowired
    private ClientRepository clients;

    @PostMapping("/api/profile")
    String editAddres(@RequestBody Address address){
        Client u = sessions.getClient();
        if(u==null)return "{\"ok\":false}";
        address.setId(null);
        address = adres.save(address);
        u.setAddress(address);
        clients.save(u);
        return "{\"ok\":true}";
    }
    @GetMapping("/api/profile")
    Address getAddres(){
        Client u = sessions.getClient();
        if(u==null)throw new RuntimeException();
        return u.getAddress();
    }
}
