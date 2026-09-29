package com.beacon.codeservice.problem.entity;

import com.beacon.codeservice.problem.Enum.Language;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
        name = "problem_templates",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"problem_id", "language"}
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProblemTemplate {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "problem_id", nullable = false)
    private Problem problem;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false,name = "language")
    private Language lang;
    @Column(nullable = false, columnDefinition = "TEXT")
    private String template;

    //PROBLEM SIGNATURE

}
