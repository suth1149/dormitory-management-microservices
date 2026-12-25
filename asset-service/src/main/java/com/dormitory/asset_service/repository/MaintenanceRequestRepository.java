package com.dormitory.asset_service.repository;

import com.dormitory.asset_service.entity.MaintenanceRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MaintenanceRequestRepository extends JpaRepository<MaintenanceRequest, Long> {
    List<MaintenanceRequest> findByRoomId(Long roomId);
    List<MaintenanceRequest> findByReporterStudentId(Long reporterStudentId);
}

