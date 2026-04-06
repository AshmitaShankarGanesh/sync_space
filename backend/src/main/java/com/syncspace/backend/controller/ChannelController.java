package com.syncspace.backend.controller;

import com.syncspace.backend.model.*;
import com.syncspace.backend.payload.request.ChannelRequest;
import com.syncspace.backend.payload.response.ChannelResponse;
import com.syncspace.backend.payload.response.MessageResponse;
import com.syncspace.backend.repository.ChannelRepository;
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
@RequestMapping("/api/workspaces/{workspaceId}/channels")
@Slf4j
public class ChannelController {

    @Autowired
    private ChannelRepository channelRepository;

    @Autowired
    private WorkspaceRepository workspaceRepository;

    @Autowired
    private WorkspaceMemberRepository workspaceMemberRepository;

    private boolean isUserParticipant(Long workspaceId, Long userId) {
        return workspaceMemberRepository.findByWorkspaceIdAndUserId(workspaceId, userId).isPresent();
    }

    private boolean isUserAdmin(Long workspaceId, Long userId) {
        Optional<WorkspaceMember> member = workspaceMemberRepository.findByWorkspaceIdAndUserId(workspaceId, userId);
        return member.isPresent() && member.get().getRole() == WorkspaceRole.ADMIN;
    }

    @PostMapping
    public ResponseEntity<?> createChannel(@PathVariable Long workspaceId, @Valid @RequestBody ChannelRequest request) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        if (!isUserParticipant(workspaceId, userDetails.getId())) {
            return ResponseEntity.status(403).body(new MessageResponse("Error: Unauthorized."));
        }
        
        if (!isUserAdmin(workspaceId, userDetails.getId())) {
             return ResponseEntity.status(403).body(new MessageResponse("Error: Only admins can create channels."));
        }

        Optional<Workspace> workspaceOptional = workspaceRepository.findById(workspaceId);
        if (workspaceOptional.isEmpty()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Workspace not found!"));
        }

        Channel channel = new Channel();
        channel.setName(request.getName());
        channel.setDescription(request.getDescription());
        channel.setWorkspace(workspaceOptional.get());

        Channel savedChannel = channelRepository.save(channel);
        log.info("Channel created successfully in DB with ID: {}, Workspace ID: {}", savedChannel.getId(), savedChannel.getWorkspace().getId());

        return ResponseEntity.ok(new ChannelResponse(
                savedChannel.getId(),
                savedChannel.getName(),
                savedChannel.getDescription(),
                savedChannel.getWorkspace().getId()
        ));
    }

    @GetMapping
    public ResponseEntity<?> getWorkspaceChannels(@PathVariable Long workspaceId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        if (!isUserParticipant(workspaceId, userDetails.getId())) {
            return ResponseEntity.status(403).body(new MessageResponse("Error: Unauthorized to view channels."));
        }

        List<Channel> channels = channelRepository.findByWorkspaceId(workspaceId);
        List<ChannelResponse> responses = channels.stream()
                .map(c -> new ChannelResponse(c.getId(), c.getName(), c.getDescription(), c.getWorkspace().getId()))
                .collect(Collectors.toList());

        return ResponseEntity.ok(responses);
    }
}
