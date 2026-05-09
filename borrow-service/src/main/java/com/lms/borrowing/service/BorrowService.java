package com.lms.borrowing.service;
import com.lms.borrowing.entity.Loan;
import com.lms.borrowing.entity.LoanStatus;
import com.lms.borrowing.repository.LoanRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
public class BorrowService {

    private final LoanRepository loanRepository;

    public BorrowService(LoanRepository loanRepository) {
        this.loanRepository = loanRepository;
    }

    public Loan borrowBook(Long memberId, Long bookId) {

        Loan loan = new Loan();

        loan.setMemberId(memberId);
        loan.setBookId(bookId);
        loan.setBorrowDate(LocalDate.now());
        loan.setDueDate(LocalDate.now().plusDays(14)); // 2 weeks
        loan.setStatus(LoanStatus.ACTIVE);
        loan.setRenewed(false);

        return loanRepository.save(loan);
    }

    public Loan returnBook(Long loanId) {

        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new RuntimeException("Loan not found"));

        loan.setReturnDate(LocalDate.now());
        loan.setStatus(LoanStatus.RETURNED);

        return loanRepository.save(loan);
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

        loan.setDueDate(loan.getDueDate().plusDays(7)); // تمديد أسبوع
        loan.setRenewed(true);

        return loanRepository.save(loan);
    }

}