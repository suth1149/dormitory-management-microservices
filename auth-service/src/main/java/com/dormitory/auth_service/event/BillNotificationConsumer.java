package com.dormitory.auth_service.event;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.dormitory.auth_service.config.RabbitMqConfig;
import com.dormitory.auth_service.entity.Notification;
import com.dormitory.auth_service.enums.NotificationType;
import com.dormitory.auth_service.repository.NotificationRepository;
import com.dormitory.auth_service.repository.UserRepository;

@Component
public class BillNotificationConsumer {

	private static final Logger log = LoggerFactory.getLogger(BillNotificationConsumer.class);

	private final NotificationRepository notificationRepository;
	private final UserRepository userRepository;

	public BillNotificationConsumer(
			NotificationRepository notificationRepository,
			UserRepository userRepository) {
		this.notificationRepository = notificationRepository;
		this.userRepository = userRepository;
	}

	@RabbitListener(queues = RabbitMqConfig.BILL_CREATED_QUEUE)
	@Transactional
	public void handleBillCreated(String payload) {
		log.info("Received {} event: {}", RabbitMqConfig.BILL_CREATED_ROUTING_KEY, payload);
		userRepository.findByDeletedFalse().stream()
				.findFirst()
				.ifPresent(user -> {
					Notification notification = Notification.builder()
							.user(user)
							.title("New utility bill created")
							.content(payload)
							.type(NotificationType.BILL)
							.isRead(false)
							.build();
					notificationRepository.save(notification);
				});
	}
}
