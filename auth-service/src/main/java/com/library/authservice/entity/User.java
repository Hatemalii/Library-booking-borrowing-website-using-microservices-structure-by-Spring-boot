package com.library.authservice.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;                  // BCrypt hash.

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @Column(nullable = false)
    private boolean isActive;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist   // @PrePersist runs automatically just before Hibernate
    protected void onCreate() {   // inserts a new row. Sets defaults so the
        this.createdAt = LocalDateTime.now();  // caller doesn't have to remember to set them.
        if (this.role == null) this.role = Role.MEMBER;
        this.isActive = true;
    }
}