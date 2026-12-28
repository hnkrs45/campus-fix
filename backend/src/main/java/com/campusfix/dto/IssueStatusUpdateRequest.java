package com.campusfix.dto;

import com.campusfix.model.Status;
import jakarta.validation.constraints.NotNull;

public record IssueStatusUpdateRequest(
        @NotNull(message = "Status is required (OPEN, IN_PROGRESS, or RESOLVED)")
        Status status
) {
}
