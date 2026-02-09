package com.amag.service;

import com.amag.dto.FeatureRequest;
import com.amag.dto.FixRequest;
import com.amag.dto.GenerateRequest;
import com.amag.dto.ProjectResponse;
import com.amag.exception.ProjectNotFoundException;
import com.amag.model.Project;
import com.amag.model.ProjectStatus;
import com.amag.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final GeminiService geminiService;

    @Value("${amag.projects-dir:./generated-projects}")
    private String projectsDir;

    @Transactional
    public ProjectResponse createProject(GenerateRequest request) {
        log.info("Creating project: {} for platform: {}", request.getName(), request.getPlatform());

        Project project = Project.builder()
                .name(request.getName())
                .prompt(request.getPrompt())
                .platform(request.getPlatform())
                .description("Generated from prompt: " + request.getPrompt())
                .status(ProjectStatus.PENDING)
                .build();

        project = projectRepository.save(project);

        // TODO: Trigger async generation via Gemini
        // For now, just mark as completed
        project.setStatus(ProjectStatus.COMPLETED);
        project = projectRepository.save(project);

        return ProjectResponse.from(project);
    }

    public ProjectResponse getProject(UUID id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ProjectNotFoundException(id));
        return ProjectResponse.from(project);
    }

    public List<ProjectResponse> getAllProjects() {
        return projectRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(ProjectResponse::from)
                .toList();
    }

    @Transactional
    public ProjectResponse addFeature(UUID id, FeatureRequest request) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ProjectNotFoundException(id));

        log.info("Adding feature to project {}: {}", id, request.getPrompt());

        // TODO: Implement actual feature addition via Gemini
        project.setStatus(ProjectStatus.COMPLETED);
        project = projectRepository.save(project);

        return ProjectResponse.from(project);
    }

    @Transactional
    public ProjectResponse fixBug(UUID id, FixRequest request) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ProjectNotFoundException(id));

        log.info("Fixing bug in project {}: {}", id, request.getBugDescription());

        // TODO: Implement actual bug fix via Gemini
        project.setStatus(ProjectStatus.COMPLETED);
        project = projectRepository.save(project);

        return ProjectResponse.from(project);
    }
}
