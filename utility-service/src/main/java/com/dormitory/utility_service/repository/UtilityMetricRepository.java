package com.dormitory.utility_service.repository;

import com.dormitory.utility_service.entity.UtilityMetric;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UtilityMetricRepository extends JpaRepository<UtilityMetric, Long> {
    Optional<UtilityMetric> findByRoomIdAndBillingMonth(Long roomId, String billingMonth);
}

