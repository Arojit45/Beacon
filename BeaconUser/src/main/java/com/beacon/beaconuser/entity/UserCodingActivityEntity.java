package com.beacon.beaconuser.entity;

import com.beacon.beaconuser.audit.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(
        name = "user_coding_activity",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_user_coding_activity_date",
                        columnNames = {"user_id", "activity_date"}
                )
        }
)
@Setter@Getter
public class UserCodingActivityEntity extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    //For past 1 Month
    @Column(name = "activity_date")
    private LocalDate activityDate;

    @Column(name = "submission_count")
    private Integer submissionCount = 0;

    @Column(name = "accepted_count")
    private Integer acceptedCount = 0;

    @Column(name = "problem_solved_count")
    private Integer problemSolvedCount = 0;
}