package com.workshop.admin.controller;

import com.workshop.admin.entity.Client;
import com.workshop.admin.entity.Vehicle;
import com.workshop.admin.repository.ClientRepository;
import com.workshop.admin.repository.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vehicles")
@CrossOrigin(origins = "http://localhost:5173")
public class VehicleController {

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private ClientRepository clientRepository;

    @GetMapping
    public List<Vehicle> getAllVehicles() {
        return vehicleRepository.findAll();
    }

    @PostMapping("/client/{clientId}")
    public ResponseEntity<Vehicle> createVehicle(@PathVariable Long clientId, @RequestBody Vehicle vehicle) {
        return clientRepository.findById(clientId).map(client -> {
            vehicle.setClient(client);
            return ResponseEntity.ok(vehicleRepository.save(vehicle));
        }).orElse(ResponseEntity.notFound().build());
    }
}
