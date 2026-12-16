
package com.carrent.backend.service;

import com.carrent.backend.entity.Payment;
import com.carrent.backend.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;

    public PaymentService(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    // Get all payments
    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    // Get payment by ID
    public Payment getPaymentById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Payment not found with id: " + id
                ));
    }

    // Create payment
    public Payment createPayment(Payment payment) {
        return paymentRepository.save(payment);
    }

    // Update payment
    public Payment updatePayment(Long id, Payment updatedPayment) {
        Payment existingPayment = getPaymentById(id);

        existingPayment.setAmount(updatedPayment.getAmount());
        existingPayment.setMethod(updatedPayment.getMethod());
        existingPayment.setPaymentDate(updatedPayment.getPaymentDate());
        existingPayment.setStatus(updatedPayment.getStatus());
        existingPayment.setTransactionId(updatedPayment.getTransactionId());
        existingPayment.setRentalId(updatedPayment.getRentalId());

        return paymentRepository.save(existingPayment);
    }

    // Delete payment
    public void deletePayment(Long id) {
        Payment payment = getPaymentById(id);
        paymentRepository.delete(payment);
    }
}

