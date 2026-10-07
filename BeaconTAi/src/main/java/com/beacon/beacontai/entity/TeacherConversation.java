package com.beacon.beacontai.entity;

import com.beacon.beacontai.Enum.DsaTopic;
import com.beacon.beacontai.audit.BaseEntity;
import jakarta.persistence.*;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Getter@Setter
@Table(name = "teacher_conversation")
public class TeacherConversation extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "userId",nullable = false)
    private String userId;
    @Column(name = "problemId",nullable = false)
    private Long problemId;
    @Column(name = "topic",nullable = false)
    private String problemTopic;
    private String conversationSummary;
    private Long lastAnalyzedMessageId;
    @Column(name = "lastAnalyzedAt")
    private LocalDateTime lastAnalyzedAt;
    @Version
    private Long version;

}
