package com.syncspace.backend.payload.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class DocumentResponse {
    private Long id;
    private String title;
    private String content;
    private LocalDateTime lastModified;
    private String lastModifiedBy;
}
