package com.dormitory.utility_service.repository;

import com.dormitory.utility_service.entity.UtilityTariff;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UtilityTariffRepository extends JpaRepository<UtilityTariff, Long> {
    Optional<UtilityTariff> findFirstByIsActiveTrueOrderByEffectiveFromDesc();
}

