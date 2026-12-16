
package com.carrent.backend.controller;

import com.carrent.backend.entity.Rental;
import com.carrent.backend.service.RentalService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/rentals")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://localhost:5174"
})
public class RentalController {

    private final RentalService rentalService;

    public RentalController(RentalService rentalService) {
        this.rentalService = rentalService;
    }

    // Get all rentals
    @GetMapping
    public List<Rental> getAllRentals() {
        return rentalService.getAllRentals();
    }

    // Get rental by ID
    @GetMapping("/{id}")
    public Rental getRentalById(@PathVariable Long id) {
        return rentalService.getRentalById(id);
    }

    // Get unavailable dates for a vehicle
    @GetMapping("/availability")
    public List<LocalDate> getUnavailableDates(
            @RequestParam Long carId,
            @RequestParam LocalDate startDate,
            @RequestParam LocalDate endDate) {

        return rentalService.getUnavailableDates(
                carId, startDate, endDate
        );
    }

    // Create rental
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Rental createRental(@RequestBody Rental rental) {
        return rentalService.createRental(rental);
    }

    // Update rental
    @PutMapping("/{id}")
    public Rental updateRental(
            @PathVariable Long id,
            @RequestBody Rental rental) {
        return rentalService.updateRental(id, rental);
    }

    // Delete rental
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRental(@PathVariable Long id) {
        rentalService.deleteRental(id);
    }
}
