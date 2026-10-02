package com.beacon.beaconuser.entity;

import com.beacon.beaconuser.audit.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Table(
        name = "user_login_activity",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_user_login_activity_date",
                        columnNames = {"user_id", "activity_date"}
                )
        }
)
@Setter
@Getter
public class UserLoginActivityEntity extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "activity_date", nullable = false)
    private LocalDate activityDate;

    @Column(name = "first_login_at", nullable = false)
    private LocalTime firstLoginAt;

    @Column(name = "last_login_at", nullable = false)
    private LocalTime lastLoginAt;
}