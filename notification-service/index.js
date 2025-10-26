const express = require('express');
const cors = require('cors');
const { query } = require('./db.js'); // Import the query helper
const crypto = require('crypto');

const app = express();
const PORT = 3002;

app.use(cors());
app.use(express.json());

// --- MOCKING Dev A's Market Data Service ---
// This is a fake object to simulate Developer A's service.
// This is used by the background worker.
const mockMarketData = {
    'BTC': { price: 71000 },
    'ETH': { price: 2900 },
    'SOL': { price: 150 },
};

// --- API Endpoints for Notification Service ---

/**
 * 13. POST /api/v1/alerts
 * Purpose: Create new price alert
 * Request: { assetId: string, type: 'price', condition: 'above' | 'below', value: number }
 *
 * --- THIS IS THE FIXED ENDPOINT ---
 */
app.post('/api/v1/alerts', async (req, res) => {
    // TODO: Get real userId from auth token
    const userId = "user-123"; 
    const { assetId, type = 'price', condition, value } = req.body;

    if (!assetId || !condition || value === undefined) {
        return res.status(400).json({ error: 'assetId, condition, and value are required' });
    }

    try {
        const newId = crypto.randomUUID();
        const active = true; // Explicitly define the value
        
        const sql = `
            INSERT INTO "alerts" ("id", "user_id", "asset_id", "type", "condition", "value", "active") 
            VALUES ($1, $2, $3, $4, $5, $6, $7)  -- Use $7 for the 'active' placeholder
            RETURNING *
        `;
        
        // Add 'active' to the values array
        const values = [newId, userId, assetId, type, condition, value, active];
        
        const { rows } = await query(sql, values);
        
        console.log(`[Notification Service] Alert created for user ${userId}:`, rows[0]);
        res.status(201).json(rows[0]);
    } catch (err) {
        console.error('[Notification Service] Error creating alert:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * 14. GET /api/v1/alerts
 * Purpose: Get user's alerts
 */
app.get('/api/v1/alerts', async (req, res) => {
    // TODO: Get real userId from auth token
    const userId = "user-123"; 

    try {
        const sql = 'SELECT * FROM "alerts" WHERE "user_id" = $1';
        const { rows } = await query(sql, [userId]);
        console.log(`[Notification Service] Fetched ${rows.length} alerts for user ${userId}`);
        res.status(200).json({ alerts: rows });
    } catch (err) {
        console.error('[Notification Service] Error fetching alerts:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * 15. PUT /api/v1/alerts/{alertId}
 * Purpose: Update alert
 * Request: { condition?: string, value?: number, active?: boolean }
 */
app.put('/api/v1/alerts/:alertId', async (req, res) => {
    // TODO: Get real userId from auth token
    const userId = "user-123";
    const { alertId } = req.params;
    const { condition, value, active } = req.body;

    try {
        // 1. Get the current alert from the DB
        const getSql = 'SELECT * FROM "alerts" WHERE "id" = $1 AND "user_id" = $2';
        const { rows: currentRows } = await query(getSql, [alertId, userId]);

        if (currentRows.length === 0) {
            return res.status(404).json({ error: 'Alert not found for this user.' });
        }

        const currentAlert = currentRows[0];

        // 2. Build the new, updated object
        // Use the new value if provided, otherwise default to the current value
        const updatedAlert = {
            condition: condition !== undefined ? condition : currentAlert.condition,
            value: value !== undefined ? value : currentAlert.value,
            active: active !== undefined ? active : currentAlert.active,
        };

        // 3. Run the UPDATE query with all fields
        const updateSql = `
            UPDATE "alerts" 
            SET "condition" = $1, "value" = $2, "active" = $3
            WHERE "id" = $4 AND "user_id" = $5
            RETURNING *
        `;
        
        const updateValues = [
            updatedAlert.condition,
            updatedAlert.value,
            updatedAlert.active,
            alertId,
            userId
        ];

        const { rows: updatedRows } = await query(updateSql, updateValues);

        console.log(`[Notification Service] Alert updated for user ${userId}:`, updatedRows[0]);
        res.status(200).json(updatedRows[0]);

    } catch (err) {
        console.error('[Notification Service] Error updating alert:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});


/**
 * 16. DELETE /api/v1/alerts/{alertId}
 * Purpose: Delete alert
 */
app.delete('/api/v1/alerts/:alertId', async (req, res) => {
    // TODO: Get real userId from auth token
    const userId = "user-123";
    const { alertId } = req.params;

    try {
        const sql = 'DELETE FROM "alerts" WHERE "id" = $1 AND "user_id" = $2 RETURNING *';
        const { rows } = await query(sql, [userId, alertId]);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Alert not found for this user.' });
        }

        console.log(`[Notification Service] Alert deleted for user ${userId}:`, rows[0]);
        res.status(200).json({ 
            message: `Alert '${alertId}' deleted successfully for user ${userId}.`
        });
    } catch (err) {
        console.error('[Notification Service] Error deleting alert:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});


// --- Background Worker ---
// This simulates the service that checks for price triggers.

const checkAlerts = async () => {
    console.log('\n[Notification Worker] Checking for alert triggers...');
    
    try {
        const { rows: activeAlerts } = await query('SELECT * FROM "alerts" WHERE "active" = true');
        
        if (activeAlerts.length === 0) {
            console.log('[Notification Worker] No active alerts to check.');
            return;
        }

        // In a real app, you'd fetch from Dev A's service
        // const prices = await fetch('http://localhost:3001/api/v1/market/prices/batch?assetIds=...')
        const prices = mockMarketData;

        for (const alert of activeAlerts) {
            const currentPrice = prices[alert.asset_id]?.price;
            if (!currentPrice) continue; // No price data for this asset

            const alertValue = parseFloat(alert.value);
            let triggered = false;

            if (alert.condition === 'above' && currentPrice > alertValue) {
                triggered = true;
            }
            if (alert.condition === 'below' && currentPrice < alertValue) {
                triggered = true;
            }

            if (triggered) {
                console.log(`[Notification Worker] TRIGGERED! User ${alert.user_id}, Asset ${alert.asset_id} ${alert.condition} ${alertValue}. Current price: ${currentPrice}`);
                
                // TODO: Send email or push notification
                
                // Deactivate the alert so it doesn't fire again
                await query('UPDATE "alerts" SET "active" = false WHERE "id" = $1', [alert.id]);
            }
        }
    } catch (err) {
        console.error('[Notification Worker] Error checking alerts:', err);
    }
};

// Start the server
app.listen(PORT, () => {
    console.log(`[Developer B] Notification Service (PostgreSQL) running on http://localhost:${PORT}`);
    
    // Start the background worker
    setInterval(checkAlerts, 10000); // Check every 10 seconds
});

