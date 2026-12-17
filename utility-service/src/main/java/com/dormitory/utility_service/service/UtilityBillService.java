package com.dormitory.utility_service.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dormitory.utility_service.client.DormServiceClient;
import com.dormitory.utility_service.entity.UtilityBill;
import com.dormitory.utility_service.exception.UtilityBillNotFoundException;
import com.dormitory.utility_service.repository.UtilityBillRepository;

@Service
@Transactional(readOnly = true)
public class UtilityBillService {

	private final UtilityBillRepository utilityBillRepository;
	private final DormServiceClient dormServiceClient;

	public UtilityBillService(
			UtilityBillRepository utilityBillRepository,
			DormServiceClient dormServiceClient) {
		this.utilityBillRepository = utilityBillRepository;
		this.dormServiceClient = dormServiceClient;
	}

	public List<UtilityBill> findAll(Long roomId, String billingMonth, String status) {
		return utilityBillRepository.findByFilters(roomId, billingMonth, status);
	}

	public UtilityBill findById(Long id) {
		return utilityBillRepository.findById(id)
				.orElseThrow(() -> new UtilityBillNotFoundException(id));
	}

	@Transactional
	public UtilityBill create(UtilityBill utilityBill) {
		dormServiceClient.getRoom(utilityBill.getRoomId());
		utilityBill.setId(null);
		return utilityBillRepository.save(utilityBill);
	}

	@Transactional
	public UtilityBill update(Long id, UtilityBill updatedUtilityBill) {
		UtilityBill utilityBill = findById(id);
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
		utilityBillRepository.delete(findById(id));
	}
}
