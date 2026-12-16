
package com.carrent.backend.service;

import com.carrent.backend.entity.Rental;
import com.carrent.backend.entity.Car;
import com.carrent.backend.repository.RentalRepository;
import com.carrent.backend.repository.PaymentRepository;
import com.carrent.backend.repository.CarRepository;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class RentalService {

    private final RentalRepository rentalRepository;
    private final PaymentRepository paymentRepository;
    private final CarRepository carRepository;

    public RentalService(
            RentalRepository rentalRepository,
            PaymentRepository paymentRepository,
            CarRepository carRepository) {
        this.rentalRepository = rentalRepository;
        this.paymentRepository = paymentRepository;
        this.carRepository = carRepository;
    }

    public List<Rental> getAllRentals() {
        return rentalRepository.findAll();
    }

    public Rental getRentalById(Long id) {
        return rentalRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Rental not found with id: " + id
                ));
    }

    // Return all unavailable dates for a vehicle in a date range.
    public List<LocalDate> getUnavailableDates(
            Long carId,
            LocalDate startDate,
            LocalDate endDate) {

        validateDates(startDate, endDate);

        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Vehicle not found."
                ));

        if (!"AVAILABLE".equalsIgnoreCase(car.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This vehicle is currently unavailable."
            );
        }

        List<Rental> bookings =
                rentalRepository.findOverlappingBookings(
                        carId, startDate, endDate
                );

        List<LocalDate> unavailableDates = new ArrayList<>();

        for (Rental booking : bookings) {
            LocalDate occupiedDate = booking.getStartDate();

            // Return date is excluded: another customer can pick up
            // the vehicle on that date.
            while (occupiedDate.isBefore(booking.getEndDate())) {

                if (!occupiedDate.isBefore(startDate)
                        && occupiedDate.isBefore(endDate)
                        && !unavailableDates.contains(occupiedDate)) {
                    unavailableDates.add(occupiedDate);
                }

                occupiedDate = occupiedDate.plusDays(1);
            }
        }

        return unavailableDates;
    }

    @Transactional
    public Rental createRental(Rental rental) {

        validateRental(rental, null);

        rental.setStatus("CONFIRMED");

        return rentalRepository.save(rental);
    }

    @Transactional
    public Rental updateRental(Long id, Rental updatedRental) {

        Rental existingRental = getRentalById(id);

        existingRental.setActualReturnDate(updatedRental.getActualReturnDate());
        existingRental.setEndDate(updatedRental.getEndDate());
        existingRental.setRentalDate(updatedRental.getRentalDate());
        existingRental.setStartDate(updatedRental.getStartDate());
        existingRental.setStatus(updatedRental.getStatus());
        existingRental.setTotalCost(updatedRental.getTotalCost());
        existingRental.setBranchId(updatedRental.getBranchId());
        existingRental.setCarId(updatedRental.getCarId());
        existingRental.setCustomerId(updatedRental.getCustomerId());

        String status = existingRental.getStatus();

        if (!"CANCELLED".equalsIgnoreCase(status)
                && !"REJECTED".equalsIgnoreCase(status)
                && !"COMPLETED".equalsIgnoreCase(status)) {
            validateRental(existingRental, id);
        }

        return rentalRepository.save(existingRental);
    }

    private void validateRental(Rental rental, Long excludedRentalId) {

        if (rental.getCarId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A vehicle is required."
            );
        }

        validateDates(rental.getStartDate(), rental.getEndDate());

        Car car = carRepository.findById(rental.getCarId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Vehicle not found."
                ));

        if (!"AVAILABLE".equalsIgnoreCase(car.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This vehicle is not available for booking."
            );
        }

        long overlappingBookings =
                rentalRepository.countOverlappingBookings(
                        rental.getCarId(),
                        rental.getStartDate(),
                        rental.getEndDate(),
                        excludedRentalId
                );

        if (overlappingBookings > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This vehicle is already booked for the selected dates."
            );
        }
    }

    private void validateDates(LocalDate startDate, LocalDate endDate) {

        if (startDate == null || endDate == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Pickup date and return date are required."
            );
        }

        if (!endDate.isAfter(startDate)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Return date must be after pickup date."
            );
        }
    }

    @Transactional
    public void deleteRental(Long id) {

        Rental rental = getRentalById(id);

        paymentRepository.deleteAll(
                paymentRepository.findByRentalId(id)
        );

        rentalRepository.delete(rental);
    }
}
