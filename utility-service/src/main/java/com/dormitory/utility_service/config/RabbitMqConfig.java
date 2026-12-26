package com.dormitory.utility_service.config;

import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.rabbit.connection.CachingConnectionFactory;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMqConfig {

	public static final String EVENTS_EXCHANGE = "dormitory.events";
	public static final String BILL_CREATED_ROUTING_KEY = "utility.bill.created";

	@Bean
	public ConnectionFactory rabbitConnectionFactory(
			@Value("${spring.rabbitmq.host:localhost}") String host,
			@Value("${spring.rabbitmq.port:5672}") int port,
			@Value("${spring.rabbitmq.username:guest}") String username,
			@Value("${spring.rabbitmq.password:guest}") String password) {
		CachingConnectionFactory factory = new CachingConnectionFactory(host, port);
		factory.setUsername(username);
		factory.setPassword(password);
		return factory;
	}

	@Bean
	public RabbitTemplate rabbitTemplate(ConnectionFactory rabbitConnectionFactory) {
		return new RabbitTemplate(rabbitConnectionFactory);
	}

	@Bean
	public TopicExchange dormitoryEventsExchange() {
		return new TopicExchange(EVENTS_EXCHANGE, true, false);
	}
}
