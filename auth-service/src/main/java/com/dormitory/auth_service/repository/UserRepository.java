package com.dormitory.auth_service.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.dormitory.auth_service.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {

	boolean existsByUsername(String username);

	boolean existsByEmail(String email);

	boolean existsByUsernameAndIdNot(String username, Long id);

	boolean existsByEmailAndIdNot(String email, Long id);

	List<User> findByRoleIgnoreCase(String role);

	List<User> findByActive(boolean active);

	List<User> findByRoleIgnoreCaseAndActive(String role, boolean active);
}
