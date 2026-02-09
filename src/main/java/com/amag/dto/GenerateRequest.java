package com.amag.dto;

import com.amag.model.Platform;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GenerateRequest {

    @NotBlank(message = "Project name is required")
    private String name;

    @NotBlank(message = "Prompt is required")
    private String prompt;

    @NotNull(message = "Platform is required")
    private Platform platform;
}
