package com.dormitory.dorm_service.exception;

public class BedNotFoundException extends RuntimeException {

	public BedNotFoundException(Long id) {
		super("Bed not found with id: " + id);
	}
}
