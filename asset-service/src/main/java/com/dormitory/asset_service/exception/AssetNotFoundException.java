package com.dormitory.asset_service.exception;

public class AssetNotFoundException extends RuntimeException {

	public AssetNotFoundException(Long id) {
		super("Asset not found with id: " + id);
	}
}
