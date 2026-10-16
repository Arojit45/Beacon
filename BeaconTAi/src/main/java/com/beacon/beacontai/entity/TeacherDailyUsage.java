package com.beacon.beacontai.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Getter
@Setter
@Table(
        name = "teacher_daily_usage",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_teacher_daily_usage_user_date",
                columnNames = {"user_id", "usage_date"}
        )
)
public class TeacherDailyUsage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Column(name = "usage_date", nullable = false)
    private LocalDate usageDate;

    @Column(name = "message_count", nullable = false)
    private Integer messageCount = 0;
}