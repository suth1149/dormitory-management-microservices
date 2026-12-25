package com.dormitory.asset_service.controller;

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

import com.dormitory.asset_service.entity.Asset;
import com.dormitory.asset_service.service.AssetService;

@RestController
@RequestMapping("/api/assets")
public class AssetController {

	private final AssetService assetService;

	public AssetController(AssetService assetService) {
		this.assetService = assetService;
	}

	@GetMapping
	public List<Asset> findAll(
			@RequestParam(required = false) String category,
			@RequestParam(required = false) String status) {
		return assetService.findAll(category, status);
	}

	@GetMapping("/{id}")
	public Asset findById(@PathVariable Long id) {
		return assetService.findById(id);
	}

	@PostMapping
	public ResponseEntity<Asset> create(@Valid @RequestBody Asset asset) {
		Asset createdAsset = assetService.create(asset);
		return ResponseEntity.created(URI.create("/api/assets/" + createdAsset.getId()))
				.body(createdAsset);
	}

	@PutMapping("/{id}")
	public Asset update(@PathVariable Long id, @Valid @RequestBody Asset asset) {
		return assetService.update(id, asset);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		assetService.delete(id);
		return ResponseEntity.noContent().build();
	}

	@PatchMapping("/{id}/restore")
	public Asset restore(@PathVariable Long id) {
		return assetService.restore(id);
	}
}
