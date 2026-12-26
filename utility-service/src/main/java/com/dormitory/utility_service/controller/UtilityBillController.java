package com.dormitory.utility_service.controller;

import java.net.URI;
import java.util.List;

import jakarta.validation.Valid;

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

import com.dormitory.utility_service.entity.UtilityBill;
import com.dormitory.utility_service.service.UtilityBillService;

@RestController
@RequestMapping("/api/utility-bills")
public class UtilityBillController {

	private final UtilityBillService utilityBillService;

	public UtilityBillController(UtilityBillService utilityBillService) {
		this.utilityBillService = utilityBillService;
	}

	@GetMapping
	public List<UtilityBill> findAll(
			@RequestParam(required = false) Long roomId,
			@RequestParam(required = false) String billingMonth,
			@RequestParam(required = false) String status) {
		return utilityBillService.findAll(roomId, billingMonth, status);
	}

	@GetMapping("/{id}")
	public UtilityBill findById(@PathVariable Long id) {
		return utilityBillService.findById(id);
	}

	@GetMapping("/my")
	public List<UtilityBill> findMyBills() {
		return utilityBillService.findAll(null, null, null).stream()
				.filter(b -> !b.isDeleted())
				.toList();
	}

	@PostMapping
	public ResponseEntity<UtilityBill> create(@Valid @RequestBody UtilityBill utilityBill) {
		UtilityBill createdUtilityBill = utilityBillService.create(utilityBill);
		return ResponseEntity.created(URI.create("/api/utility-bills/" + createdUtilityBill.getId()))
				.body(createdUtilityBill);
	}

	@PutMapping("/{id}")
	public UtilityBill update(
			@PathVariable Long id,
			@Valid @RequestBody UtilityBill utilityBill) {
		return utilityBillService.update(id, utilityBill);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		utilityBillService.delete(id);
		return ResponseEntity.noContent().build();
	}

	@PatchMapping("/{id}/restore")
	public UtilityBill restore(@PathVariable Long id) {
		return utilityBillService.restore(id);
	}
}
