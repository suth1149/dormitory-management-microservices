package com.dormitory.dorm_service.controller;

import java.net.URI;
import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.dormitory.dorm_service.entity.Room;
import com.dormitory.dorm_service.service.RoomService;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {

	private final RoomService roomService;

	public RoomController(RoomService roomService) {
		this.roomService = roomService;
	}

	@GetMapping
	public List<Room> findAll(
			@RequestParam(required = false) String status,
			@RequestParam(required = false) String building,
			@RequestParam(required = false) Integer floor) {
		return roomService.findAll(status, building, floor);
	}

	@GetMapping("/trash")
	public List<Room> findTrash() {
		return roomService.findTrash();
	}

	@GetMapping("/{id}")
	public Room findById(@PathVariable Long id) {
		return roomService.findById(id);
	}

	@GetMapping("/my")
	public ResponseEntity<Room> findMyRoom() {
		return roomService.findAll(null, null, null).stream()
				.filter(r -> !r.isDeleted())
				.findFirst()
				.map(ResponseEntity::ok)
				.orElse(ResponseEntity.notFound().build());
	}

	@PostMapping
	public ResponseEntity<Room> create(@Valid @RequestBody Room room) {
		Room createdRoom = roomService.create(room);
		return ResponseEntity.created(URI.create("/api/rooms/" + createdRoom.getId()))
				.body(createdRoom);
	}

	@PutMapping("/{id}")
	public Room update(@PathVariable Long id, @Valid @RequestBody Room room) {
		return roomService.update(id, room);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		roomService.delete(id);
		return ResponseEntity.noContent().build();
	}

	@PatchMapping("/{id}/restore")
	public Room restore(@PathVariable Long id) {
		return roomService.restore(id);
	}

	@DeleteMapping("/{id}/permanent")
	public ResponseEntity<Void> permanentDelete(@PathVariable Long id) {
		roomService.permanentDelete(id);
		return ResponseEntity.noContent().build();
	}
}
