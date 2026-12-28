package com.campusfix.service;

import com.campusfix.dto.IssueCreateRequest;
import com.campusfix.dto.IssueResponse;
import com.campusfix.dto.PagedIssueResponse;
import com.campusfix.exception.ResourceNotFoundException;
import com.campusfix.model.Issue;
import com.campusfix.model.Status;
import com.campusfix.repository.IssueRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Service
public class IssueService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "id", "title", "category", "priority", "status", "createdAt"
    );
    private static final int MAX_PAGE_SIZE = 100;

    private final IssueRepository issueRepository;

    public IssueService(IssueRepository issueRepository) {
        this.issueRepository = issueRepository;
    }

    @Transactional
    public IssueResponse createIssue(IssueCreateRequest request) {
        String trimmedTitle = request.title().trim();
        String trimmedDescription = request.description() == null ? "" : request.description().trim();
        String trimmedCategory = request.category().trim();

        Issue issue = new Issue(
                trimmedTitle,
                trimmedDescription,
                trimmedCategory,
                request.priority(),
                Status.OPEN
        );
        Issue saved = issueRepository.save(issue);
        return IssueResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public PagedIssueResponse listIssues(
            Status status,
            String category,
            String query,
            int page,
            int size,
            String sortBy,
            String sortDir
    ) {
        if (page < 0) {
            throw new IllegalArgumentException("Page index must be 0 or greater");
        }
        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new IllegalArgumentException("Page size must be between 1 and " + MAX_PAGE_SIZE);
        }
        if (!ALLOWED_SORT_FIELDS.contains(sortBy)) {
            throw new IllegalArgumentException("Invalid sortBy field '" + sortBy
                    + "'. Allowed fields: " + String.join(", ", ALLOWED_SORT_FIELDS));
        }

        Sort.Direction direction;
        if ("asc".equalsIgnoreCase(sortDir)) {
            direction = Sort.Direction.ASC;
        } else if ("desc".equalsIgnoreCase(sortDir)) {
            direction = Sort.Direction.DESC;
        } else {
            throw new IllegalArgumentException("Invalid sortDir '" + sortDir + "'. Allowed values: asc, desc");
        }

        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));
        Specification<Issue> spec = buildSpecification(status, category, query);
        Page<Issue> result = issueRepository.findAll(spec, pageable);

        List<IssueResponse> items = result.getContent().stream()
                .map(IssueResponse::from)
                .toList();

        return new PagedIssueResponse(
                items,
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages(),
                result.hasNext(),
                result.hasPrevious()
        );
    }

    @Transactional(readOnly = true)
    public IssueResponse getIssueById(Long id) {
        Issue issue = issueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found with id " + id));
        return IssueResponse.from(issue);
    }

    @Transactional
    public IssueResponse updateIssueStatus(Long id, Status newStatus) {
        Issue issue = issueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found with id " + id));
        issue.setStatus(newStatus);
        Issue saved = issueRepository.save(issue);
        return IssueResponse.from(saved);
    }

    @Transactional
    public void deleteIssue(Long id) {
        if (!issueRepository.existsById(id)) {
            throw new ResourceNotFoundException("Issue not found with id " + id);
        }
        issueRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<String> getCategories() {
        return issueRepository.findDistinctCategories();
    }

    private Specification<Issue> buildSpecification(Status status, String category, String query) {
        return (root, criteriaQuery, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (category != null && !category.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("category")), category.trim().toLowerCase()));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.trim().toLowerCase() + "%";
                Predicate titleMatch = cb.like(cb.lower(root.get("title")), pattern);
                Predicate descriptionMatch = cb.like(cb.lower(root.get("description")), pattern);
                predicates.add(cb.or(titleMatch, descriptionMatch));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
