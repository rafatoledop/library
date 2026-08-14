-- Usuario Administrador por defecto
-- Email: admin@biblioteca.com | Password: admin123 (BCrypt hash)
INSERT INTO app_users (name, email, password, role, blocked, late_returns_count, created_at, updated_at)
VALUES (
    'Administrador del Sistema',
    'admin@biblioteca.com',
    '$2a$10$Lonqv8.co2xcAUnLm07SReGBf1w4yrx9ViwR1dpda.hgMrkiyLeRm',
    'ADMIN',
    FALSE,
    0,
    NOW(),
    NOW()
) ON CONFLICT (email) DO NOTHING;
