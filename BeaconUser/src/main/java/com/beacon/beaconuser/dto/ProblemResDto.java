package com.beacon.beaconuser.dto;


import com.beacon.beaconuser.Enum.Difficulty;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Embeddable
@Getter@Setter
public class ProblemResDto{
    private Long problemId;

    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String topic;

    @Enumerated(EnumType.STRING)
    private Difficulty difficulty;
}
