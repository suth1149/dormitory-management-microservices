package com.dormitory.asset_service.exception;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

	@ExceptionHandler(AssetNotFoundException.class)
	public ResponseEntity<Map<String, String>> handleAssetNotFound(
			AssetNotFoundException exception) {
		return ResponseEntity.status(HttpStatus.NOT_FOUND)
				.body(Map.of("message", exception.getMessage()));
	}

	@ExceptionHandler(DuplicateAssetCodeException.class)
	public ResponseEntity<Map<String, String>> handleDuplicateAssetCode(
			DuplicateAssetCodeException exception) {
		return ResponseEntity.status(HttpStatus.CONFLICT)
				.body(Map.of("message", exception.getMessage()));
	}

	@ExceptionHandler(ReferencedRoomNotFoundException.class)
	public ResponseEntity<Map<String, String>> handleReferencedRoomNotFound(
			ReferencedRoomNotFoundException exception) {
		return ResponseEntity.status(HttpStatus.NOT_FOUND)
				.body(Map.of("message", exception.getMessage()));
	}

	@ExceptionHandler(DormServiceUnavailableException.class)
	public ResponseEntity<Map<String, String>> handleDormServiceUnavailable(
			DormServiceUnavailableException exception) {
		return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
				.body(Map.of("message", exception.getMessage()));
	}

	@ExceptionHandler(DormServiceBadGatewayException.class)
	public ResponseEntity<Map<String, String>> handleDormServiceBadGateway(
			DormServiceBadGatewayException exception) {
		return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
				.body(Map.of("message", exception.getMessage()));
	}

	@ExceptionHandler(DataIntegrityViolationException.class)
	public ResponseEntity<Map<String, String>> handleDataIntegrityViolation(
			DataIntegrityViolationException exception) {
		return ResponseEntity.status(HttpStatus.CONFLICT)
				.body(Map.of("message", "The operation conflicts with existing asset data"));
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<Map<String, Object>> handleValidation(
			MethodArgumentNotValidException exception) {
		Map<String, String> errors = new LinkedHashMap<>();
		exception.getBindingResult().getFieldErrors().forEach(error ->
				errors.putIfAbsent(error.getField(), error.getDefaultMessage()));

		Map<String, Object> response = new LinkedHashMap<>();
		response.put("message", "Validation failed");
		response.put("errors", errors);
		return ResponseEntity.badRequest().body(response);
	}
}
