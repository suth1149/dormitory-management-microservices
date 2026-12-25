package com.dormitory.dorm_service.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.dormitory.dorm_service.entity.Bed;

public interface BedRepository extends JpaRepository<Bed, Long> {

	boolean existsByBedCode(String bedCode);

	boolean existsByBedCodeAndIdNot(String bedCode, Long id);

	Optional<Bed> findByIdAndDeletedFalse(Long id);

	List<Bed> findByDeletedFalse();

	List<Bed> findByRoomIdAndDeletedFalse(Long roomId);

	List<Bed> findByStatusIgnoreCaseAndDeletedFalse(String status);

	List<Bed> findByRoomIdAndStatusIgnoreCaseAndDeletedFalse(Long roomId, String status);
}
