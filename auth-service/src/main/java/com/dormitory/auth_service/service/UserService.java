package com.dormitory.auth_service.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dormitory.auth_service.entity.User;
import com.dormitory.auth_service.exception.DuplicateUserException;
import com.dormitory.auth_service.exception.UserNotFoundException;
import com.dormitory.auth_service.repository.UserRepository;

@Service
@Transactional(readOnly = true)
public class UserService {

	private final UserRepository userRepository;

	public UserService(UserRepository userRepository) {
		this.userRepository = userRepository;
	}

	public List<User> findAll(String role, Boolean active) {
		if (role != null && active != null) {
			return userRepository.findByRoleIgnoreCaseAndActiveAndDeletedFalse(role, active);
		}
		if (role != null) {
			return userRepository.findByRoleIgnoreCaseAndDeletedFalse(role);
		}
		if (active != null) {
			return userRepository.findByActiveAndDeletedFalse(active);
		}
		return userRepository.findByDeletedFalse();
	}

	public User findById(Long id) {
		return userRepository.findByIdAndDeletedFalse(id)
				.orElseThrow(() -> new UserNotFoundException(id));
	}

	@Transactional
	public User create(User user) {
		if (userRepository.existsByUsername(user.getUsername())) {
			throw new DuplicateUserException("username");
		}
		if (userRepository.existsByEmail(user.getEmail())) {
			throw new DuplicateUserException("email");
		}

		user.setId(null);
		return userRepository.save(user);
	}

	@Transactional
	public User update(Long id, User updatedUser) {
		User user = findById(id);

		if (userRepository.existsByUsernameAndIdNot(updatedUser.getUsername(), id)) {
			throw new DuplicateUserException("username");
		}
		if (userRepository.existsByEmailAndIdNot(updatedUser.getEmail(), id)) {
			throw new DuplicateUserException("email");
		}

		user.setUsername(updatedUser.getUsername());
		user.setFullName(updatedUser.getFullName());
		user.setEmail(updatedUser.getEmail());
		user.setRole(updatedUser.getRole());
		user.setActive(updatedUser.isActive());
		return userRepository.save(user);
	}

	@Transactional
	public void delete(Long id) {
		User user = userRepository.findById(id)
				.orElseThrow(() -> new UserNotFoundException(id));
		if (!user.isDeleted()) {
			user.setDeleted(true);
			user.setDeletedAt(LocalDateTime.now());
			userRepository.save(user);
		}
	}

	@Transactional
	public User restore(Long id) {
		User user = userRepository.findById(id)
				.orElseThrow(() -> new UserNotFoundException(id));
		if (user.isDeleted()) {
			user.setDeleted(false);
			user.setDeletedAt(null);
			return userRepository.save(user);
		}
		return user;
	}
}
