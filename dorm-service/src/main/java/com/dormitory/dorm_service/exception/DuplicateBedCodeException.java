package com.dormitory.dorm_service.exception;

public class DuplicateBedCodeException extends RuntimeException {

	public DuplicateBedCodeException(String bedCode) {
		super("A bed with code '" + bedCode + "' already exists");
	}
}
