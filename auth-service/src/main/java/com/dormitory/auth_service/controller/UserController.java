package com.dormitory.auth_service.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.dormitory.auth_service.entity.User;
import com.dormitory.auth_service.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/users")
public class UserController {

	private final UserService userService;

	public UserController(UserService userService) {
		this.userService = userService;
	}

	@GetMapping
	public List<User> findAll(
			@RequestParam(required = false) String role,
			@RequestParam(required = false) Boolean active) {
		return userService.findAll(role, active);
	}

	@GetMapping("/{id}")
	public User findById(@PathVariable Long id) {
		return userService.findById(id);
	}

	@PostMapping
	public ResponseEntity<User> create(@Valid @RequestBody User user) {
		User createdUser = userService.create(user);
		return ResponseEntity.created(URI.create("/api/users/" + createdUser.getId()))
				.body(createdUser);
	}

	@PutMapping("/{id}")
	public User update(@PathVariable Long id, @Valid @RequestBody User user) {
		return userService.update(id, user);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		userService.delete(id);
		return ResponseEntity.noContent().build();
	}

	@PatchMapping("/{id}/restore")
	public User restore(@PathVariable Long id) {
		return userService.restore(id);
	}
}
