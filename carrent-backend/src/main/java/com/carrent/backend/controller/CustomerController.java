
package com.carrent.backend.controller;

import com.carrent.backend.entity.Customer;
import com.carrent.backend.service.CustomerService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import com.carrent.backend.dto.RegisterRequest;
import com.carrent.backend.dto.LoginRequest;
import com.carrent.backend.dto.AuthResponse;
import java.util.List;

@RestController
@RequestMapping("/api/customers")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://localhost:5174"
})
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    // GET: Retrieve all customers
    @GetMapping
    public List<Customer> getAllCustomers() {
        return customerService.getAllCustomers();
    }

    // GET: Retrieve one customer
    @GetMapping("/{id}")
    public Customer getCustomerById(@PathVariable Long id) {
        return customerService.getCustomerById(id);
    }

    // POST: Create a customer
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Customer createCustomer(@RequestBody Customer customer) {
        return customerService.createCustomer(customer);
    }
// POST: Register a customer
@PostMapping("/register")
@ResponseStatus(HttpStatus.CREATED)
public AuthResponse registerCustomer(
        @RequestBody RegisterRequest request) {
    return customerService.registerCustomer(request);
}

// POST: Login a customer
@PostMapping("/login")
public AuthResponse loginCustomer(
        @RequestBody LoginRequest request) {
    return customerService.loginCustomer(request);
}
    // PUT: Update a customer
    @PutMapping("/{id}")
    public Customer updateCustomer(
            @PathVariable Long id,
            @RequestBody Customer customer) {
        return customerService.updateCustomer(id, customer);
    }

    // DELETE: Delete a customer
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCustomer(@PathVariable Long id) {
        customerService.deleteCustomer(id);
    }
}

