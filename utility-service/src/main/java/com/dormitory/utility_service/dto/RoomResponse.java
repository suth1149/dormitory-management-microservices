package com.dormitory.utility_service.dto;

public record RoomResponse(
		Long id,
		String roomCode,
		String building,
		Integer floor,
		Integer capacity,
		Integer currentOccupancy,
		String status) {
}
