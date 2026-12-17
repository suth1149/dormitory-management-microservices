package com.dormitory.asset_service.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.dormitory.asset_service.entity.Asset;

public interface AssetRepository extends JpaRepository<Asset, Long> {

	boolean existsByAssetCode(String assetCode);

	boolean existsByAssetCodeAndIdNot(String assetCode, Long id);

	List<Asset> findByCategoryIgnoreCase(String category);

	List<Asset> findByStatusIgnoreCase(String status);

	List<Asset> findByCategoryIgnoreCaseAndStatusIgnoreCase(String category, String status);
}
