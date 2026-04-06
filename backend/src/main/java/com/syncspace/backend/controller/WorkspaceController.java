package com.syncspace.backend.controller;

import com.syncspace.backend.model.*;
import com.syncspace.backend.payload.request.WorkspaceRequest;
import com.syncspace.backend.payload.response.MessageResponse;
import com.syncspace.backend.payload.response.WorkspaceResponse;
import com.syncspace.backend.repository.UserRepository;
import com.syncspace.backend.repository.WorkspaceMemberRepository;
import com.syncspace.backend.repository.WorkspaceRepository;
import com.syncspace.backend.security.services.UserDetailsImpl;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import lombok.extern.slf4j.Slf4j;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/workspaces")
@Slf4j
public class WorkspaceController {

    @Autowired
    private WorkspaceRepository workspaceRepository;

    @Autowired
    private WorkspaceMemberRepository workspaceMemberRepository;

    @Autowired
    private UserRepository userRepository;

    @PostMapping
    public ResponseEntity<?> createWorkspace(@Valid @RequestBody WorkspaceRequest request) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User currentUser = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new RuntimeException("Error: User is not found."));

        Workspace workspace = new Workspace();
        workspace.setName(request.getName());
        workspace.setDescription(request.getDescription());
        workspace.setOwner(currentUser);

        Workspace savedWorkspace = workspaceRepository.save(workspace);
        log.info("Workspace created successfully in DB with ID: {}, Owner ID: {}", savedWorkspace.getId(), savedWorkspace.getOwner().getId());

        WorkspaceMember member = new WorkspaceMember();
        member.setWorkspace(savedWorkspace);
        member.setUser(currentUser);
        member.setRole(WorkspaceRole.ADMIN);
        workspaceMemberRepository.save(member);

        return ResponseEntity.ok(new WorkspaceResponse(
                savedWorkspace.getId(),
                savedWorkspace.getName(),
                savedWorkspace.getDescription(),
                savedWorkspace.getOwner().getId(),
                WorkspaceRole.ADMIN.name()  // creator is always ADMIN
        ));
    }

    @GetMapping
    public ResponseEntity<List<WorkspaceResponse>> getUserWorkspaces() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        List<WorkspaceMember> memberships = workspaceMemberRepository.findByUserId(userDetails.getId());
        List<WorkspaceResponse> responses = memberships.stream().map(m -> {
            Workspace w = m.getWorkspace();
            return new WorkspaceResponse(
                    w.getId(),
                    w.getName(),
                    w.getDescription(),
                    w.getOwner().getId(),
                    m.getRole().name()  // current user's actual role in this workspace
            );
        }).collect(Collectors.toList());

        return ResponseEntity.ok(responses);
    }

    @PostMapping("/{id}/join")
    public ResponseEntity<?> joinWorkspace(@PathVariable Long id) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        Optional<Workspace> workspaceOptional = workspaceRepository.findById(id);
        if (workspaceOptional.isEmpty()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Workspace not found!"));
        }

        Workspace workspace = workspaceOptional.get();
        User currentUser = userRepository.findById(userDetails.getId()).get();

        if (workspaceMemberRepository.findByWorkspaceIdAndUserId(workspace.getId(), currentUser.getId()).isPresent()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: User is already a member of this workspace!"));
        }

        WorkspaceMember newMember = new WorkspaceMember();
        newMember.setWorkspace(workspace);
        newMember.setUser(currentUser);
        newMember.setRole(WorkspaceRole.VIEWER);
        workspaceMemberRepository.save(newMember);

        return ResponseEntity.ok(new MessageResponse("Joined workspace successfully!"));
    }
}
