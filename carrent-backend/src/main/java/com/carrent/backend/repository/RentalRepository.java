
package com.carrent.backend.repository;

import com.carrent.backend.entity.Rental;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface RentalRepository extends JpaRepository<Rental, Long> {

    // Count bookings that overlap the requested rental period.
    // The return date is not counted as an occupied day.
    @Query("""
        SELECT COUNT(r)
        FROM Rental r
        WHERE r.carId = :carId
        AND (r.status IS NULL OR
             UPPER(r.status) NOT IN ('CANCELLED', 'REJECTED', 'COMPLETED'))
        AND r.startDate < :endDate
        AND r.endDate > :startDate
        AND (:excludedRentalId IS NULL OR r.id <> :excludedRentalId)
    """)
    long countOverlappingBookings(
            @Param("carId") Long carId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("excludedRentalId") Long excludedRentalId
    );

    // Get the actual overlapping bookings for the calendar.
    @Query("""
        SELECT r
        FROM Rental r
        WHERE r.carId = :carId
        AND (r.status IS NULL OR
             UPPER(r.status) NOT IN ('CANCELLED', 'REJECTED', 'COMPLETED'))
        AND r.startDate < :endDate
        AND r.endDate > :startDate
        ORDER BY r.startDate
    """)
    List<Rental> findOverlappingBookings(
            @Param("carId") Long carId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
