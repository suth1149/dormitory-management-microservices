package com.dormitory.auth_service.service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.dormitory.auth_service.dto.AuthDtos.AuthResponse;
import com.dormitory.auth_service.dto.AuthDtos.LoginRequest;
import com.dormitory.auth_service.dto.AuthDtos.RegisterRequest;
import com.dormitory.auth_service.entity.RefreshToken;
import com.dormitory.auth_service.entity.User;
import com.dormitory.auth_service.enums.Role;
import com.dormitory.auth_service.exception.DuplicateUserException;
import com.dormitory.auth_service.repository.RefreshTokenRepository;
import com.dormitory.auth_service.repository.UserRepository;
import com.dormitory.auth_service.security.JwtService;

@Service
public class AuthService {

	private final UserRepository userRepository;
	private final RefreshTokenRepository refreshTokenRepository;
	private final PasswordEncoder passwordEncoder;
	private final JwtService jwtService;
	private final long refreshExpirationMs;

	public AuthService(
			UserRepository userRepository,
			RefreshTokenRepository refreshTokenRepository,
			PasswordEncoder passwordEncoder,
			JwtService jwtService,
			@Value("${jwt.refresh-expiration-ms:604800000}") long refreshExpirationMs) {
		this.userRepository = userRepository;
		this.refreshTokenRepository = refreshTokenRepository;
		this.passwordEncoder = passwordEncoder;
		this.jwtService = jwtService;
		this.refreshExpirationMs = refreshExpirationMs;
	}

	@Transactional
	public AuthResponse register(RegisterRequest request) {
		if (userRepository.existsByUsername(request.username())) {
			throw new DuplicateUserException("username");
		}
		if (userRepository.existsByEmail(request.email())) {
			throw new DuplicateUserException("email");
		}

		User user = new User();
		user.setUsername(request.username());
		user.setFullName(request.fullName());
		user.setEmail(request.email());
		user.setPassword(passwordEncoder.encode(request.password()));
		user.setRole(resolveRole(request.role()));
		user.setActive(true);
		user.setDeleted(false);

		User savedUser = userRepository.save(user);
		return issueTokens(savedUser);
	}

	@Transactional
	public AuthResponse login(LoginRequest request) {
		User user = userRepository.findByUsernameAndDeletedFalse(request.username())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username or password"));

		if (!user.isActive() || !passwordEncoder.matches(request.password(), user.getPassword())) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username or password");
		}

		return issueTokens(user);
	}

	@Transactional
	public AuthResponse refresh(String tokenValue) {
		RefreshToken refreshToken = refreshTokenRepository.findByToken(tokenValue)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid refresh token"));

		if (Boolean.TRUE.equals(refreshToken.getRevoked())
				|| refreshToken.getExpiresAt().isBefore(LocalDateTime.now())) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh token is expired or revoked");
		}

		User user = refreshToken.getUser();
		if (user.isDeleted() || !user.isActive()) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User account is inactive or deleted");
		}

		String accessToken = jwtService.generateAccessToken(user);
		return new AuthResponse(accessToken, refreshToken.getToken(), "Bearer",
				user.getId(), user.getUsername(), user.getRole());
	}

	@Transactional
	public void logout(String tokenValue) {
		refreshTokenRepository.findByToken(tokenValue).ifPresent(token -> {
			token.setRevoked(true);
			refreshTokenRepository.save(token);
		});
	}

	private AuthResponse issueTokens(User user) {
		String accessToken = jwtService.generateAccessToken(user);
		String refreshTokenValue = UUID.randomUUID().toString();

		RefreshToken refreshToken = RefreshToken.builder()
				.user(user)
				.token(refreshTokenValue)
				.expiresAt(LocalDateTime.now().plus(Duration.ofMillis(refreshExpirationMs)))
				.revoked(false)
				.build();
		refreshTokenRepository.save(refreshToken);

		return new AuthResponse(accessToken, refreshTokenValue, "Bearer",
				user.getId(), user.getUsername(), user.getRole());
	}

	private String resolveRole(String role) {
		if (role == null || role.isBlank()) {
			return Role.STUDENT.name();
		}
		String normalized = role.trim().toUpperCase().replace("ROLE_", "");
		try {
			return Role.valueOf(normalized).name();
		} catch (IllegalArgumentException exception) {
			return Role.STUDENT.name();
		}
	}
}
