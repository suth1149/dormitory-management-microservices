package com.dormitory.utility_service.exception;

public class DormServiceBadGatewayException extends RuntimeException {

	public DormServiceBadGatewayException(String message) {
		super(message);
	}

	public DormServiceBadGatewayException(String message, Throwable cause) {
		super(message, cause);
	}
}
