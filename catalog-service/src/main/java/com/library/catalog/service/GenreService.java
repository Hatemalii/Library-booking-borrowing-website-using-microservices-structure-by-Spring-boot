package com.library.catalog.service;

import com.library.catalog.model.Genre;
import com.library.catalog.repository.GenreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class GenreService {

    private final GenreRepository genreRepository;

    public List<Genre> getAllGenres() {
        return genreRepository.findAll();
    }

    public Genre getGenreById(Long id) {
        return genreRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Genre not found"));
    }

    public Genre addGenre(Genre genre) {
        genreRepository.findByNameIgnoreCase(genre.getName())
                .ifPresent(g -> { throw new RuntimeException("Genre already exists"); });

        return genreRepository.save(genre);
    }

    public Genre updateGenre(Long id, Genre updated) {
        Genre genre = getGenreById(id);
        genre.setName(updated.getName());
        return genreRepository.save(genre);
    }

    public void deleteGenre(Long id) {
        genreRepository.deleteById(id);
    }
}