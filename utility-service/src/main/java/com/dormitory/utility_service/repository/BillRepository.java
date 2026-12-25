package com.dormitory.utility_service.repository;

import com.dormitory.utility_service.entity.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BillRepository extends JpaRepository<Bill, Long> {
    List<Bill> findByRoomId(Long roomId);
    List<Bill> findByRoomIdAndBillingMonth(Long roomId, String billingMonth);
}

