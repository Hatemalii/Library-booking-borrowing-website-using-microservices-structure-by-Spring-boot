package com.library.catalog.repository;

import com.library.catalog.model.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookRepository extends JpaRepository<Book, Long> {


    List<Book> findByTitleContainingIgnoreCase(String title);

    List<Book> findByAuthor_NameContainingIgnoreCase(String authorName);

    List<Book> findByGenres_NameIgnoreCase(String genreName);


    Optional<Book> findByIsbn(String isbn);
}