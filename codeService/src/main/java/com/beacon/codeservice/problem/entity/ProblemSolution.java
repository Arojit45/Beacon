package com.beacon.codeservice.problem.entity;

import com.beacon.codeservice.problem.Enum.Language;
import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter@Setter
public class ProblemSolution {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @JsonBackReference
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "problem_id", nullable = false)
    private Problem problem;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Language language;
    @Column(nullable = false, columnDefinition = "TEXT")
    private String sourceCode;
    @Column(nullable = false, columnDefinition = "TEXT")
    private String solutionSignature;

}
