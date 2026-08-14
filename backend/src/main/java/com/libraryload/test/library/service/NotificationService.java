package com.libraryload.test.library.service;

import com.libraryload.test.library.domain.AppUser;
import com.libraryload.test.library.domain.Loan;
import com.libraryload.test.library.domain.Reservation;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.time.format.DateTimeFormatter;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;
    private final String fromEmail;

    public NotificationService(JavaMailSender mailSender,
                               TemplateEngine templateEngine,
                               @Value("${app.mail.from:noreply@biblioteca.com}") String fromEmail) {
        this.mailSender = mailSender;
        this.templateEngine = templateEngine;
        this.fromEmail = fromEmail;
    }

    @Async
    public void sendLoanConfirmation(Loan loan) {
        sendLoanConfirmationSync(loan);
    }

    public void sendLoanConfirmationSync(Loan loan) {
        if (loan == null || loan.getBorrowerEmail() == null) {
            log.warn("No se pudo enviar confirmación de préstamo: Préstamo o email nulo");
            return;
        }

        Context context = new Context();
        context.setVariable("borrowerName", loan.getBorrowerName());
        context.setVariable("bookTitle", loan.getBook() != null ? loan.getBook().getTitle() : "N/A");
        context.setVariable("loanDate", loan.getLoanDate() != null ? loan.getLoanDate().format(DATE_FORMATTER) : "");
        context.setVariable("dueDate", loan.getDueDate() != null ? loan.getDueDate().format(DATE_FORMATTER) : "");

        String subject = "Confirmación de préstamo - " + (loan.getBook() != null ? loan.getBook().getTitle() : "");
        sendHtmlEmail(loan.getBorrowerEmail(), subject, "email/loan-confirmation", context);
    }

    @Async
    public void sendDueReminder(Loan loan) {
        sendDueReminderSync(loan);
    }

    public void sendDueReminderSync(Loan loan) {
        if (loan == null || loan.getBorrowerEmail() == null) {
            log.warn("No se pudo enviar recordatorio de vencimiento: Préstamo o email nulo");
            return;
        }

        Context context = new Context();
        context.setVariable("borrowerName", loan.getBorrowerName());
        context.setVariable("bookTitle", loan.getBook() != null ? loan.getBook().getTitle() : "N/A");
        context.setVariable("dueDate", loan.getDueDate() != null ? loan.getDueDate().format(DATE_FORMATTER) : "");

        String subject = "Recordatorio: Tu préstamo vence pronto - " + (loan.getBook() != null ? loan.getBook().getTitle() : "");
        sendHtmlEmail(loan.getBorrowerEmail(), subject, "email/due-reminder", context);
    }

    @Async
    public void sendUserBlockedNotice(AppUser user) {
        sendUserBlockedNoticeSync(user);
    }

    public void sendUserBlockedNoticeSync(AppUser user) {
        if (user == null || user.getEmail() == null) {
            log.warn("No se pudo enviar notificación de bloqueo: Usuario o email nulo");
            return;
        }

        Context context = new Context();
        context.setVariable("userName", user.getName());
        context.setVariable("lateReturnsCount", user.getLateReturnsCount());
        context.setVariable("blockedUntil", user.getBlockedUntil() != null ? user.getBlockedUntil().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")) : "Indefinido");

        String subject = "Aviso importante: Tu cuenta ha sido bloqueada";
        sendHtmlEmail(user.getEmail(), subject, "email/user-blocked", context);
    }

    @Async
    public void sendReservationAvailableNotice(Reservation reservation) {
        sendReservationAvailableNoticeSync(reservation);
    }

    public void sendReservationAvailableNoticeSync(Reservation reservation) {
        if (reservation == null || reservation.getWaitingEmail() == null) {
            log.warn("No se pudo enviar notificación de reserva disponible: Reserva o email nulo");
            return;
        }

        Context context = new Context();
        context.setVariable("waitingEmail", reservation.getWaitingEmail());
        context.setVariable("bookTitle", reservation.getBook() != null ? reservation.getBook().getTitle() : "N/A");

        String subject = "Libro disponible para retiro - " + (reservation.getBook() != null ? reservation.getBook().getTitle() : "");
        sendHtmlEmail(reservation.getWaitingEmail(), subject, "email/reservation-available", context);
    }

    private void sendHtmlEmail(String to, String subject, String templateName, Context context) {
        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
            
            String htmlContent = templateEngine.process(templateName, context);
            
            helper.setFrom(fromEmail);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);

            mailSender.send(mimeMessage);
            log.info("Correo enviado con éxito a [{}] con asunto [{}] usando plantilla [{}]", to, subject, templateName);
        } catch (MessagingException e) {
            log.error("Error al construir/enviar correo a [{}]: {}", to, e.getMessage(), e);
        } catch (Exception e) {
            log.error("Error inesperado en envío de correo a [{}]: {}", to, e.getMessage(), e);
        }
    }
}
