package com.dormitory.dorm_service.exception;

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

	@ExceptionHandler(BedNotFoundException.class)
	public ResponseEntity<Map<String, String>> handleBedNotFound(BedNotFoundException exception) {
		return ResponseEntity.status(HttpStatus.NOT_FOUND)
				.body(Map.of("message", exception.getMessage()));
	}

	@ExceptionHandler(RoomNotFoundException.class)
	public ResponseEntity<Map<String, String>> handleRoomNotFound(RoomNotFoundException exception) {
		return ResponseEntity.status(HttpStatus.NOT_FOUND)
				.body(Map.of("message", exception.getMessage()));
	}

	@ExceptionHandler(DuplicateBedCodeException.class)
	public ResponseEntity<Map<String, String>> handleDuplicateBedCode(
			DuplicateBedCodeException exception) {
		return ResponseEntity.status(HttpStatus.CONFLICT)
				.body(Map.of("message", exception.getMessage()));
	}

	@ExceptionHandler(DuplicateRoomCodeException.class)
	public ResponseEntity<Map<String, String>> handleDuplicateRoomCode(
			DuplicateRoomCodeException exception) {
		return ResponseEntity.status(HttpStatus.CONFLICT)
				.body(Map.of("message", exception.getMessage()));
	}

	@ExceptionHandler(DataIntegrityViolationException.class)
	public ResponseEntity<Map<String, String>> handleDataIntegrityViolation(
			DataIntegrityViolationException exception) {
		return ResponseEntity.status(HttpStatus.CONFLICT)
				.body(Map.of("message", "The operation conflicts with existing data"));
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
