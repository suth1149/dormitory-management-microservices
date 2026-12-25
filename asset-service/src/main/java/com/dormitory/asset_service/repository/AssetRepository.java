package com.dormitory.asset_service.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.dormitory.asset_service.entity.Asset;

public interface AssetRepository extends JpaRepository<Asset, Long> {

	boolean existsByAssetCode(String assetCode);

	boolean existsByAssetCodeAndIdNot(String assetCode, Long id);

	Optional<Asset> findByIdAndDeletedFalse(Long id);

	List<Asset> findByDeletedFalse();

	List<Asset> findByCategoryIgnoreCaseAndDeletedFalse(String category);

	List<Asset> findByStatusIgnoreCaseAndDeletedFalse(String status);

	List<Asset> findByCategoryIgnoreCaseAndStatusIgnoreCaseAndDeletedFalse(String category, String status);
}
