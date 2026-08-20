package com.bibliotheque.bibliotheque.Auth.service;

import com.bibliotheque.bibliotheque.Auth.dto.BookResponse;
import com.bibliotheque.bibliotheque.Auth.dto.CreateBookRequest;
import com.bibliotheque.bibliotheque.Auth.dto.UpdateBookRequest;
import com.bibliotheque.bibliotheque.Auth.entity.Book;
import com.bibliotheque.bibliotheque.Auth.entity.Category;
import com.bibliotheque.bibliotheque.Auth.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BookService {

    private static final String UPLOAD_DIR = "uploads/books";

    private final BookRepository bookRepository;

    public List<BookResponse> getAllBooks() {
        return bookRepository.findAll(Sort.by("title")).stream()
                .map(this::toResponse)
                .toList();
    }

    public List<BookResponse> searchBooks(String search, Category category) {
        String term = (search == null || search.isBlank()) ? null : search.trim();
        if (term == null && category == null) {
            return getAllBooks();
        }
        return bookRepository.search(term, category).stream()
                .map(this::toResponse)
                .toList();
    }

    public BookResponse getBookById(Long id) {
        return toResponse(findBook(id));
    }

    public BookResponse createBook(CreateBookRequest request, MultipartFile cover) {
        ensureIsbnAvailable(request.getIsbn(), null);

        var book = Book.builder()
                .title(request.getTitle())
                .author(request.getAuthor())
                .isbn(request.getIsbn())
                .category(request.getCategory())
                .description(request.getDescription())
                .publicationYear(request.getPublicationYear())
                .publisher(request.getPublisher())
                .language(request.getLanguage())
                .pageCount(request.getPageCount())
                .quantity(request.getQuantity())
                .build();

        if (cover != null && !cover.isEmpty()) {
            book.setCoverImageUrl(storeCover(cover));
        }

        return toResponse(bookRepository.save(book));
    }

    public BookResponse updateBook(Long id, UpdateBookRequest request, MultipartFile cover) {
        Book book = findBook(id);
        ensureIsbnAvailable(request.getIsbn(), id);

        book.setTitle(request.getTitle());
        book.setAuthor(request.getAuthor());
        book.setIsbn(request.getIsbn());
        book.setCategory(request.getCategory());
        book.setDescription(request.getDescription());
        book.setPublicationYear(request.getPublicationYear());
        book.setPublisher(request.getPublisher());
        book.setLanguage(request.getLanguage());
        book.setPageCount(request.getPageCount());
        book.setQuantity(request.getQuantity());

        if (cover != null && !cover.isEmpty()) {
            deleteCoverIfExists(book);
            book.setCoverImageUrl(storeCover(cover));
        }

        return toResponse(bookRepository.save(book));
    }

    public BookResponse updateCover(Long id, MultipartFile cover) {
        Book book = findBook(id);
        deleteCoverIfExists(book);
        book.setCoverImageUrl(storeCover(cover));
        return toResponse(bookRepository.save(book));
    }

    public void deleteBook(Long id) {
        Book book = findBook(id);
        deleteCoverIfExists(book);
        bookRepository.delete(book);
    }

    private Book findBook(Long id) {
        return bookRepository.findById(id)
                .orElseThrow(() -> new IllegalStateException("Livre introuvable"));
    }

    private void ensureIsbnAvailable(String isbn, Long excludeId) {
        if (isbn == null || isbn.isBlank()) {
            return;
        }
        bookRepository.findByIsbn(isbn)
                .ifPresent(existing -> {
                    if (excludeId == null || !existing.getId().equals(excludeId)) {
                        throw new IllegalStateException("Un livre existe déjà avec cet ISBN");
                    }
                });
    }

    private String storeCover(MultipartFile file) {
        if (file.getContentType() == null || !file.getContentType().startsWith("image/")) {
            throw new IllegalStateException("Le fichier doit être une image (JPG, PNG, WebP, GIF…)");
        }

        try {
            String original = file.getOriginalFilename() == null ? "cover.jpg" : file.getOriginalFilename();
            String extension = original.contains(".")
                    ? original.substring(original.lastIndexOf('.'))
                    : ".jpg";
            String filename = UUID.randomUUID() + extension;

            Path dir = Paths.get(UPLOAD_DIR).toAbsolutePath().normalize();
            Files.createDirectories(dir);
            Files.copy(file.getInputStream(), dir.resolve(filename), StandardCopyOption.REPLACE_EXISTING);

            return "/uploads/books/" + filename;
        } catch (IOException e) {
            throw new IllegalStateException("Impossible d'enregistrer l'image de couverture");
        }
    }

    private void deleteCoverIfExists(Book book) {
        if (book.getCoverImageUrl() == null || !book.getCoverImageUrl().startsWith("/uploads/")) {
            return;
        }
        try {
            Path path = Paths.get("uploads", book.getCoverImageUrl().substring("/uploads/".length()));
            Files.deleteIfExists(path);
        } catch (IOException ignored) {
            // Fichier déjà supprimé ou inaccessible : on ne bloque pas la suppression du livre
        }
    }

    private BookResponse toResponse(Book book) {
        return BookResponse.builder()
                .id(book.getId())
                .title(book.getTitle())
                .author(book.getAuthor())
                .isbn(book.getIsbn())
                .category(book.getCategory())
                .description(book.getDescription())
                .publicationYear(book.getPublicationYear())
                .publisher(book.getPublisher())
                .language(book.getLanguage())
                .pageCount(book.getPageCount())
                .quantity(book.getQuantity())
                .coverImageUrl(book.getCoverImageUrl())
                .createdAt(book.getCreatedAt())
                .build();
    }
}