package com.beacon.beacontai.entity;

import com.beacon.beacontai.Enum.MessageRole;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter@Setter
@Table(name = "teacher_message")
public class TeacherMessages {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "conversation_Id",nullable = false)
    private Long conversationId;
    @Column(name = "role",nullable = false)
    @Enumerated(EnumType.STRING)
    private MessageRole role;
    @Column(name = "content",nullable = false,columnDefinition = "TEXT")
    private String content;
}
