package com.dormitory.dorm_service.controller;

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

import com.dormitory.dorm_service.entity.Bed;
import com.dormitory.dorm_service.service.BedService;

@RestController
@RequestMapping("/api/beds")
public class BedController {

	private final BedService bedService;

	public BedController(BedService bedService) {
		this.bedService = bedService;
	}

	@GetMapping
	public List<Bed> findAll(
			@RequestParam(required = false) Long roomId,
			@RequestParam(required = false) String status) {
		return bedService.findAll(roomId, status);
	}

	@GetMapping("/{id}")
	public Bed findById(@PathVariable Long id) {
		return bedService.findById(id);
	}

	@PostMapping
	public ResponseEntity<Bed> create(@Valid @RequestBody Bed bed) {
		Bed createdBed = bedService.create(bed);
		return ResponseEntity.created(URI.create("/api/beds/" + createdBed.getId()))
				.body(createdBed);
	}

	@PutMapping("/{id}")
	public Bed update(@PathVariable Long id, @Valid @RequestBody Bed bed) {
		return bedService.update(id, bed);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		bedService.delete(id);
		return ResponseEntity.noContent().build();
	}

	@PatchMapping("/{id}/restore")
	public Bed restore(@PathVariable Long id) {
		return bedService.restore(id);
	}
}
