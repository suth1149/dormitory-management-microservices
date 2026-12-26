package com.dormitory.auth_service.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.dormitory.auth_service.entity.Notification;
import com.dormitory.auth_service.entity.User;
import com.dormitory.auth_service.repository.NotificationRepository;
import com.dormitory.auth_service.repository.UserRepository;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

	private final NotificationRepository notificationRepository;
	private final UserRepository userRepository;

	public NotificationController(
			NotificationRepository notificationRepository,
			UserRepository userRepository) {
		this.notificationRepository = notificationRepository;
		this.userRepository = userRepository;
	}

	@GetMapping
	public List<Notification> findMyNotifications(Authentication authentication) {
		User user = getCurrentUser(authentication);
		return notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
	}

	@PatchMapping("/{id}/read")
	public Notification markAsRead(@PathVariable Long id, Authentication authentication) {
		User user = getCurrentUser(authentication);
		Notification notification = notificationRepository.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found"));
		if (!notification.getUser().getId().equals(user.getId())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
		}
		notification.setIsRead(true);
		return notificationRepository.save(notification);
	}

	private User getCurrentUser(Authentication authentication) {
		if (authentication == null || authentication.getName() == null) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthorized");
		}
		return userRepository.findByUsernameAndDeletedFalse(authentication.getName())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
	}
}

