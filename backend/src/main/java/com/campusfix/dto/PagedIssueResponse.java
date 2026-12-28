package com.campusfix.dto;

import java.util.List;

public record PagedIssueResponse(
        List<IssueResponse> items,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean hasNext,
        boolean hasPrevious
) {
}
