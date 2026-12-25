package com.dormitory.utility_service.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.dormitory.utility_service.entity.UtilityBill;

public interface UtilityBillRepository extends JpaRepository<UtilityBill, Long> {

	Optional<UtilityBill> findByIdAndDeletedFalse(Long id);

	@Query("""
			SELECT bill FROM UtilityBill bill
			WHERE bill.deleted = false
				AND (:roomId IS NULL OR bill.roomId = :roomId)
				AND (:billingMonth IS NULL OR bill.billingMonth = :billingMonth)
				AND (:status IS NULL OR LOWER(bill.status) = LOWER(:status))
			""")
	List<UtilityBill> findByFilters(
			@Param("roomId") Long roomId,
			@Param("billingMonth") String billingMonth,
			@Param("status") String status);
}
