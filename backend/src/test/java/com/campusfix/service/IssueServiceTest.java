package com.campusfix.service;

import com.campusfix.dto.IssueCreateRequest;
import com.campusfix.dto.IssueResponse;
import com.campusfix.dto.PagedIssueResponse;
import com.campusfix.exception.ResourceNotFoundException;
import com.campusfix.model.Issue;
import com.campusfix.model.Priority;
import com.campusfix.model.Status;
import com.campusfix.repository.IssueRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class IssueServiceTest {

    @Mock
    private IssueRepository issueRepository;

    @InjectMocks
    private IssueService issueService;

    @Test
    void createIssueTrimsFieldsAndDefaultsStatusToOpen() {
        IssueCreateRequest request = new IssueCreateRequest(
                "  Broken fan  ",
                "  Ceiling fan in Room 101 not spinning  ",
                "  Electrical  ",
                Priority.HIGH
        );

        when(issueRepository.save(any(Issue.class))).thenAnswer(invocation -> {
            Issue saved = invocation.getArgument(0);
            saved.setId(42L);
            saved.setCreatedAt(Instant.parse("2026-12-28T10:00:00Z"));
            return saved;
        });

        IssueResponse response = issueService.createIssue(request);

        assertThat(response.id()).isEqualTo(42L);
        assertThat(response.title()).isEqualTo("Broken fan");
        assertThat(response.description()).isEqualTo("Ceiling fan in Room 101 not spinning");
        assertThat(response.category()).isEqualTo("Electrical");
        assertThat(response.priority()).isEqualTo(Priority.HIGH);
        assertThat(response.status()).isEqualTo(Status.OPEN);
    }

    @Test
    @SuppressWarnings("unchecked")
    void listIssuesReturnsEmptyPageWhenNoItemsExist() {
        Page<Issue> emptyPage = Page.empty(org.springframework.data.domain.PageRequest.of(0, 6));
        when(issueRepository.findAll(any(Specification.class), any(Pageable.class)))
                .thenReturn(emptyPage);

        PagedIssueResponse result = issueService.listIssues(null, null, null, 0, 6, "createdAt", "desc");

        assertThat(result.items()).isEmpty();
        assertThat(result.totalElements()).isZero();
        assertThat(result.totalPages()).isZero();
        assertThat(result.hasNext()).isFalse();
        assertThat(result.hasPrevious()).isFalse();
    }

    @Test
    @SuppressWarnings("unchecked")
    void listIssuesReturnsMappedPage() {
        Issue issue = new Issue("Wi-Fi down", "No signal", "IT / Network", Priority.HIGH, Status.OPEN);
        issue.setId(1L);
        issue.setCreatedAt(Instant.now());
        when(issueRepository.findAll(any(Specification.class), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(issue)));

        PagedIssueResponse result = issueService.listIssues(Status.OPEN, "IT / Network", "wi-fi", 0, 6, "createdAt", "desc");

        assertThat(result.items()).hasSize(1);
        assertThat(result.items().get(0).title()).isEqualTo("Wi-Fi down");
        assertThat(result.totalElements()).isEqualTo(1);
    }

    @Test
    void listIssuesRejectsUnknownSortField() {
        assertThatThrownBy(() -> issueService.listIssues(null, null, null, 0, 6, "password", "desc"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Invalid sortBy field");
    }

    @Test
    void getIssueByIdThrowsNotFoundWhenMissing() {
        when(issueRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> issueService.getIssueById(999L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("999");
    }

    @Test
    void updateIssueStatusPersistsNewStatus() {
        Issue existing = new Issue("Leaky pipe", "Drip", "Plumbing", Priority.MEDIUM, Status.OPEN);
        existing.setId(5L);
        existing.setCreatedAt(Instant.now());

        when(issueRepository.findById(5L)).thenReturn(Optional.of(existing));
        when(issueRepository.save(existing)).thenReturn(existing);

        IssueResponse updated = issueService.updateIssueStatus(5L, Status.RESOLVED);

        assertThat(updated.status()).isEqualTo(Status.RESOLVED);
        verify(issueRepository).save(existing);
    }

    @Test
    void deleteIssueThrowsNotFoundWhenMissing() {
        when(issueRepository.existsById(77L)).thenReturn(false);

        assertThatThrownBy(() -> issueService.deleteIssue(77L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("77");
    }

    @Test
    void deleteIssueRemovesExistingRecord() {
        when(issueRepository.existsById(7L)).thenReturn(true);

        issueService.deleteIssue(7L);

        verify(issueRepository).deleteById(7L);
    }
}
