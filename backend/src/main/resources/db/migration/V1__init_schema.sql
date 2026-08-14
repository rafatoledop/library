CREATE TABLE statuses (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL
);

CREATE TABLE app_users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    blocked BOOLEAN NOT NULL DEFAULT FALSE,
    blocked_until TIMESTAMP,
    late_returns_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

CREATE TABLE books (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    isbn VARCHAR(20) NOT NULL UNIQUE,
    publication_year INT NOT NULL,
    status_id BIGINT NOT NULL REFERENCES statuses(id),
    cover_url VARCHAR(500),
    subjects TEXT,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

CREATE TABLE loans (
    id BIGSERIAL PRIMARY KEY,
    book_id BIGINT NOT NULL REFERENCES books(id),
    borrower_name VARCHAR(100) NOT NULL,
    borrower_email VARCHAR(150) NOT NULL,
    loan_date DATE NOT NULL,
    due_date DATE NOT NULL,
    return_date DATE,
    reminder_sent_at TIMESTAMP,
    overdue_notice_sent_at TIMESTAMP,
    is_late BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

CREATE TABLE reservations (
    id BIGSERIAL PRIMARY KEY,
    book_id BIGINT NOT NULL REFERENCES books(id),
    waiting_email VARCHAR(150) NOT NULL,
    request_date TIMESTAMP NOT NULL,
    status_id BIGINT NOT NULL REFERENCES statuses(id),
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

CREATE TABLE user_block_histories (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES app_users(id),
    admin_email VARCHAR(150) NOT NULL,
    action VARCHAR(50) NOT NULL,
    reason VARCHAR(255),
    change_date TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

INSERT INTO statuses (code, name) VALUES
('DISPONIBLE', 'Disponible para préstamo'),
('PRESTADO', 'Actualmente en préstamo'),
('RESERVADO', 'Reservado por usuario'),
('PENDIENTE', 'Reserva pendiente'),
('NOTIFICADO', 'Usuario notificado de disponibilidad'),
('CANCELADO', 'Reserva cancelada'),
('CUMPLIDO', 'Reserva satisfecha');
