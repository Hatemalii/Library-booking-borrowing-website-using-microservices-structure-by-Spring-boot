package com.lms.borrowing.scheduler;


import com.lms.borrowing.entity.Loan;
import com.lms.borrowing.entity.LoanStatus;
import com.lms.borrowing.repository.LoanRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class DueDateScheduler {

    private final LoanRepository loanRepository;

    public DueDateScheduler(LoanRepository loanRepository) {
        this.loanRepository = loanRepository;
    }

    // ⏰ كل دقيقة (للاختبار)
    @Scheduled(fixedRate = 60000)
    public void checkOverdueLoans() {

        List<Loan> overdueLoans =
                loanRepository.findByDueDateBeforeAndStatus(
                        LocalDate.now(),
                        LoanStatus.ACTIVE
                );

        for (Loan loan : overdueLoans) {
            loan.setStatus(LoanStatus.OVERDUE);
            loanRepository.save(loan);

            System.out.println("Loan marked OVERDUE: " + loan.getId());

            // لاحقًا: notification service هنا
        }
    }
}