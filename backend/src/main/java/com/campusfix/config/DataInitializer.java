package com.campusfix.config;

import com.campusfix.model.Issue;
import com.campusfix.model.Priority;
import com.campusfix.model.Status;
import com.campusfix.repository.IssueRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final IssueRepository issueRepository;

    public DataInitializer(IssueRepository issueRepository) {
        this.issueRepository = issueRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (issueRepository.count() > 0) {
            return;
        }

        Instant now = Instant.now();
        List<Issue> seedIssues = List.of(
                create("Projector bulb out in Lecture Hall B2",
                        "Ceiling-mounted Epson projector shows a blank screen during morning lectures.",
                        "AV / Classroom", Priority.HIGH, Status.OPEN, now.minus(4, ChronoUnit.HOURS)),
                create("Leaking faucet in Science Block 2nd Floor washroom",
                        "Steady drip from the leftmost sink causing water to pool near the doorway.",
                        "Plumbing", Priority.MEDIUM, Status.IN_PROGRESS, now.minus(1, ChronoUnit.DAYS)),
                create("Wi-Fi dead zone in Library Reading Room East",
                        "Students lose connection near tables 14 to 22; access point light is blinking amber.",
                        "IT / Network", Priority.HIGH, Status.OPEN, now.minus(2, ChronoUnit.DAYS)),
                create("Broken desk hinge in Seminar Room 304",
                        "Front row tablet-arm chair hinge is loose and wobbles when writing.",
                        "Furniture", Priority.LOW, Status.OPEN, now.minus(3, ChronoUnit.DAYS)),
                create("AC unit not cooling in Computer Lab 1",
                        "Thermostat is set to 21C but room temperature stays above 29C during afternoon labs.",
                        "HVAC", Priority.HIGH, Status.IN_PROGRESS, now.minus(4, ChronoUnit.DAYS)),
                create("Flickering tube light in Hostel Block C corridor",
                        "Third-floor hallway light near stairwell flickers intermittently after 7 PM.",
                        "Electrical", Priority.MEDIUM, Status.RESOLVED, now.minus(5, ChronoUnit.DAYS)),
                create("Water dispenser filter overdue in Cafeteria",
                        "Indicator LED turned red; water flow rate has noticeably dropped.",
                        "Plumbing", Priority.LOW, Status.RESOLVED, now.minus(6, ChronoUnit.DAYS)),
                create("Main gate barrier arm stuck halfway",
                        "East campus entry boom barrier fails to retract smoothly on card swipe.",
                        "Security / Access", Priority.HIGH, Status.IN_PROGRESS, now.minus(8, ChronoUnit.HOURS))
        );

        issueRepository.saveAll(seedIssues);
        log.info("Seeded {} initial campus issues into the database", seedIssues.size());
    }

    private Issue create(String title, String description, String category,
                         Priority priority, Status status, Instant createdAt) {
        Issue issue = new Issue(title, description, category, priority, status);
        issue.setCreatedAt(createdAt);
        return issue;
    }
}
