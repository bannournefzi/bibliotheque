-- Compte ADMIN de test (email: admin@bibliotheque.fr / mot de passe: Admin123!)
-- Hash BCrypt de "Admin123!" — réexécutable sans doublon grâce à la clé unique sur email.
INSERT INTO users (firstname, lastname, email, password, role, enabled)
VALUES ('Admin', 'Bibliothèque', 'admin@bibliotheque.fr', '$2a$10$1y1pWJ851xR6xLaYwAku6e3okLjU7ndZT6fm2vBqOXYEFs.jfOV96', 'ADMIN', 1)
ON DUPLICATE KEY UPDATE email = email;

-- Migration : les comptes créés avant la vérification email restent actifs.
UPDATE users SET enabled = 1 WHERE enabled IS NULL;