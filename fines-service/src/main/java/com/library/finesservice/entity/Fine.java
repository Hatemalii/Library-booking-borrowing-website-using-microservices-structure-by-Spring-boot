package com.library.finesservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Entity
@Table(name = "fines")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Fine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long memberId;

    @Column(nullable = false)
    private Long loanId;

    @Column(nullable = false)
    private Double amount;

    @Column(nullable = false)
    private String reason;

    @Column(nullable = false)
    private LocalDate issuedDate;

    @Column(nullable = false)
    private boolean paid = false;

    private LocalDate paidDate;
}
