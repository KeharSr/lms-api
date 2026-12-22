-- Up Migration

CREATE TYPE role AS ENUM ('ADMIN', 'INSTRUCTOR', 'STUDENT');

CREATE TABLE users(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    user_role role NOT NULL DEFAULT 'STUDENT',
    password_hash TEXT NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);



-- Down Migration
DELETE FROM users WHERE email = 'keharojha56@gmail.com'
