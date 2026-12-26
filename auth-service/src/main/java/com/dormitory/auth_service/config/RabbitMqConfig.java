package com.dormitory.auth_service.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.rabbit.annotation.EnableRabbit;
import org.springframework.amqp.rabbit.config.SimpleRabbitListenerContainerFactory;
import org.springframework.amqp.rabbit.connection.CachingConnectionFactory;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitAdmin;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableRabbit
public class RabbitMqConfig {

	public static final String EVENTS_EXCHANGE = "dormitory.events";
	public static final String BILL_CREATED_ROUTING_KEY = "utility.bill.created";
	public static final String BILL_CREATED_QUEUE = "auth.notifications.bill.created";
	public static final String BILL_CREATED_DLQ = "auth.notifications.bill.created.dlq";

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
	public RabbitAdmin rabbitAdmin(ConnectionFactory rabbitConnectionFactory) {
		return new RabbitAdmin(rabbitConnectionFactory);
	}

	@Bean
	public SimpleRabbitListenerContainerFactory rabbitListenerContainerFactory(
			ConnectionFactory rabbitConnectionFactory) {
		SimpleRabbitListenerContainerFactory factory = new SimpleRabbitListenerContainerFactory();
		factory.setConnectionFactory(rabbitConnectionFactory);
		factory.setDefaultRequeueRejected(false);
		return factory;
	}

	@Bean
	public TopicExchange dormitoryEventsExchange() {
		return new TopicExchange(EVENTS_EXCHANGE, true, false);
	}

	@Bean
	public Queue billCreatedQueue() {
		return QueueBuilder.durable(BILL_CREATED_QUEUE)
				.withArgument("x-dead-letter-exchange", "")
				.withArgument("x-dead-letter-routing-key", BILL_CREATED_DLQ)
				.build();
	}

	@Bean
	public Queue billCreatedDlq() {
		return QueueBuilder.durable(BILL_CREATED_DLQ).build();
	}

	@Bean
	public Binding billCreatedBinding(Queue billCreatedQueue, TopicExchange dormitoryEventsExchange) {
		return BindingBuilder.bind(billCreatedQueue)
				.to(dormitoryEventsExchange)
				.with(BILL_CREATED_ROUTING_KEY);
	}
}
