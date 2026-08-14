package com.libraryload.test.library.scheduler;

import com.libraryload.test.library.domain.Loan;
import com.libraryload.test.library.repository.LoanRepository;
import com.libraryload.test.library.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
@Slf4j
@RequiredArgsConstructor
public class LoanReminderScheduler {

    private final LoanRepository loanRepository;
    private final NotificationService notificationService;

    @Scheduled(cron = "${app.scheduling.reminder-cron:0 0 8 * * *}")
    @Transactional
    public void processDueReminders() {
        LocalDate targetDueDate = LocalDate.now().plusDays(2);
        List<Loan> dueLoans = loanRepository.findByReturnDateIsNullAndDueDateAndReminderSentAtIsNull(targetDueDate);

        log.info("Iniciando tarea programada de recordatorios para préstamos con vencimiento el {}", targetDueDate);

        for (Loan loan : dueLoans) {
            try {
                notificationService.sendDueReminder(loan);
                loan.setReminderSentAt(LocalDateTime.now());
                loanRepository.save(loan);
            } catch (Exception e) {
                log.error("Error al procesar el recordatorio para el préstamo ID {}: {}", loan.getId(), e.getMessage(), e);
            }
        }
        log.info("Tarea programada completada. Recordatorios procesados: {}", dueLoans.size());
    }
}
