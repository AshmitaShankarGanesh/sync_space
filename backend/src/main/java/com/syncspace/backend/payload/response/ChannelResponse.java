package com.syncspace.backend.payload.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class ChannelResponse {
    private Long id;
    private String name;
    private String description;
    private Long workspaceId;
}
