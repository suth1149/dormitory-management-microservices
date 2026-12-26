package com.dormitory.dorm_service.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.dormitory.dorm_service.entity.Room;

public interface RoomRepository extends JpaRepository<Room, Long> {

	boolean existsByRoomCode(String roomCode);

	boolean existsByRoomCodeAndIdNot(String roomCode, Long id);

	Optional<Room> findByIdAndDeletedFalse(Long id);

	@Query("""
			SELECT room FROM Room room
			WHERE room.deleted = false
				AND (:status IS NULL OR LOWER(room.status) = LOWER(:status))
				AND (:building IS NULL OR LOWER(room.building) = LOWER(:building))
				AND (:floor IS NULL OR room.floor = :floor)
			""")
	List<Room> findByFilters(
			@Param("status") String status,
			@Param("building") String building,
			@Param("floor") Integer floor);

	List<Room> findByDeletedTrueOrderByDeletedAtDesc();
}
