package com.dormitory.utility_service.entity;

import com.dormitory.utility_service.enums.BillStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "bills")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Bill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "room_id", nullable = false)
    private Long roomId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "utility_metric_id", nullable = false)
    private UtilityMetric utilityMetric;

    @Column(name = "billing_month", nullable = false, length = 7)
    private String billingMonth;

    @Column(name = "electricity_used", nullable = false)
    private Integer electricityUsed;

    @Column(name = "water_used", nullable = false)
    private Integer waterUsed;

    @Column(name = "electricity_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal electricityAmount;

    @Column(name = "water_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal waterAmount;

    @Column(name = "other_fee", nullable = false, precision = 12, scale = 2)
    private BigDecimal otherFee;

    @Column(name = "total_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalAmount;

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private BillStatus status = BillStatus.UNPAID;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}

