package com.bibliotheque.bibliotheque.Auth.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendResetPasswordEmail(String to, String resetLink) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true);

        helper.setTo(to);
        helper.setSubject("Réinitialisation de votre mot de passe");
        helper.setText(
                "<p>Bonjour,</p>" +
                        "<p>Vous avez demandé la réinitialisation de votre mot de passe.</p>" +
                        "<p>Cliquez sur ce lien pour le réinitialiser (valable 15 minutes) :</p>" +
                        "<a href=\"" + resetLink + "\">" + resetLink + "</a>" +
                        "<p>Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.</p>",
                true
        );

        mailSender.send(message);
    }

    public void sendActivationEmail(String to, String activationLink) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true);

        helper.setTo(to);
        helper.setSubject("Activation de votre compte");
        helper.setText(
                "<p>Bonjour,</p>" +
                        "<p>Bienvenue sur la bibliothèque !</p>" +
                        "<p>Cliquez sur ce lien pour activer votre compte :</p>" +
                        "<a href=\"" + activationLink + "\">" + activationLink + "</a>" +
                        "<p>Si vous n'êtes pas à l'origine de cette inscription, ignorez cet email.</p>",
                true
        );

        mailSender.send(message);
    }
}
