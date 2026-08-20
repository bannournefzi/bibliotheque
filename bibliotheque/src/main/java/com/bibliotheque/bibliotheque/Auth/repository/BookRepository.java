package com.bibliotheque.bibliotheque.Auth.repository;

import com.bibliotheque.bibliotheque.Auth.entity.Book;
import com.bibliotheque.bibliotheque.Auth.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BookRepository extends JpaRepository<Book, Long> {

    Optional<Book> findByIsbn(String isbn);

    List<Book> findByTitleContainingIgnoreCase(String title);

    List<Book> findByCategory(Category category);

    @Query("SELECT b FROM Book b WHERE " +
            "(:search IS NULL OR LOWER(b.title) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "OR LOWER(b.author) LIKE LOWER(CONCAT('%', :search, '%'))) " +
            "AND (:category IS NULL OR b.category = :category)")
    List<Book> search(@Param("search") String search, @Param("category") Category category);
}