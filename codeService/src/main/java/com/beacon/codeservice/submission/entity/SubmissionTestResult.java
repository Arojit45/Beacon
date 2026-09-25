package com.beacon.codeservice.submission.entity;

import com.beacon.codeservice.submission.Enum.SubmissionStatus;
import com.beacon.codeservice.submission.Enum.SubmissionTestResult_Status;
import com.beacon.codeservice.testCase.Enum.TestResultStatus;
import com.beacon.codeservice.testCase.entity.TestCase;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "submission_test_results")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SubmissionTestResult {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // Submission to which this test result belongs
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "submission", nullable = false)
    private Submission submission;

    // Test case executed
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "test_case_id", nullable = false)
    private TestCase testCase;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 30)
    private SubmissionTestResult_Status status;

    @Column(name = "actual_output",columnDefinition = "TEXT")
    private String actualOutput;

    @Column(name = "execution_time")
    private BigDecimal executionTime;

    @Column(name = "memory_used")
    private Long memoryUsed;

    @Column(name = "execution_token")
    private String token;
}