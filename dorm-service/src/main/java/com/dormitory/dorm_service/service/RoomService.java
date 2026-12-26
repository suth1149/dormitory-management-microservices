package com.dormitory.dorm_service.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dormitory.dorm_service.entity.Room;
import com.dormitory.dorm_service.exception.DuplicateRoomCodeException;
import com.dormitory.dorm_service.exception.RoomNotFoundException;
import com.dormitory.dorm_service.repository.RoomRepository;

@Service
@Transactional(readOnly = true)
public class RoomService {

	private final RoomRepository roomRepository;

	public RoomService(RoomRepository roomRepository) {
		this.roomRepository = roomRepository;
	}

	public List<Room> findAll(String status, String building, Integer floor) {
		return roomRepository.findByFilters(status, building, floor);
	}

	public Room findById(Long id) {
		return roomRepository.findByIdAndDeletedFalse(id)
				.orElseThrow(() -> new RoomNotFoundException(id));
	}

	@Transactional
	public Room create(Room room) {
		if (roomRepository.existsByRoomCode(room.getRoomCode())) {
			throw new DuplicateRoomCodeException(room.getRoomCode());
		}

		room.setId(null);
		return roomRepository.save(room);
	}

	@Transactional
	public Room update(Long id, Room updatedRoom) {
		Room room = findById(id);

		if (roomRepository.existsByRoomCodeAndIdNot(updatedRoom.getRoomCode(), id)) {
			throw new DuplicateRoomCodeException(updatedRoom.getRoomCode());
		}

		room.setRoomCode(updatedRoom.getRoomCode());
		room.setBuilding(updatedRoom.getBuilding());
		room.setFloor(updatedRoom.getFloor());
		room.setCapacity(updatedRoom.getCapacity());
		room.setCurrentOccupancy(updatedRoom.getCurrentOccupancy());
		room.setStatus(updatedRoom.getStatus());
		return roomRepository.save(room);
	}

	@Transactional
	public void delete(Long id) {
		Room room = roomRepository.findById(id)
				.orElseThrow(() -> new RoomNotFoundException(id));
		if (!room.isDeleted()) {
			room.setDeleted(true);
			room.setDeletedAt(LocalDateTime.now());
			roomRepository.save(room);
		}
	}

	@Transactional
	public Room restore(Long id) {
		Room room = roomRepository.findById(id)
				.orElseThrow(() -> new RoomNotFoundException(id));
		if (room.isDeleted()) {
			room.setDeleted(false);
			room.setDeletedAt(null);
			return roomRepository.save(room);
		}
		return room;
	}
}
