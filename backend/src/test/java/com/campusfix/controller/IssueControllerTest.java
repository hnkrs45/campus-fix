package com.campusfix.controller;

import com.campusfix.dto.IssueResponse;
import com.campusfix.dto.PagedIssueResponse;
import com.campusfix.exception.ResourceNotFoundException;
import com.campusfix.model.Priority;
import com.campusfix.model.Status;
import com.campusfix.service.IssueService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(IssueController.class)
class IssueControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private IssueService issueService;

    @Test
    void createIssueReturns201WithLocationHeader() throws Exception {
        IssueResponse created = new IssueResponse(
                10L, "AC broken", "Room 202 warm", "HVAC",
                Priority.HIGH, Status.OPEN, Instant.parse("2026-12-28T12:00:00Z")
        );
        when(issueService.createIssue(any())).thenReturn(created);

        String body = """
                {
                  "title": "AC broken",
                  "description": "Room 202 warm",
                  "category": "HVAC",
                  "priority": "HIGH"
                }
                """;

        mockMvc.perform(post("/api/issues")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "http://localhost/api/issues/10"))
                .andExpect(jsonPath("$.id").value(10))
                .andExpect(jsonPath("$.status").value("OPEN"));
    }

    @Test
    void createIssueRejectsBlankTitleWith400() throws Exception {
        String body = """
                {
                  "title": "   ",
                  "description": "Valid description",
                  "category": "HVAC",
                  "priority": "LOW"
                }
                """;

        mockMvc.perform(post("/api/issues")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Bad Request"))
                .andExpect(jsonPath("$.fieldErrors.title").value("Title is required"));
    }

    @Test
    void createIssueRejectsOverLengthTitleWith400() throws Exception {
        String longTitle = "A".repeat(121);
        String body = """
                {
                  "title": "%s",
                  "description": "Too long",
                  "category": "HVAC",
                  "priority": "MEDIUM"
                }
                """.formatted(longTitle);

        mockMvc.perform(post("/api/issues")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.title").value("Title must be at most 120 characters"));
    }

    @Test
    void createIssueRejectsUnknownEnumValueWith400() throws Exception {
        String body = """
                {
                  "title": "Door jammed",
                  "description": "Main entry",
                  "category": "Security",
                  "priority": "URGENT"
                }
                """;

        mockMvc.perform(post("/api/issues")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("URGENT")));
    }

    @Test
    void listIssuesHandlesEmptyResultGracefully() throws Exception {
        when(issueService.listIssues(null, null, null, 0, 6, "createdAt", "desc"))
                .thenReturn(new PagedIssueResponse(List.of(), 0, 6, 0, 0, false, false));

        mockMvc.perform(get("/api/issues"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items").isArray())
                .andExpect(jsonPath("$.items").isEmpty())
                .andExpect(jsonPath("$.totalElements").value(0));
    }

    @Test
    void listIssuesRejectsInvalidStatusQueryParamWith400() throws Exception {
        mockMvc.perform(get("/api/issues").param("status", "UNKNOWN_STATUS"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("UNKNOWN_STATUS")));
    }

    @Test
    void getIssueByIdReturns404WhenMissing() throws Exception {
        when(issueService.getIssueById(999L))
                .thenThrow(new ResourceNotFoundException("Issue not found with id 999"));

        mockMvc.perform(get("/api/issues/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Not Found"))
                .andExpect(jsonPath("$.message").value("Issue not found with id 999"));
    }

    @Test
    void updateStatusReturns200ForValidStatus() throws Exception {
        IssueResponse updated = new IssueResponse(
                3L, "Lamp out", "Corridor", "Electrical",
                Priority.LOW, Status.IN_PROGRESS, Instant.parse("2026-12-28T12:00:00Z")
        );
        when(issueService.updateIssueStatus(eq(3L), eq(Status.IN_PROGRESS))).thenReturn(updated);

        mockMvc.perform(patch("/api/issues/3/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\": \"IN_PROGRESS\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"));
    }

    @Test
    void deleteIssueReturns404WhenMissing() throws Exception {
        doThrow(new ResourceNotFoundException("Issue not found with id 404"))
                .when(issueService).deleteIssue(404L);

        mockMvc.perform(delete("/api/issues/404"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }
}
