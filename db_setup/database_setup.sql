/*
 * SQL Schema for Developer B's services
 * Creates the tables required for the Notification and Personalization services.
 * Run this file once in your PostgreSQL database (e.g., `dacpt_db`).
 */

-- ---
-- 1. Table for Notification Service (DACPT-24)
-- ---
CREATE TABLE IF NOT EXISTS "alerts" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "user_id" VARCHAR(255) NOT NULL, -- This ID comes from Developer A's User Service
    "asset_id" VARCHAR(100) NOT NULL, -- e.g., "BTC", "ETH"
    "type" VARCHAR(50) NOT NULL DEFAULT 'price', -- e.g., 'price', 'percentage'
    "condition" VARCHAR(50) NOT NULL, -- 'above' or 'below'
    "value" NUMERIC(20, 8) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ---
-- 2. Table for Personalization Service (DACPT-21)
-- ---
CREATE TABLE IF NOT EXISTS "favorites" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "user_id" VARCHAR(255) NOT NULL, -- This ID comes from Developer A's User Service
    "asset_id" VARCHAR(100) NOT NULL, -- e.g., "BTC", "ETH"
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Ensure a user can only favorite an asset once
    UNIQUE("user_id", "asset_id")
);

-- Add indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_alerts_user_id ON "alerts" ("user_id");
CREATE INDEX IF NOT EXISTS idx_alerts_active ON "alerts" ("active", "asset_id");
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON "favorites" ("user_id");

COMMIT;

/* * To check:
 * \dt
 * \d alerts
 * \d favorites
 */
