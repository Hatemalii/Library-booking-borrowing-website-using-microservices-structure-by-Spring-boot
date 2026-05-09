package com.library.catalog.service;

import com.library.catalog.model.Author;
import com.library.catalog.dto.BookRequestDTO;
import com.library.catalog.dto.AvailabilityResponse;
import com.library.catalog.model.Book;
import com.library.catalog.model.Genre;
import com.library.catalog.repository.AuthorRepository;
import com.library.catalog.repository.BookRepository;
import com.library.catalog.repository.GenreRepository;
import com.library.catalog.specification.BookSearchSpec;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookService {

    private final BookRepository bookRepository;
    private final AuthorRepository authorRepository;
    private final GenreRepository genreRepository;

    public List<Book> getAllBooks() {
        return bookRepository.findAll();
    }

    public Book getBookById(Long id) {
        return bookRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Book not found"));
    }

    public Book addBook(BookRequestDTO dto) {

        bookRepository.findByIsbn(dto.getIsbn())
                .ifPresent(b -> { throw new RuntimeException("ISBN already exists"); });

        Author author = authorRepository.findByNameIgnoreCase(dto.getAuthorName())
                .orElseGet(() -> {
                    Author newAuthor = new Author();
                    newAuthor.setName(dto.getAuthorName());
                    return authorRepository.save(newAuthor);
                });

        List<Genre> genres = dto.getGenreNames().stream()
                .map(name -> genreRepository.findByNameIgnoreCase(name)
                        .orElseGet(() -> {
                            Genre newGenre = new Genre();
                            newGenre.setName(name);
                            return genreRepository.save(newGenre);
                        }))
                .collect(java.util.stream.Collectors.toList());


        Book book = new Book();
        book.setTitle(dto.getTitle());
        book.setIsbn(dto.getIsbn());
        book.setDescription(dto.getDescription());
        book.setCoverUrl(dto.getCoverUrl());
        book.setBorrowStock(dto.getBorrowStock());
        book.setPurchaseStock(dto.getPurchaseStock());
        book.setPrice(dto.getPrice());
        book.setAuthor(author);
        book.setGenres(genres);

        return bookRepository.save(book);
    }


    public Book updateBook(Long id, BookRequestDTO dto) {

        Book book = getBookById(id);

        Author author = authorRepository.findByNameIgnoreCase(dto.getAuthorName())
                .orElseGet(() -> {
                    Author newAuthor = new Author();
                    newAuthor.setName(dto.getAuthorName());
                    return authorRepository.save(newAuthor);
                });

        List<Genre> genres = dto.getGenreNames().stream()
                .map(name -> genreRepository.findByNameIgnoreCase(name)
                        .orElseGet(() -> {
                            Genre newGenre = new Genre();
                            newGenre.setName(name);
                            return genreRepository.save(newGenre);
                        }))
                .collect(java.util.stream.Collectors.toList());

        book.setTitle(dto.getTitle());
        book.setIsbn(dto.getIsbn());
        book.setDescription(dto.getDescription());
        book.setCoverUrl(dto.getCoverUrl());
        book.setBorrowStock(dto.getBorrowStock());
        book.setPurchaseStock(dto.getPurchaseStock());
        book.setPrice(dto.getPrice());
        book.setAuthor(author);
        book.setGenres(genres);

        return bookRepository.save(book);
    }


    public void deleteBook(Long id) {
        bookRepository.deleteById(id);
    }


    public List<Book> searchBooks(String title, String authorName, String genreName) {
        return bookRepository.findAll(BookSearchSpec.search(title, authorName, genreName));
    }

    public AvailabilityResponse checkAvailability(Long bookId) {
        Book book = getBookById(bookId);
        return new AvailabilityResponse(
                book.getBorrowStock() > 0,
                book.getPurchaseStock() > 0,
                book.getPrice()
        );
    }

    public void updateBorrowStock(Long bookId, int delta) {
        Book book = getBookById(bookId);

        int newStock = book.getBorrowStock() + delta;
        if (newStock < 0) {
            throw new RuntimeException("Not enough borrow stock");
        }

        book.setBorrowStock(newStock);
        bookRepository.save(book);
    }

    public void updatePurchaseStock(Long bookId, int delta) {
        Book book = getBookById(bookId);

        int newStock = book.getPurchaseStock() + delta;
        if (newStock < 0) {
            throw new RuntimeException("Not enough purchase stock");
        }

        book.setPurchaseStock(newStock);
        bookRepository.save(book);
    }
}