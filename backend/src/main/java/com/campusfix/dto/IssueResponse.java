package com.campusfix.dto;

import com.campusfix.model.Issue;
import com.campusfix.model.Priority;
import com.campusfix.model.Status;

import java.time.Instant;

public record IssueResponse(
        Long id,
        String title,
        String description,
        String category,
        Priority priority,
        Status status,
        Instant createdAt
) {
    public static IssueResponse from(Issue issue) {
        return new IssueResponse(
                issue.getId(),
                issue.getTitle(),
                issue.getDescription(),
                issue.getCategory(),
                issue.getPriority(),
                issue.getStatus(),
                issue.getCreatedAt()
        );
    }
}
