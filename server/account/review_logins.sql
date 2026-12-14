-- Fixed sign-in for Google Play reviewers (applied in prod 2026-12-14).
-- Rows are inserted by hand: code_hash = sha256(email || ':' || code).
-- The code itself and its hash are never stored in git.
CREATE TABLE IF NOT EXISTS aquaterra_review_logins (
  email      text PRIMARY KEY,
  code_hash  text NOT NULL,
  enabled    boolean NOT NULL DEFAULT true,
  note       text,
  created_at timestamptz NOT NULL DEFAULT now()
);
