package com.dormitory.auth_service.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.dormitory.auth_service.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {

	boolean existsByUsername(String username);

	boolean existsByEmail(String email);

	boolean existsByUsernameAndIdNot(String username, Long id);

	boolean existsByEmailAndIdNot(String email, Long id);

	Optional<User> findByIdAndDeletedFalse(Long id);

	Optional<User> findByUsernameAndDeletedFalse(String username);

	List<User> findByDeletedFalse();

	List<User> findByRoleIgnoreCaseAndDeletedFalse(String role);

	List<User> findByActiveAndDeletedFalse(boolean active);

	List<User> findByRoleIgnoreCaseAndActiveAndDeletedFalse(String role, boolean active);
}
