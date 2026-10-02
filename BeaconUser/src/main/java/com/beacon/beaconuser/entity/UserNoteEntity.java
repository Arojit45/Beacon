package com.beacon.beaconuser.entity;

import com.beacon.beaconuser.audit.BaseEntity;
import com.beacon.beaconuser.dto.ProblemResDto;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "user_notes",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_user_note_problem",
                        columnNames = {"user_id", "problem_id"}
                )
        }
)
@Setter
@Getter
public class UserNoteEntity extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_email", nullable = false)
    private String userEmail;

    @Column(name = "problem", nullable = false)
    private ProblemResDto problem;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;
}