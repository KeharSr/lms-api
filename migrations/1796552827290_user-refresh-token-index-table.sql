-- Up Migration
CREATE INDEX user_id_index ON refresh_tokens(user_id) WHERE revoked_at IS NULL;

-- Down Migration