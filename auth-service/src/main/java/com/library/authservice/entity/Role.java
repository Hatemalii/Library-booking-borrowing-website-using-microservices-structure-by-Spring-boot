package com.library.authservice.entity;

public enum Role {
    MEMBER,     // Regular user, look/borrow/buy.
    LIBRARIAN,  // Staff, manage catalog.
    ADMIN       // Staff, manage everything.
}