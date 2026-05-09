package com.lms.borrowing.service;
import com.lms.borrowing.entity.Loan;
import com.lms.borrowing.entity.LoanStatus;
import com.lms.borrowing.repository.LoanRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

import com.lms.borrowing.client.AvailabilityResponse;
import com.lms.borrowing.client.CatalogClient;
import com.lms.borrowing.client.FinesClient;
import com.lms.borrowing.client.FineRequest;
import com.lms.borrowing.client.NotificationClient;
import com.lms.borrowing.client.NotificationRequest;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class BorrowService {

    private final LoanRepository loanRepository;
    private final CatalogClient catalogClient;
    private final NotificationClient notificationClient;
    private final FinesClient finesClient;

    public BorrowService(LoanRepository loanRepository, CatalogClient catalogClient, NotificationClient notificationClient, FinesClient finesClient) {
        this.loanRepository = loanRepository;
        this.catalogClient = catalogClient;
        this.notificationClient = notificationClient;
        this.finesClient = finesClient;
    }

    public Loan borrowBook(Long memberId, Long bookId) {
        AvailabilityResponse availability = catalogClient.checkAvailability(bookId);
        if (availability == null || !availability.isBorrowAvailable()) {
            throw new RuntimeException("Book is not available for borrowing");
        }

        Loan loan = new Loan();
        loan.setMemberId(memberId);
        loan.setBookId(bookId);
        loan.setBorrowDate(LocalDate.now());
        loan.setDueDate(LocalDate.now().plusDays(14)); // 2 weeks
        loan.setStatus(LoanStatus.ACTIVE);
        loan.setRenewed(false);

        Loan savedLoan = loanRepository.save(loan);

        catalogClient.updateBorrowStock(bookId, -1);

        notificationClient.sendNotification(NotificationRequest.builder()
                .userId(memberId)
                .type("BORROW_CONFIRMED")
                .title("Book Borrowed")
                .message("You have successfully borrowed book ID " + bookId + ". Due date: " + loan.getDueDate())
                .build());

        return savedLoan;
    }

    public Loan returnBook(Long loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new RuntimeException("Loan not found"));

        if (loan.getStatus() == LoanStatus.RETURNED) {
            throw new RuntimeException("Loan is already returned");
        }

        loan.setReturnDate(LocalDate.now());
        loan.setStatus(LoanStatus.RETURNED);

        if (loan.getReturnDate().isAfter(loan.getDueDate())) {
            long daysOverdue = ChronoUnit.DAYS.between(loan.getDueDate(), loan.getReturnDate());
            double fineAmount = daysOverdue * 5.0; // Assume $5 per day

            try {
                finesClient.issueFine(FineRequest.builder()
                        .userId(loan.getMemberId())
                        .loanId(loan.getId())
                        .amount(fineAmount)
                        .reason("Overdue by " + daysOverdue + " days")
                        .build());
            } catch (Exception e) {
                // Log and continue, fines-service might be down
                System.err.println("Failed to issue fine: " + e.getMessage());
            }
        }

        Loan savedLoan = loanRepository.save(loan);

        catalogClient.updateBorrowStock(loan.getBookId(), 1);

        notificationClient.sendNotification(NotificationRequest.builder()
                .userId(loan.getMemberId())
                .type("RETURN_CONFIRMED")
                .title("Book Returned")
                .message("You have successfully returned book ID " + loan.getBookId())
                .build());

        return savedLoan;
    }

    public Loan renewLoan(Long loanId) {

        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new RuntimeException("Loan not found"));

        if (loan.isRenewed()) {
            throw new RuntimeException("Loan already renewed once");
        }

        if (loan.getStatus() != LoanStatus.ACTIVE) {
            throw new RuntimeException("Cannot renew a non-active loan");
        }

        loan.setDueDate(loan.getDueDate().plusDays(7));
        loan.setRenewed(true);

        return loanRepository.save(loan);
    }

    public List<Loan> getMyLoans(Long userId) {
        return loanRepository.findByMemberId(userId);
    }

    public List<Loan> getAllLoans() {
        return loanRepository.findAll();
    }

    public List<Loan> getOverdueLoans() {
        return loanRepository.findByStatusAndDueDateBefore(LoanStatus.ACTIVE, LocalDate.now());
    }

}