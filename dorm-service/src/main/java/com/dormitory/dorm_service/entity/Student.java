package com.dormitory.dorm_service.entity;

import com.dormitory.dorm_service.enums.Gender;
import com.dormitory.dorm_service.enums.StayStatus;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "students")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    @Column(name = "student_code", nullable = false, unique = true)
    private String studentCode;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(name = "class_name")
    private String className;

    private String faculty;

    private String phone;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Gender gender;

    @Enumerated(EnumType.STRING)
    @Column(name = "stay_status", nullable = false)
    @Builder.Default
    private StayStatus stayStatus = StayStatus.ACTIVE;
}

