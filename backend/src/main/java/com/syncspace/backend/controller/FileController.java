package com.syncspace.backend.controller;

import com.syncspace.backend.model.FileMetadata;
import com.syncspace.backend.repository.FileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private final Path root = Paths.get("./uploads");

    @Autowired
    private FileRepository fileRepository;

    private static final List<String> ALLOWED_TYPES = Arrays.asList(
            "image/png", "image/jpeg", "image/jpg", "image/webp", "image/gif", "application/pdf", "application/zip"
    );

    private static final long MAX_SIZE = 10 * 1024 * 1024; // 10MB

    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(@RequestParam("file") MultipartFile file) {
        String contentType = file.getContentType();
        System.out.println("[FileController] Received upload request. Type: " + contentType + ", Size: " + file.getSize());

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body("File is empty");
        }

        if (file.getSize() > MAX_SIZE) {
            return ResponseEntity.badRequest().body("File size exceeds 10MB limit");
        }

        if (contentType == null || !ALLOWED_TYPES.contains(contentType)) {
            return ResponseEntity.badRequest().body("Forbidden file type: " + contentType);
        }

        try {
            // Create directory if it doesn't exist (failsafe)
            if (!Files.exists(root)) {
                Files.createDirectories(root);
            }

            String originalName = file.getOriginalFilename();
            String fileName = UUID.randomUUID().toString() + "_" + originalName;
            Path filePath = root.resolve(fileName);

            Files.copy(file.getInputStream(), filePath);

            FileMetadata metadata = new FileMetadata();
            metadata.setOriginalName(originalName);
            metadata.setContentType(contentType);
            metadata.setSize(file.getSize());
            metadata.setFilePath(filePath.toString());
            // Construct public URL - assuming backend runs on :8080
            metadata.setUrl("http://localhost:8080/uploads/" + fileName);

            FileMetadata saved = fileRepository.save(metadata);
            return ResponseEntity.ok(saved);

        } catch (IOException e) {
            return ResponseEntity.status(500).body("Could not upload file: " + e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Resource> downloadFile(@PathVariable Long id) {
        if (id == null) {
            throw new IllegalArgumentException("File ID must not be null");
        }

        FileMetadata metadata = fileRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("File not found"));

        try {
            String filePathString = metadata.getFilePath();
            if (filePathString == null) {
                throw new RuntimeException("File path is missing in metadata");
            }
            
            Path file = Paths.get(filePathString);
            java.net.URI fileUri = file.toUri();
            
            Resource resource = new UrlResource(fileUri);

            if (resource.exists() || resource.isReadable()) {
                String originalName = metadata.getOriginalName();
                String contentType = metadata.getContentType();
                
                return ResponseEntity.ok()
                        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + (originalName != null ? originalName : "file") + "\"")
                        .contentType(MediaType.parseMediaType(contentType != null ? contentType : "application/octet-stream"))
                        .body(resource);
            } else {
                throw new RuntimeException("Could not read file");
            }
        } catch (Exception e) {
            throw new RuntimeException("Error: " + e.getMessage());
        }
    }
}
