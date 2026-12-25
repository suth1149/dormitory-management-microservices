package com.dormitory.asset_service.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dormitory.asset_service.entity.Asset;
import com.dormitory.asset_service.exception.AssetNotFoundException;
import com.dormitory.asset_service.exception.DuplicateAssetCodeException;
import com.dormitory.asset_service.repository.AssetRepository;

@Service
@Transactional(readOnly = true)
public class AssetService {

	private final AssetRepository assetRepository;

	public AssetService(AssetRepository assetRepository) {
		this.assetRepository = assetRepository;
	}

	public List<Asset> findAll(String category, String status) {
		if (category != null && status != null) {
			return assetRepository.findByCategoryIgnoreCaseAndStatusIgnoreCaseAndDeletedFalse(category, status);
		}
		if (category != null) {
			return assetRepository.findByCategoryIgnoreCaseAndDeletedFalse(category);
		}
		if (status != null) {
			return assetRepository.findByStatusIgnoreCaseAndDeletedFalse(status);
		}
		return assetRepository.findByDeletedFalse();
	}

	public Asset findById(Long id) {
		return assetRepository.findByIdAndDeletedFalse(id)
				.orElseThrow(() -> new AssetNotFoundException(id));
	}

	@Transactional
	public Asset create(Asset asset) {
		if (assetRepository.existsByAssetCode(asset.getAssetCode())) {
			throw new DuplicateAssetCodeException(asset.getAssetCode());
		}

		asset.setId(null);
		return assetRepository.save(asset);
	}

	@Transactional
	public Asset update(Long id, Asset updatedAsset) {
		Asset asset = findById(id);

		if (assetRepository.existsByAssetCodeAndIdNot(updatedAsset.getAssetCode(), id)) {
			throw new DuplicateAssetCodeException(updatedAsset.getAssetCode());
		}

		asset.setAssetCode(updatedAsset.getAssetCode());
		asset.setName(updatedAsset.getName());
		asset.setCategory(updatedAsset.getCategory());
		asset.setQuantity(updatedAsset.getQuantity());
		asset.setStatus(updatedAsset.getStatus());
		return assetRepository.save(asset);
	}

	@Transactional
	public void delete(Long id) {
		Asset asset = assetRepository.findById(id)
				.orElseThrow(() -> new AssetNotFoundException(id));
		if (!asset.isDeleted()) {
			asset.setDeleted(true);
			asset.setDeletedAt(LocalDateTime.now());
			assetRepository.save(asset);
		}
	}

	@Transactional
	public Asset restore(Long id) {
		Asset asset = assetRepository.findById(id)
				.orElseThrow(() -> new AssetNotFoundException(id));
		if (asset.isDeleted()) {
			asset.setDeleted(false);
			asset.setDeletedAt(null);
			return assetRepository.save(asset);
		}
		return asset;
	}
}
