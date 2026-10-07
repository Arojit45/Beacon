package com.beacon.beacontai.entity;


import com.beacon.beacontai.Enum.DsaTopic;
import com.beacon.beacontai.Enum.InsightType;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
public class UserLearningInsight {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;

    @Enumerated(EnumType.STRING)
    private DsaTopic topic;

    @Enumerated(EnumType.STRING)
    private InsightType type;

    private String concept;

    private String relatedConcept;

    @Column(columnDefinition = "TEXT")
    private String description;

    private Integer occurrenceCount;

    private Double confidence;

    private LocalDateTime firstObservedAt;

    private LocalDateTime lastObservedAt;

    @Version
    private Long version;
}