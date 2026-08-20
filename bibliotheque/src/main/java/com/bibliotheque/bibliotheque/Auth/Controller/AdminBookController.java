package com.bibliotheque.bibliotheque.Auth.Controller;

import com.bibliotheque.bibliotheque.Auth.dto.BookResponse;
import com.bibliotheque.bibliotheque.Auth.dto.CreateBookRequest;
import com.bibliotheque.bibliotheque.Auth.dto.UpdateBookRequest;
import com.bibliotheque.bibliotheque.Auth.service.BookService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/books")
@RequiredArgsConstructor
public class AdminBookController {

    private final BookService bookService;

    @GetMapping
    public ResponseEntity<List<BookResponse>> getAllBooks() {
        return ResponseEntity.ok(bookService.getAllBooks());
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<BookResponse> createBook(
            @RequestPart("book") @Valid CreateBookRequest request,
            @RequestPart(value = "cover", required = false) MultipartFile cover
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookService.createBook(request, cover));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<BookResponse> updateBook(
            @PathVariable Long id,
            @RequestPart("book") @Valid UpdateBookRequest request,
            @RequestPart(value = "cover", required = false) MultipartFile cover
    ) {
        return ResponseEntity.ok(bookService.updateBook(id, request, cover));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteBook(@PathVariable Long id) {
        bookService.deleteBook(id);
        return ResponseEntity.ok(Map.of("message", "Livre supprimé avec succès."));
    }

    @PostMapping(value = "/{id}/cover", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<BookResponse> updateCover(
            @PathVariable Long id,
            @RequestPart("cover") MultipartFile cover
    ) {
        return ResponseEntity.ok(bookService.updateCover(id, cover));
    }
}