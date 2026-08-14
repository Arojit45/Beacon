package com.beacon.codeservice.testCase.entity;

import com.beacon.codeservice.audit.BaseEntity;
import com.beacon.codeservice.problem.entity.Problem;
import com.beacon.codeservice.testCase.Enum.TestCaseVisibility;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "test_cases")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TestCase extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Problem to which this test case belongs
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "problem_id", nullable = false)
    private Problem problem;

    @Lob
    @Column(nullable = false)
    private String input;

    @Lob
    @Column(name = "expected_output", nullable = false)
    private String expectedOutput;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TestCaseVisibility visibility;
}