package com.syncspace.backend.payload.request;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ChatMessageRequest {
    private String content;
    private Long channelId;
    private Long fileId;
}
