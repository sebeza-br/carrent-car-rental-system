
package com.carrent.backend.service;

import com.carrent.backend.entity.Customer;
import com.carrent.backend.dto.RegisterRequest;
import com.carrent.backend.dto.LoginRequest;
import com.carrent.backend.dto.AuthResponse;
import com.carrent.backend.repository.CustomerRepository;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;

    public CustomerService(
            CustomerRepository customerRepository,
            PasswordEncoder passwordEncoder) {
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Get all customers
    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    // Get one customer
    public Customer getCustomerById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Customer not found with id: " + id
                ));
    }

    // Register customer
    public AuthResponse registerCustomer(RegisterRequest request) {

        String email = request.email().trim().toLowerCase();

        if (request.password() == null || request.password().length() < 6) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Password must contain at least 6 characters"
            );
        }

        if (customerRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already exists"
            );
        }

        if (customerRepository.existsByLicenseNumber(
                request.licenseNumber().trim())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "License number already exists"
            );
        }

        Customer customer = new Customer();

        customer.setFirstName(request.firstName().trim());
        customer.setLastName(request.lastName().trim());
        customer.setEmail(email);
        customer.setLicenseNumber(request.licenseNumber().trim());
        customer.setPhone(request.phone().trim());
        customer.setPasswordHash(
                passwordEncoder.encode(request.password())
        );
        customer.setCreatedAt(LocalDateTime.now());

        Customer savedCustomer = customerRepository.save(customer);

        return new AuthResponse(
                savedCustomer.getId(),
                savedCustomer.getFirstName() + " " + savedCustomer.getLastName(),
                savedCustomer.getEmail(),
                "customer"
        );
    }

    // Login customer
    public AuthResponse loginCustomer(LoginRequest request) {

        Customer customer = customerRepository
                .findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Invalid email or password"
                ));

        if (customer.getPasswordHash() == null ||
                !passwordEncoder.matches(
                        request.password(),
                        customer.getPasswordHash())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid email or password"
            );
        }

        return new AuthResponse(
                customer.getId(),
                customer.getFirstName() + " " + customer.getLastName(),
                customer.getEmail(),
                "customer"
        );
    }

    // Create customer (existing CRUD)
    public Customer createCustomer(Customer customer) {

        if (customerRepository.existsByEmail(customer.getEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already exists"
            );
        }

        if (customerRepository.existsByLicenseNumber(
                customer.getLicenseNumber())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "License number already exists"
            );
        }

        return customerRepository.save(customer);
    }

    // Update customer
    public Customer updateCustomer(Long id, Customer updatedCustomer) {

        Customer existingCustomer = getCustomerById(id);

        if (!existingCustomer.getEmail().equals(updatedCustomer.getEmail())
                && customerRepository.existsByEmail(updatedCustomer.getEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already exists"
            );
        }

        if (!existingCustomer.getLicenseNumber().equals(
                updatedCustomer.getLicenseNumber())
                && customerRepository.existsByLicenseNumber(
                        updatedCustomer.getLicenseNumber())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "License number already exists"
            );
        }

        existingCustomer.setFirstName(updatedCustomer.getFirstName());
        existingCustomer.setLastName(updatedCustomer.getLastName());
        existingCustomer.setEmail(updatedCustomer.getEmail());
        existingCustomer.setPhone(updatedCustomer.getPhone());
        existingCustomer.setLicenseNumber(updatedCustomer.getLicenseNumber());
        existingCustomer.setAddressId(updatedCustomer.getAddressId());

        return customerRepository.save(existingCustomer);
    }

    // Delete customer
    public void deleteCustomer(Long id) {
        Customer customer = getCustomerById(id);
        customerRepository.delete(customer);
    }
}
