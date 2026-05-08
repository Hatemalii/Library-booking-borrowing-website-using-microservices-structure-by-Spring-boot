package com.lms.borrowing.controller;

import com.lms.borrowing.entity.Loan;
import com.lms.borrowing.service.BorrowService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/borrows")
public class BorrowController {

    private final BorrowService borrowService;

    public BorrowController(BorrowService borrowService) {
        this.borrowService = borrowService;
    }

    @PostMapping
    public Loan borrow(@RequestParam Long memberId,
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


}