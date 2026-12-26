package com.dormitory.auth_service.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {

	private AuthDtos() {
	}

	public record RegisterRequest(
			@NotBlank String username,
			@NotBlank String fullName,
			@NotBlank @Email String email,
			@NotBlank @Size(min = 6) String password,
			String role) {
	}

	public record LoginRequest(
			@NotBlank String username,
			@NotBlank String password) {
	}

	public record RefreshTokenRequest(
			@NotBlank String refreshToken) {
	}

	public record AuthResponse(
			String accessToken,
			String refreshToken,
			String tokenType,
			Long userId,
			String username,
			String role) {
	}
}
