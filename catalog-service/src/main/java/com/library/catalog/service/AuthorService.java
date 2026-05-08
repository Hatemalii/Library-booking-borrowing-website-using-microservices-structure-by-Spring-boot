package com.library.catalog.service;

import com.library.catalog.model.Author;
import com.library.catalog.repository.AuthorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthorService {

    private final AuthorRepository authorRepository;

    // جيب كل المؤلفين
    public List<Author> getAllAuthors() {
        return authorRepository.findAll();
    }

    public Author getAuthorById(Long id) {
        return authorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Author not found"));
    }

    public Author addAuthor(Author author) {
        authorRepository.findByNameIgnoreCase(author.getName())
                .ifPresent(a -> { throw new RuntimeException("Author already exists"); });

        return authorRepository.save(author);
    }


    public Author updateAuthor(Long id, Author updated) {
        Author author = getAuthorById(id);
        author.setName(updated.getName());
        author.setBiography(updated.getBiography());
        return authorRepository.save(author);
    }


    public void deleteAuthor(Long id) {
        authorRepository.deleteById(id);
    }
}