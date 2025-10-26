/*
 * SQL Seed File for Developer B's services
 * This script inserts dummy data into the 'alerts' and 'favorites' tables.
 * This makes it easy to test your GET endpoints right away.
 *
 * NOTE: The user_id 'user-123' is hard-coded in the service files
 * (as a // TODO) so this data will be found immediately.
 */

-- ---
-- 1. Seed `favorites` table (for personalization-service)
-- ---
INSERT INTO "favorites" ("user_id", "asset_id")
VALUES
    ('user-123', 'BTC'),
    ('user-123', 'ETH'),
    ('user-123', 'SOL')
ON CONFLICT ("user_id", "asset_id") DO NOTHING; -- Safe to re-run

-- ---
-- 2. Seed `alerts` table (for notification-service)
-- ---
-- (Clear the table first if you want to re-run this)
-- DELETE FROM "alerts" WHERE "user_id" = 'user-123';
INSERT INTO "alerts" ("user_id", "asset_id", "type", "condition", "value", "active")
VALUES
    ('user-123', 'BTC', 'price', 'above', 70000, true),
    ('user-123', 'BTC', 'price', 'below', 65000, true),
    ('user-123', 'ETH', 'price', 'below', 3000, true),
    ('user-123', 'DOGE', 'price', 'above', 0.25, false); -- A deactivated alert

COMMIT;

/*
 * To check:
 * SELECT * FROM "favorites";
 * SELECT * FROM "alerts";
 */

