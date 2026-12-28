package com.campusfix.repository;

import com.campusfix.model.Issue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface IssueRepository extends JpaRepository<Issue, Long>, JpaSpecificationExecutor<Issue> {

    @Query("SELECT DISTINCT i.category FROM Issue i ORDER BY i.category ASC")
    List<String> findDistinctCategories();
}
