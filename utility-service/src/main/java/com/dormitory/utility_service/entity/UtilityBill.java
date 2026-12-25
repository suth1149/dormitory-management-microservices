package com.dormitory.utility_service.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "utility_bills")
public class UtilityBill {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@NotNull
	@Column(nullable = false)
	private Long roomId;

	@NotBlank
	@Column(nullable = false)
	private String billingMonth;

	@NotNull
	@Min(0)
	@Column(nullable = false)
	private Integer electricityKwh = 0;

	@NotNull
	@Min(0)
	@Column(nullable = false)
	private Integer waterM3 = 0;

	@NotNull
	@DecimalMin("0.0")
	@Column(nullable = false, precision = 12, scale = 2)
	private BigDecimal totalAmount = BigDecimal.ZERO;

	@NotBlank
	@Column(nullable = false)
	private String status = "UNPAID";

	@Column(nullable = false)
	private boolean deleted = false;

	private LocalDateTime deletedAt;

	public UtilityBill() {
	}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Long getRoomId() {
		return roomId;
	}

	public void setRoomId(Long roomId) {
		this.roomId = roomId;
	}

	public String getBillingMonth() {
		return billingMonth;
	}

	public void setBillingMonth(String billingMonth) {
		this.billingMonth = billingMonth;
	}

	public Integer getElectricityKwh() {
		return electricityKwh;
	}

	public void setElectricityKwh(Integer electricityKwh) {
		this.electricityKwh = electricityKwh;
	}

	public Integer getWaterM3() {
		return waterM3;
	}

	public void setWaterM3(Integer waterM3) {
		this.waterM3 = waterM3;
	}

	public BigDecimal getTotalAmount() {
		return totalAmount;
	}

	public void setTotalAmount(BigDecimal totalAmount) {
		this.totalAmount = totalAmount;
	}

	public String getStatus() {
		return status;
	}

	public void setStatus(String status) {
		this.status = status;
	}

	public boolean isDeleted() {
		return deleted;
	}

	public void setDeleted(boolean deleted) {
		this.deleted = deleted;
	}

	public LocalDateTime getDeletedAt() {
		return deletedAt;
	}

	public void setDeletedAt(LocalDateTime deletedAt) {
		this.deletedAt = deletedAt;
	}
}
