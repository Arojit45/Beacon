package com.beacon.codeservice.audit;

import jakarta.persistence.Column;
import jakarta.persistence.EntityListeners;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;

@EntityListeners(AuditingEntityListener.class)
public class BaseEntity{
    @CreatedDate
    @Column(name = "created_At",nullable = false,updatable = false)
    @CreationTimestamp
    private Instant createdAt;
    @CreatedBy
    @Column(name = "created_By",nullable = false,updatable = false)
    private String createdBy;
    @UpdateTimestamp
    @Column(name = "updated_At",insertable = false)
    private Instant updatedAt;
    @Column(name = "updated_By",insertable = false)
    private String updatedBy;
}
