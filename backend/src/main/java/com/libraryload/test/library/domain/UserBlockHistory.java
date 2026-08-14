package com.libraryload.test.library.domain;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "user_block_histories")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserBlockHistory extends BaseAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    @Column(name = "admin_email", nullable = false, length = 150)
    private String adminEmail;

    @Column(nullable = false, length = 50)
    private String action;

    @Column(length = 255)
    private String reason;

    @Column(name = "change_date", nullable = false)
    private LocalDateTime changeDate;
}
