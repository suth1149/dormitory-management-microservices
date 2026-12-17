package com.dormitory.dorm_service.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dormitory.dorm_service.entity.Bed;
import com.dormitory.dorm_service.exception.BedNotFoundException;
import com.dormitory.dorm_service.exception.DuplicateBedCodeException;
import com.dormitory.dorm_service.repository.BedRepository;

@Service
@Transactional(readOnly = true)
public class BedService {

	private final BedRepository bedRepository;

	public BedService(BedRepository bedRepository) {
		this.bedRepository = bedRepository;
	}

	public List<Bed> findAll(Long roomId, String status) {
		if (roomId != null && status != null) {
			return bedRepository.findByRoomIdAndStatusIgnoreCase(roomId, status);
		}
		if (roomId != null) {
			return bedRepository.findByRoomId(roomId);
		}
		if (status != null) {
			return bedRepository.findByStatusIgnoreCase(status);
		}
		return bedRepository.findAll();
	}

	public Bed findById(Long id) {
		return bedRepository.findById(id)
				.orElseThrow(() -> new BedNotFoundException(id));
	}

	@Transactional
	public Bed create(Bed bed) {
		if (bedRepository.existsByBedCode(bed.getBedCode())) {
			throw new DuplicateBedCodeException(bed.getBedCode());
		}

		bed.setId(null);
		return bedRepository.save(bed);
	}

	@Transactional
	public Bed update(Long id, Bed updatedBed) {
		Bed bed = findById(id);

		if (bedRepository.existsByBedCodeAndIdNot(updatedBed.getBedCode(), id)) {
			throw new DuplicateBedCodeException(updatedBed.getBedCode());
		}

		bed.setBedCode(updatedBed.getBedCode());
		bed.setRoomId(updatedBed.getRoomId());
		bed.setStatus(updatedBed.getStatus());
		return bedRepository.save(bed);
	}

	@Transactional
	public void delete(Long id) {
		Bed bed = findById(id);
		bedRepository.delete(bed);
	}
}
