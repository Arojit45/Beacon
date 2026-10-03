package com.beacon.beaconuser.entity;

import com.beacon.beaconuser.audit.BaseEntity;
import com.beacon.beaconuser.dto.ProblemResDto;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(
        name = "user_bookmarks",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_user_bookmark_problem",
                        columnNames = {"user_id", "problem_id"}
                )
        }
)
@Setter
@Getter
public class UserBookmarkEntity extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Column(name = "problem_id", nullable = false)
    private Long problemId;
}