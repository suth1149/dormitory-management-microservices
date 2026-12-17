package com.dormitory.utility_service.client;

import java.net.http.HttpClient;
import java.time.Duration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import com.dormitory.utility_service.dto.RoomResponse;
import com.dormitory.utility_service.exception.DormServiceBadGatewayException;
import com.dormitory.utility_service.exception.DormServiceUnavailableException;
import com.dormitory.utility_service.exception.ReferencedRoomNotFoundException;

@Component
public class DormServiceClient {

	private final RestClient restClient;

	public DormServiceClient(
			@Value("${dorm.service.url:http://localhost:8082}") String baseUrl) {
		HttpClient httpClient = HttpClient.newBuilder()
				.connectTimeout(Duration.ofSeconds(2))
				.build();
		JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(httpClient);
		requestFactory.setReadTimeout(Duration.ofSeconds(3));
		this.restClient = RestClient.builder()
				.baseUrl(baseUrl)
				.requestFactory(requestFactory)
				.build();
	}

	public RoomResponse getRoom(Long roomId) {
		try {
			RoomResponse room = restClient.get()
					.uri("/api/rooms/{id}", roomId)
					.retrieve()
					.body(RoomResponse.class);
			if (room == null) {
				throw new DormServiceBadGatewayException(
						"Dorm service returned an empty room response");
			}
			return room;
		} catch (RestClientResponseException exception) {
			if (exception.getStatusCode().value() == 404) {
				throw new ReferencedRoomNotFoundException(roomId);
			}
			throw new DormServiceBadGatewayException(
					"Dorm service returned HTTP " + exception.getStatusCode().value(), exception);
		} catch (ResourceAccessException exception) {
			throw new DormServiceUnavailableException(
					"Dorm service is unavailable or did not respond in time", exception);
		} catch (RestClientException exception) {
			throw new DormServiceBadGatewayException(
					"Dorm service returned an invalid response", exception);
		}
	}
}
