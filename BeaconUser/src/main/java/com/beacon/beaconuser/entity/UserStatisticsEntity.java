package com.beacon.beaconuser.entity;

import com.beacon.beaconuser.audit.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "user_statistics")
@Getter
@Setter
public class UserStatisticsEntity extends BaseEntity {
    @Id
    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "total_submissions", nullable = false)
    private Long totalSubmissions = 0L;

    @Column(name = "total_accepted", nullable = false)
    private Long totalAccepted = 0L;

    @Column(name = "total_problems_solved", nullable = false)
    private Long totalProblemsSolved = 0L;

    @Column(name = "easy_solved", nullable = false)
    private Long easySolved = 0L;

    @Column(name = "medium_solved", nullable = false)
    private Long mediumSolved = 0L;

    @Column(name = "hard_solved", nullable = false)
    private Long hardSolved = 0L;

    @Column(name = "current_streak", nullable = false)
    private Integer currentStreak = 0;

    @Column(name = "longest_streak", nullable = false)
    private Integer longestStreak = 0;

    @Column(name = "rank")
    private Integer rank;
}