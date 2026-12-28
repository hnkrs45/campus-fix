package com.campusfix.controller;

import com.campusfix.dto.IssueCreateRequest;
import com.campusfix.dto.IssueResponse;
import com.campusfix.dto.IssueStatusUpdateRequest;
import com.campusfix.dto.PagedIssueResponse;
import com.campusfix.model.Status;
import com.campusfix.service.IssueService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/issues")
@Tag(name = "Issues", description = "Campus facilities issue tracking endpoints")
public class IssueController {

    private final IssueService issueService;

    public IssueController(IssueService issueService) {
        this.issueService = issueService;
    }

    @PostMapping
    @Operation(summary = "Create a new issue")
    public ResponseEntity<IssueResponse> createIssue(@Valid @RequestBody IssueCreateRequest request) {
        IssueResponse created = issueService.createIssue(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(created.id())
                .toUri();
        return ResponseEntity.created(location).body(created);
    }

    @GetMapping
    @Operation(summary = "List issues with optional filters, search, sorting, and pagination")
    public ResponseEntity<PagedIssueResponse> listIssues(
            @Parameter(description = "Filter by status (OPEN, IN_PROGRESS, RESOLVED)")
            @RequestParam(required = false) Status status,
            @Parameter(description = "Filter by category (case-insensitive)")
            @RequestParam(required = false) String category,
            @Parameter(description = "Search keyword matched case-insensitively against title and description")
            @RequestParam(required = false) String q,
            @Parameter(description = "Zero-based page index")
            @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size (1-100)")
            @RequestParam(defaultValue = "6") int size,
            @Parameter(description = "Sort field (id, title, category, priority, status, createdAt)")
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Sort direction (asc, desc)")
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        return ResponseEntity.ok(issueService.listIssues(status, category, q, page, size, sortBy, sortDir));
    }

    @GetMapping("/categories")
    @Operation(summary = "List distinct issue categories")
    public ResponseEntity<List<String>> listCategories() {
        return ResponseEntity.ok(issueService.getCategories());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Fetch a single issue by id")
    public ResponseEntity<IssueResponse> getIssueById(@PathVariable Long id) {
        return ResponseEntity.ok(issueService.getIssueById(id));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update the status of an issue")
    public ResponseEntity<IssueResponse> updateIssueStatus(
            @PathVariable Long id,
            @Valid @RequestBody IssueStatusUpdateRequest request
    ) {
        return ResponseEntity.ok(issueService.updateIssueStatus(id, request.status()));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete an issue by id")
    public ResponseEntity<Void> deleteIssue(@PathVariable Long id) {
        issueService.deleteIssue(id);
        return ResponseEntity.noContent().build();
    }
}
