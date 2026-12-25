package com.dormitory.asset_service.exception;

public class ReferencedRoomNotFoundException extends RuntimeException {

	public ReferencedRoomNotFoundException(Long roomId) {
		super("Referenced room not found with id: " + roomId);
	}
}
