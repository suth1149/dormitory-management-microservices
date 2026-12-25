package com.dormitory.asset_service.dto;

public record RoomResponse(
		Long id,
		String roomCode,
		String building,
		Integer floor,
		Integer capacity,
		int currentOccupancy,
		String status) {
}
