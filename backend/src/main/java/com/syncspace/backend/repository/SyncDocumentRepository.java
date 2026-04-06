package com.syncspace.backend.repository;

import com.syncspace.backend.model.SyncDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SyncDocumentRepository extends JpaRepository<SyncDocument, Long> {
    List<SyncDocument> findByChannelIdOrderByLastModifiedDesc(Long channelId);
}
