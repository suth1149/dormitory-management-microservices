package com.dormitory.utility_service.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dormitory.utility_service.client.DormServiceClient;
import com.dormitory.utility_service.entity.UtilityBill;
import com.dormitory.utility_service.event.UtilityBillEventPublisher;
import com.dormitory.utility_service.exception.UtilityBillNotFoundException;
import com.dormitory.utility_service.repository.UtilityBillRepository;

@Service
@Transactional(readOnly = true)
public class UtilityBillService {

	private final UtilityBillRepository utilityBillRepository;
	private final DormServiceClient dormServiceClient;
	private final UtilityBillEventPublisher eventPublisher;

	public UtilityBillService(
			UtilityBillRepository utilityBillRepository,
			DormServiceClient dormServiceClient,
			UtilityBillEventPublisher eventPublisher) {
		this.utilityBillRepository = utilityBillRepository;
		this.dormServiceClient = dormServiceClient;
		this.eventPublisher = eventPublisher;
	}

	public List<UtilityBill> findAll(Long roomId, String billingMonth, String status) {
		return utilityBillRepository.findByFilters(roomId, billingMonth, status);
	}

	public UtilityBill findById(Long id) {
		return utilityBillRepository.findByIdAndDeletedFalse(id)
				.orElseThrow(() -> new UtilityBillNotFoundException(id));
	}

	@Transactional
	public UtilityBill create(UtilityBill utilityBill) {
		dormServiceClient.getRoom(utilityBill.getRoomId());
		utilityBill.setId(null);
		UtilityBill savedBill = utilityBillRepository.save(utilityBill);
		eventPublisher.publishBillCreated(savedBill);
		return savedBill;
	}

	@Transactional
	public UtilityBill update(Long id, UtilityBill updatedUtilityBill) {
		UtilityBill utilityBill = findById(id);
		if (!Objects.equals(utilityBill.getRoomId(), updatedUtilityBill.getRoomId())) {
			dormServiceClient.getRoom(updatedUtilityBill.getRoomId());
		}
		utilityBill.setRoomId(updatedUtilityBill.getRoomId());
		utilityBill.setBillingMonth(updatedUtilityBill.getBillingMonth());
		utilityBill.setElectricityKwh(updatedUtilityBill.getElectricityKwh());
		utilityBill.setWaterM3(updatedUtilityBill.getWaterM3());
		utilityBill.setTotalAmount(updatedUtilityBill.getTotalAmount());
		utilityBill.setStatus(updatedUtilityBill.getStatus());
		return utilityBillRepository.save(utilityBill);
	}

	@Transactional
	public void delete(Long id) {
		UtilityBill utilityBill = utilityBillRepository.findById(id)
				.orElseThrow(() -> new UtilityBillNotFoundException(id));
		if (!utilityBill.isDeleted()) {
			utilityBill.setDeleted(true);
			utilityBill.setDeletedAt(LocalDateTime.now());
			utilityBillRepository.save(utilityBill);
		}
	}

	@Transactional
	public UtilityBill restore(Long id) {
		UtilityBill utilityBill = utilityBillRepository.findById(id)
				.orElseThrow(() -> new UtilityBillNotFoundException(id));
		if (utilityBill.isDeleted()) {
			utilityBill.setDeleted(false);
			utilityBill.setDeletedAt(null);
			return utilityBillRepository.save(utilityBill);
		}
		return utilityBill;
	}
}
