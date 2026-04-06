package com.syncspace.backend.controller;

import com.syncspace.backend.model.Message;
import com.syncspace.backend.payload.response.ChatMessageResponse;
import com.syncspace.backend.repository.MessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/channels")
public class MessageController {

    @Autowired
    private MessageRepository messageRepository;

    @GetMapping("/{channelId}/messages")
    public ResponseEntity<List<ChatMessageResponse>> getChannelMessages(@PathVariable Long channelId) {
        List<Message> messages = messageRepository.findByChannelIdOrderByTimestampAsc(channelId);
        
        List<ChatMessageResponse> responses = messages.stream()
                .map(m -> new ChatMessageResponse(
                        m.getId(),
                        m.getContent(),
                        m.getSender().getUsername(),
                        m.getSender().getId(),
                        m.getChannel().getId(),
                        m.getChannel().getName(),
                        m.getFileMetadata(),
                        m.getTimestamp()
                ))
                .collect(Collectors.toList());

        return ResponseEntity.ok(responses);
    }
}
