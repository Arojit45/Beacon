package com.beacon.beacontai.entity;

import com.beacon.beacontai.audit.BaseEntity;
import jakarta.persistence.*;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter@Setter
@Table(name = "teacher_conversation")
public class TeacherConversation extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "userEmail",nullable = false)
    private String userEmail;
    @Column(name = "problemId",nullable = false)
    private Long problemId;
    @Column(name = "problem_title",nullable = false)
    private String title;
}
