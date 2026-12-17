package com.dormitory.dorm_service.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.dormitory.dorm_service.entity.Bed;

public interface BedRepository extends JpaRepository<Bed, Long> {

	boolean existsByBedCode(String bedCode);

	boolean existsByBedCodeAndIdNot(String bedCode, Long id);

	List<Bed> findByRoomId(Long roomId);

	List<Bed> findByStatusIgnoreCase(String status);

	List<Bed> findByRoomIdAndStatusIgnoreCase(Long roomId, String status);
}
