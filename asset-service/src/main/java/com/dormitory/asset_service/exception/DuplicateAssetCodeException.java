package com.dormitory.asset_service.exception;

public class DuplicateAssetCodeException extends RuntimeException {

	public DuplicateAssetCodeException(String assetCode) {
		super("An asset with code '" + assetCode + "' already exists");
	}
}
