package com.syncspace.backend.controller;

import com.syncspace.backend.model.Channel;
import com.syncspace.backend.model.SyncDocument;
import com.syncspace.backend.payload.request.DocumentRequest;
import com.syncspace.backend.payload.response.DocumentResponse;
import com.syncspace.backend.repository.ChannelRepository;
import com.syncspace.backend.repository.SyncDocumentRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class DocumentController {

    @Autowired
    private SyncDocumentRepository documentRepository;

    @Autowired
    private ChannelRepository channelRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @GetMapping("/channels/{channelId}/documents")
    public List<DocumentResponse> getChannelDocuments(@PathVariable Long channelId) {
        return documentRepository.findByChannelIdOrderByLastModifiedDesc(channelId)
                .stream()
                .map(doc -> new DocumentResponse(
                        doc.getId(),
                        doc.getTitle(),
                        null, // Content hidden for list view to save bandwidth
                        doc.getLastModified(),
                        doc.getLastModifiedBy()
                ))
                .collect(Collectors.toList());
    }

    @PostMapping("/channels/{channelId}/documents")
    public ResponseEntity<DocumentResponse> createDocument(
            @PathVariable Long channelId,
            @Valid @RequestBody DocumentRequest request,
            Principal principal) {
        
        if (channelId == null) {
            throw new IllegalArgumentException("Channel ID must not be null");
        }

        Channel channel = channelRepository.findById(channelId)
                .orElseThrow(() -> new RuntimeException("Channel not found"));

        SyncDocument doc = new SyncDocument();
        doc.setTitle(request.getTitle());
        doc.setContent(request.getContent() != null ? request.getContent() : "");
        doc.setChannel(channel);
        doc.setLastModifiedBy(principal.getName());
        doc.setLastModified(LocalDateTime.now());

        SyncDocument saved = documentRepository.save(doc);

        return ResponseEntity.ok(new DocumentResponse(
                saved.getId(),
                saved.getTitle(),
                saved.getContent(),
                saved.getLastModified(),
                saved.getLastModifiedBy()
        ));
    }

    @GetMapping("/documents/{documentId}")
    public ResponseEntity<DocumentResponse> getDocument(@PathVariable Long documentId) {
        if (documentId == null) {
            throw new IllegalArgumentException("Document ID must not be null");
        }

        SyncDocument doc = documentRepository.findById(documentId)
                .orElseThrow(() -> new RuntimeException("Document not found"));

        return ResponseEntity.ok(new DocumentResponse(
                doc.getId(),
                doc.getTitle(),
                doc.getContent(),
                doc.getLastModified(),
                doc.getLastModifiedBy()
        ));
    }

    @PutMapping("/documents/{documentId}")
    public ResponseEntity<DocumentResponse> updateDocument(
            @PathVariable Long documentId,
            @Valid @RequestBody DocumentRequest request,
            Principal principal) {
        
        if (documentId == null) {
            throw new IllegalArgumentException("Document ID must not be null");
        }

        SyncDocument doc = documentRepository.findById(documentId)
                .orElseThrow(() -> new RuntimeException("Document not found"));

        doc.setTitle(request.getTitle());
        doc.setContent(request.getContent());
        doc.setLastModifiedBy(principal.getName());
        doc.setLastModified(LocalDateTime.now());

        SyncDocument saved = documentRepository.save(doc);

        // Notify other subscribers in the channel about the update
        messagingTemplate.convertAndSend(
                "/topic/channel/" + doc.getChannel().getId() + "/documents",
                "REFRESH" // Simple signal to tell observers to reload or just update
        );

        return ResponseEntity.ok(new DocumentResponse(
                saved.getId(),
                saved.getTitle(),
                saved.getContent(),
                saved.getLastModified(),
                saved.getLastModifiedBy()
        ));
    }
}
