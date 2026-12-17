package com.dormitory.dorm_service.exception;

public class RoomNotFoundException extends RuntimeException {

	public RoomNotFoundException(Long id) {
		super("Room not found with id: " + id);
	}
}
