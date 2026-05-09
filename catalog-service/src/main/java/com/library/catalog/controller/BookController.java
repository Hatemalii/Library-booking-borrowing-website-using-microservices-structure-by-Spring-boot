package com.library.catalog.controller;

import com.library.catalog.dto.BookRequestDTO;
import com.library.catalog.dto.AvailabilityResponse;
import com.library.catalog.dto.ExternalBookDTO;
import com.library.catalog.client.ExternalBookClient;
import com.library.catalog.model.Book;
import com.library.catalog.service.BookService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import java.util.List;

@RestController
@RequestMapping("/books")
@RequiredArgsConstructor
public class BookController {

    private final BookService bookService;
    private final ExternalBookClient externalBookClient;

    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @GetMapping("/lookup/{isbn}")
    public ResponseEntity<ExternalBookDTO> lookupBook(@PathVariable String isbn) {
        ExternalBookDTO externalBook = externalBookClient.fetchBookDetailsByIsbn(isbn);
        if (externalBook == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(externalBook);
    }


    @GetMapping
    public ResponseEntity<List<Book>> getBooks(
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String author,
            @RequestParam(required = false) String genre) {

        return ResponseEntity.ok(bookService.searchBooks(title, author, genre));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Book> getBookById(@PathVariable Long id) {
        return ResponseEntity.ok(bookService.getBookById(id));
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @PostMapping
    public ResponseEntity<Book> addBook(@RequestBody BookRequestDTO dto) {
        return ResponseEntity.ok(bookService.addBook(dto));
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @PutMapping("/{id}")
    public ResponseEntity<Book> updateBook(@PathVariable Long id,
                                           @RequestBody BookRequestDTO dto) {
        return ResponseEntity.ok(bookService.updateBook(id, dto));
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBook(@PathVariable Long id) {
        bookService.deleteBook(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/availability")
    public ResponseEntity<AvailabilityResponse> checkAvailability(@PathVariable Long id) {
        return ResponseEntity.ok(bookService.checkAvailability(id));
    }


    @PatchMapping("/{id}/borrow-stock")
    public ResponseEntity<Void> updateBorrowStock(@PathVariable Long id,
                                                  @RequestParam int delta) {
        bookService.updateBorrowStock(id, delta);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{id}/purchase-stock")
    public ResponseEntity<Void> updatePurchaseStock(@PathVariable Long id,
                                                    @RequestParam int delta) {
        bookService.updatePurchaseStock(id, delta);
        return ResponseEntity.ok().build();
    }
}