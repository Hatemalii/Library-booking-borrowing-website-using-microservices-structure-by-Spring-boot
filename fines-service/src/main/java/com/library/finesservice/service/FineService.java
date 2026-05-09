package com.library.finesservice.service;

import com.library.finesservice.client.NotificationClient;
import com.library.finesservice.client.NotificationRequest;
import com.library.finesservice.dto.FineRequest;
import com.library.finesservice.entity.Fine;
import com.library.finesservice.repository.FineRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FineService {

    private final FineRepository fineRepository;
    private final NotificationClient notificationClient;

    public void issueFine(FineRequest request) {
        Fine fine = new Fine();
        fine.setMemberId(request.getUserId());
        fine.setLoanId(request.getLoanId());
        fine.setAmount(request.getAmount());
        fine.setReason(request.getReason());
        fine.setIssuedDate(LocalDate.now());
        fine.setPaid(false);

        fineRepository.save(fine);

        notificationClient.sendNotification(NotificationRequest.builder()
                .userId(request.getUserId())
                .type("FINE_ISSUED")
                .title("New Fine Issued")
                .message("You have been issued a fine of $" + request.getAmount() + " for: " + request.getReason())
                .build());
    }

    public List<Fine> getMyFines(Long userId) {
        return fineRepository.findByMemberId(userId);
    }

    public List<Fine> getAllFines() {
        return fineRepository.findAll();
    }

    public Fine payFine(Long fineId, Long userId, String role) {
        Fine fine = fineRepository.findById(fineId)
                .orElseThrow(() -> new RuntimeException("Fine not found"));

        if (!role.equals("ADMIN") && !role.equals("LIBRARIAN") && !fine.getMemberId().equals(userId)) {
            throw new RuntimeException("Unauthorized: You can only pay your own fines.");
        }

        if (fine.isPaid()) {
            throw new RuntimeException("Fine is already paid");
        }

        fine.setPaid(true);
        fine.setPaidDate(LocalDate.now());

        Fine saved = fineRepository.save(fine);

        notificationClient.sendNotification(NotificationRequest.builder()
                .userId(fine.getMemberId())
                .type("FINE_PAID")
                .title("Fine Paid")
                .message("Your fine of $" + fine.getAmount() + " has been successfully paid.")
                .build());

        return saved;
    }
}
