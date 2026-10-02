package com.beacon.beaconuser.entity;

import com.beacon.beaconuser.audit.BaseEntity;
import jakarta.persistence.*;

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
public class UserCodingActivityEntity extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_email", nullable = false)
    private String userEmail;

    @Column(name = "activity_date")
    private LocalDate activityDate;

    @Column(name = "submission_count")
    private Integer submissionCount = 0;

    @Column(name = "accepted_count")
    private Integer acceptedCount = 0;

    @Column(name = "problem_solved_count")
    private Integer problemSolvedCount = 0;

    private Integer problemCount_Easy=0;
    private Integer problemCount_Medium=0;
    private Integer ProblemCount_Hard=0;
}