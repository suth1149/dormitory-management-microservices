package com.dormitory.utility_service.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "utility_tariffs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UtilityTariff {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "electricity_price", nullable = false, precision = 12, scale = 2)
    private BigDecimal electricityPrice;

    @Column(name = "water_price", nullable = false, precision = 12, scale = 2)
    private BigDecimal waterPrice;

    @Column(name = "other_fee", nullable = false, precision = 12, scale = 2)
    private BigDecimal otherFee;

    @Column(name = "effective_from", nullable = false)
    private LocalDate effectiveFrom;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private Boolean isActive = true;
}

