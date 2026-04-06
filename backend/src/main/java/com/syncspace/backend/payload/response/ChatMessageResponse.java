package com.syncspace.backend.payload.response;

import com.syncspace.backend.model.FileMetadata;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class ChatMessageResponse {
    private Long id;
    private String content;
    private String senderUsername;
    private Long senderId;
    private Long channelId;
    private String channelName;
    private FileMetadata file;
    private LocalDateTime timestamp;
}
