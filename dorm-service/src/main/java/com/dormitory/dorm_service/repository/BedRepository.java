package com.dormitory.dorm_service.repository;

import com.dormitory.dorm_service.entity.Bed;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BedRepository extends JpaRepository<Bed, Long> {
    Optional<Bed> findByBedCode(String bedCode);
    Optional<Bed> findByCurrentStudentId(Long currentStudentId);
    List<Bed> findByRoomId(Long roomId);
}

