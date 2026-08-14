package com.libraryload.test.library.repository;

import com.libraryload.test.library.domain.UserBlockHistory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserBlockHistoryRepository extends JpaRepository<UserBlockHistory, Long> {
}
