package com.amag.controller;

import com.amag.dto.FeatureRequest;
import com.amag.dto.FixRequest;
import com.amag.dto.GenerateRequest;
import com.amag.dto.ProjectResponse;
import com.amag.service.ProjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @PostMapping
    public ResponseEntity<ProjectResponse> createProject(@Valid @RequestBody GenerateRequest request) {
        ProjectResponse response = projectService.createProject(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<ProjectResponse>> getAllProjects() {
        return ResponseEntity.ok(projectService.getAllProjects());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectResponse> getProject(@PathVariable UUID id) {
        return ResponseEntity.ok(projectService.getProject(id));
    }

    @PostMapping("/{id}/features")
    public ResponseEntity<ProjectResponse> addFeature(
            @PathVariable UUID id,
            @Valid @RequestBody FeatureRequest request) {
        return ResponseEntity.ok(projectService.addFeature(id, request));
    }

    @PostMapping("/{id}/fix")
    public ResponseEntity<ProjectResponse> fixBug(
            @PathVariable UUID id,
            @Valid @RequestBody FixRequest request) {
        return ResponseEntity.ok(projectService.fixBug(id, request));
    }
}
