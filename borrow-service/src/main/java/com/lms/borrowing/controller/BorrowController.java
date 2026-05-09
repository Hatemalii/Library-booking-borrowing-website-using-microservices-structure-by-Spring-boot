package com.lms.borrowing.controller;

import com.lms.borrowing.entity.Loan;
import com.lms.borrowing.service.BorrowService;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import java.util.List;

@RestController
@RequestMapping("/borrows")
public class BorrowController {

    private final BorrowService borrowService;

    public BorrowController(BorrowService borrowService) {
        this.borrowService = borrowService;
    }

    @PostMapping
    public Loan borrow(@RequestHeader("X-User-Id") Long memberId,
                       @RequestParam Long bookId) {
        return borrowService.borrowBook(memberId, bookId);
    }

    @PostMapping("/{loanId}/return")
    public Loan returnBook(@PathVariable Long loanId) {
        return borrowService.returnBook(loanId);
    }

    @PostMapping("/{loanId}/renew")
    public Loan renew(@PathVariable Long loanId) {
        return borrowService.renewLoan(loanId);
    }

    @GetMapping("/me")
    public List<Loan> getMyLoans(@RequestHeader("X-User-Id") Long userId) {
        return borrowService.getMyLoans(userId);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @GetMapping
    public List<Loan> getAllLoans() {
        return borrowService.getAllLoans();
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @GetMapping("/overdue")
    public List<Loan> getOverdueLoans() {
        return borrowService.getOverdueLoans();
    }


}