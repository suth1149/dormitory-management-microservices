package com.dormitory.utility_service.event;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpException;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

import com.dormitory.utility_service.config.RabbitMqConfig;
import com.dormitory.utility_service.entity.UtilityBill;

@Component
public class UtilityBillEventPublisher {

	private static final Logger log = LoggerFactory.getLogger(UtilityBillEventPublisher.class);

	private final RabbitTemplate rabbitTemplate;

	public UtilityBillEventPublisher(RabbitTemplate rabbitTemplate) {
		this.rabbitTemplate = rabbitTemplate;
	}

	public void publishBillCreated(UtilityBill bill) {
		String payload = String.format(
				"{\"billId\":%d,\"roomId\":%d,\"billingMonth\":\"%s\",\"totalAmount\":%s,\"status\":\"%s\"}",
				bill.getId(),
				bill.getRoomId(),
				bill.getBillingMonth(),
				bill.getTotalAmount(),
				bill.getStatus());
		try {
			rabbitTemplate.convertAndSend(
					RabbitMqConfig.EVENTS_EXCHANGE,
					RabbitMqConfig.BILL_CREATED_ROUTING_KEY,
					payload);
			log.info("Published {} event for billId={}", RabbitMqConfig.BILL_CREATED_ROUTING_KEY, bill.getId());
		} catch (AmqpException exception) {
			log.warn("Failed to publish {} event for billId={}: {}",
					RabbitMqConfig.BILL_CREATED_ROUTING_KEY, bill.getId(), exception.getMessage());
		}
	}
}
