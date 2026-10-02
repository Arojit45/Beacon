package com.beacon.beaconuser.entity;

import com.beacon.beaconuser.audit.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "users",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_user_keycloak_id", columnNames = "keycloak_user_id"),
                @UniqueConstraint(name = "uk_user_email", columnNames = "email")
        }
)
@Getter@Setter
public class UserEntity extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "keycloak_user_id", nullable = false, updatable = false)
    private String keycloakUserId;
    @Column(nullable = false)
    private String email;
    @Column(nullable = false)
    private String username;
    @Column(nullable = false)
    private String displayName;
    @Column(nullable = false)
    private String phoneNumber;
    private String avatarUrl;
    @Column(length = 500)
    private String bio;
    @Column(length = 150)
    private String address;
    private String github;
    private String linkedin;
    @Column(nullable = false)
    private Boolean profileCompleted = false;
    private LocalDateTime lastLoginAt;
}