package com.syncspace.backend.payload.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DocumentRequest {
    @NotBlank
    private String title;
    private String content;
}
