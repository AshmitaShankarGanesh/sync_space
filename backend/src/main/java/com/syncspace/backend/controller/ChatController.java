package com.syncspace.backend.controller;

import com.syncspace.backend.model.Channel;
import com.syncspace.backend.model.Message;
import com.syncspace.backend.model.User;
import com.syncspace.backend.model.FileMetadata;
import com.syncspace.backend.payload.request.ChatMessageRequest;
import com.syncspace.backend.payload.response.ChatMessageResponse;
import com.syncspace.backend.repository.ChannelRepository;
import com.syncspace.backend.repository.FileRepository;
import com.syncspace.backend.repository.MessageRepository;
import com.syncspace.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
public class ChatController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private ChannelRepository channelRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FileRepository fileRepository;

    @MessageMapping("/chat.sendMessage")
    public void sendMessage(@Payload ChatMessageRequest request, Principal principal) {
        Long channelId = request.getChannelId();
        if (channelId == null) {
            throw new IllegalArgumentException("Channel ID must not be null");
        }

        // Resolve user from STOMP principal (username set by JWT handshake)
        User sender = userRepository.findByUsername(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found: " + principal.getName()));

        Channel channel = channelRepository.findById(channelId)
                .orElseThrow(() -> new RuntimeException("Channel not found: " + channelId));

        FileMetadata file = null;
        Long fileId = request.getFileId();
        if (fileId != null) {
            file = fileRepository.findById(fileId).orElse(null);
        }

        // Persist
        Message message = new Message();
        message.setContent(request.getContent());
        message.setSender(sender);
        message.setChannel(channel);
        message.setFileMetadata(file);
        Message saved = messageRepository.save(message);

        // Broadcast to all subscribers on this channel's topic
        ChatMessageResponse response = new ChatMessageResponse(
                saved.getId(),
                saved.getContent(),
                sender.getUsername(),
                sender.getId(),
                channel.getId(),
                channel.getName(),
                file,
                saved.getTimestamp()
        );

        messagingTemplate.convertAndSend("/topic/channel/" + channel.getId(), response);

        // Also broadcast to a workspace-wide notification topic
        if (channel.getWorkspace() != null) {
            messagingTemplate.convertAndSend(
                "/topic/workspace/" + channel.getWorkspace().getId() + "/notifications",
                response
            );
        }
    }
}
