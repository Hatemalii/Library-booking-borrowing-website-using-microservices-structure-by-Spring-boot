package com.library.catalog.specification;

import com.library.catalog.model.Book;
import com.library.catalog.model.Author;
import com.library.catalog.model.Genre;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public class BookSearchSpec {

    public static Specification<Book> search(String title, String authorName, String genreName) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (title != null && !title.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("title")), "%" + title.toLowerCase() + "%"));
            }

            if (authorName != null && !authorName.isBlank()) {
                Join<Book, Author> authorJoin = root.join("author");
                predicates.add(cb.like(cb.lower(authorJoin.get("name")), "%" + authorName.toLowerCase() + "%"));
            }

            if (genreName != null && !genreName.isBlank()) {
                Join<Book, Genre> genreJoin = root.join("genres");
                predicates.add(cb.equal(cb.lower(genreJoin.get("name")), genreName.toLowerCase()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
