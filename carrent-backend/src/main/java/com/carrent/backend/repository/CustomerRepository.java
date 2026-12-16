
package com.carrent.backend.repository;

import com.carrent.backend.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {

    boolean existsByEmail(String email);

    boolean existsByLicenseNumber(String licenseNumber);

    Optional<Customer> findByEmailIgnoreCase(String email);
}
