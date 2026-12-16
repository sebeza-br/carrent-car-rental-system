
package com.carrent.backend.service;

import com.carrent.backend.entity.Car;
import com.carrent.backend.repository.CarRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class CarService {

    private final CarRepository carRepository;

    public CarService(CarRepository carRepository) {
        this.carRepository = carRepository;
    }

    public List<Car> getAllCars() {
        return carRepository.findAll();
    }

    public Car getCarById(Long id) {
        return carRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Car not found with id: " + id
                ));
    }

    public Car createCar(Car car) {
        return carRepository.save(car);
    }

    public Car updateCar(Long id, Car updatedCar) {
        Car existingCar = getCarById(id);

        existingCar.setBrand(updatedCar.getBrand());
        existingCar.setModel(updatedCar.getModel());
        existingCar.setLicensePlate(updatedCar.getLicensePlate());
        existingCar.setDailyRate(updatedCar.getDailyRate());
        existingCar.setYear(updatedCar.getYear());
        existingCar.setStatus(updatedCar.getStatus());
        existingCar.setBranchId(updatedCar.getBranchId());
        existingCar.setDescription(updatedCar.getDescription());

        return carRepository.save(existingCar);
    }

    public void deleteCar(Long id) {
        Car car = getCarById(id);
        carRepository.delete(car);
    }
}
