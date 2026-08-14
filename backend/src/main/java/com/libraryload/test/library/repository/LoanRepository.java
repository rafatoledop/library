package com.libraryload.test.library.repository;

import com.libraryload.test.library.domain.Loan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface LoanRepository extends JpaRepository<Loan, Long> {
    List<Loan> findByBorrowerEmail(String borrowerEmail);

    @Query("SELECT COUNT(l) FROM Loan l WHERE l.borrowerEmail = :email AND l.isLate = true AND l.returnDate >= :sinceDate")
    long countLateReturnsInLast90Days(@Param("email") String email, @Param("sinceDate") LocalDate sinceDate);

    long countByReturnDateIsNull();

    List<Loan> findByReturnDateIsNullAndDueDateAndReminderSentAtIsNull(LocalDate dueDate);
}
