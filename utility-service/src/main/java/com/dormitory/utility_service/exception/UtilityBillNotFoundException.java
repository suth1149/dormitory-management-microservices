package com.dormitory.utility_service.exception;

public class UtilityBillNotFoundException extends RuntimeException {

	public UtilityBillNotFoundException(Long id) {
		super("Utility bill not found with id: " + id);
	}
}
