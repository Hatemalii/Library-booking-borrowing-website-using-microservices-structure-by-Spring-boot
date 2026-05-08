package com.lms.borrowing.repository;

import com.lms.borrowing.entity.Loan;
import com.lms.borrowing.entity.LoanStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    List<Loan> findByDueDateBeforeAndStatus(LocalDate date, LoanStatus status);
}