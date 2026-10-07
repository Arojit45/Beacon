package com.beacon.beacontai.entity;

import com.beacon.beacontai.Enum.MessageRole;
import com.beacon.beacontai.audit.BaseEntity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter@Setter
@Table(name = "teacher_message")
public class TeacherMessages extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "conversation_id")
    @JsonIgnore
    private TeacherConversation conversation;
    @Column(name = "role",nullable = false)
    @Enumerated(EnumType.STRING)
    private MessageRole role;
    @Column(name = "content",nullable = false,columnDefinition = "TEXT")
    private String content;
}
