package com.libraryload.test.library;

import com.icegreen.greenmail.configuration.GreenMailConfiguration;
import com.icegreen.greenmail.junit5.GreenMailExtension;
import com.icegreen.greenmail.util.GreenMailUtil;
import com.icegreen.greenmail.util.ServerSetupTest;
import com.libraryload.test.library.domain.Book;
import com.libraryload.test.library.domain.Loan;
import com.libraryload.test.library.service.NotificationService;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.RegisterExtension;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(properties = "spring.mail.port=3025")
class GreenMailEmailIntegrationTest {

    @RegisterExtension
    static GreenMailExtension greenMail = new GreenMailExtension(ServerSetupTest.SMTP)
            .withConfiguration(GreenMailConfiguration.aConfig().withDisabledAuthentication());

    @Autowired
    private NotificationService notificationService;

    @Test
    void sendLoanConfirmation_ShouldDeliverEmailToGreenMailSmtpServer() throws Exception {
        Book book = new Book();
        book.setTitle("Design Patterns");

        Loan loan = new Loan();
        loan.setBorrowerName("Rafael Toledo");
        loan.setBorrowerEmail("rafael.test@correo.com");
        loan.setBook(book);
        loan.setLoanDate(LocalDate.now());
        loan.setDueDate(LocalDate.now().plusDays(14));

        notificationService.sendLoanConfirmationSync(loan);

        MimeMessage[] receivedMessages = greenMail.getReceivedMessages();
        assertEquals(1, receivedMessages.length, "El correo debe ser recibido por el servidor SMTP embebido de GreenMail");

        MimeMessage message = receivedMessages[0];
        assertEquals("rafael.test@correo.com", message.getAllRecipients()[0].toString());
        assertEquals("Confirmación de préstamo - Design Patterns", message.getSubject());

        String body = GreenMailUtil.getBody(message);
        assertTrue(body.contains("Design Patterns"));
        assertTrue(body.contains("Rafael Toledo"));
    }
}
