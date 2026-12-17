package com.dormitory.utility_service.exception;

public class ReferencedRoomNotFoundException extends RuntimeException {

	public ReferencedRoomNotFoundException(Long roomId) {
		super("Room not found with id: " + roomId);
	}
}
