package com.beacon.codeservice.problem.entity;

import com.beacon.codeservice.audit.BaseEntity;
import com.beacon.codeservice.problem.Enum.Difficulty;
import com.beacon.codeservice.testCase.entity.TestCase;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;

import java.util.*;

@Entity
@Table(name = "problems")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Problem extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false,length = 50)
    private  String topic;

    @Column(nullable = false,columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Difficulty difficulty;

    @ElementCollection
    @CollectionTable(
            name = "problem_constraints",
            joinColumns = @JoinColumn(name = "problem_id")
    )
    @Column(name = "constraint_text", nullable = false)
    private List<String> constraints;

    @Column(name = "companies",nullable = false)
    List<String> companies;

    // Time limit in milliseconds
    @Column(name = "time_limit", nullable = false)
    private Long timeLimit;

    // Memory limit in MB
    @Column(name = "memory_limit", nullable = false)
    private Long memoryLimit;

    @JsonManagedReference
    @OneToMany(mappedBy = "problem",cascade = CascadeType.ALL,orphanRemoval = true)
    List<TestCase> testCases;

    @JsonManagedReference
    @OneToMany(mappedBy = "problem",cascade = CascadeType.ALL,orphanRemoval = true)
    List<ProblemSolution> problemSolutions = new ArrayList<>();

    @JsonManagedReference
    @OneToMany(mappedBy = "problem",cascade = CascadeType.ALL,orphanRemoval = true)
    List<ProblemTemplate> problemTemplates = new ArrayList<>();
}