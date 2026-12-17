package com.dormitory.dorm_service.exception;

public class DuplicateRoomCodeException extends RuntimeException {

	public DuplicateRoomCodeException(String roomCode) {
		super("A room with code '" + roomCode + "' already exists");
	}
}
