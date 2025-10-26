const express = require('express');
const cors = require('cors');
const { query } = require('./db.js'); // Import the query helper

const app = express();
const port = 3003;

app.use(cors());
app.use(express.json());

// --- [Developer B] Personalization Service ---
// --- API Endpoints from API Contract.pdf (17, 18, 19) ---

// In a real app, you'd get this from a JWT token (from Developer A's User Service)
// ---
// !!! BUG FIX: Changed "user-1E23" to "user-123" to match the POST endpoint.
// ---
const HARDCODED_USER_ID = "user-123";

/*
 * MOCK DATA (Simulating Developer A's Market Data Service)
 * In a real app, you would make an API call to Developer A's service
 * e.g., fetch(`http://localhost:3001/api/v1/market/prices/batch?assetIds=BTC,ETH,SOL,ADA`)
 */
const mockMarketData = {
    "BTC": { name: "Bitcoin", price: 69500.00, priceChange24h: 2.5 },
    "ETH": { name: "Ethereum", price: 3400.00, priceChange24h: 1.2 },
    "SOL": { name: "Solana", price: 150.00, priceChange24h: 5.1 },
    "ADA": { name: "Cardano", price: 0.45, priceChange24h: -1.0 } // <-- BUG FIX: Added ADA
};

// 18. GET /api/v1/favorites
// Purpose: Get user's favorite assets with their market data
app.get('/api/v1/favorites', async (req, res) => {
    try {
        // 1. Get the user's favorite asset IDs from *our* database
        const sql = 'SELECT asset_id FROM "favorites" WHERE "user_id" = $1';
        const { rows } = await query(sql, [HARDCODED_USER_ID]); 
        
        // rows will be like [ { asset_id: 'BTC' }, { asset_id: 'SOL' } ]

        // 2. Fetch market data for these assets (Simulating call to Dev A)
        const detailedFavorites = rows.map(fav => {
            const marketData = mockMarketData[fav.asset_id];
            
            // If we have market data for this asset, create a full object
            if (marketData) {
                return {
                    assetId: fav.asset_id,
                    ...marketData // Spread the name, price, etc.
                };
            }
            // If market data is missing (e.g., mock data is old), filter it out
            return null; 
        }).filter(fav => fav !== null); // Remove any null entries

        res.status(200).json({ favorites: detailedFavorites });

    } catch (err) {
        console.error('[Personalization Service] Error fetching favorites:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 17. POST /api/v1/favorites
// Purpose: Add asset to favorites
app.post('/api/v1/favorites', async (req, res) => {
    const { assetId } = req.body;

    if (!assetId) {
        return res.status(400).json({ error: 'assetId is required' });
    }

    try {
        // Insert the new favorite. 
        // "ON CONFLICT" prevents duplicates and handles the 409 error for us.
        const sql = `
            INSERT INTO "favorites" ("user_id", "asset_id") 
            VALUES ($1, $2)
            ON CONFLICT ("user_id", "asset_id") DO NOTHING
            RETURNING *
        `;
        const { rows } = await query(sql, [HARDCODED_USER_ID, assetId.toUpperCase()]);

        if (rows.length > 0) {
            // Success, a new row was inserted
            res.status(201).json(rows[0]);
        } else {
            // No row was inserted, which means it was a conflict
            res.status(409).json({ error: 'This asset is already in your favorites.' });
        }

    } catch (err) {
        console.error('[Personalization Service] Error adding favorite:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// 19. DELETE /api/v1/favorites/{assetId}
// Purpose: Remove from favorites
app.delete('/api/v1/favorites/:assetId', async (req, res) => {
    const { assetId } = req.params;

    try {
        const sql = 'DELETE FROM "favorites" WHERE "user_id" = $1 AND "asset_id" = $2 RETURNING *';
        const { rows } = await query(sql, [HARDCODED_USER_ID, assetId.toUpperCase()]);

        if (rows.length > 0) {
            // Success, a row was deleted
            res.status(200).json({ message: 'Favorite removed successfully' });
        } else {
            // No row was deleted, which means it wasn't a favorite
            res.status(404).json({ error: 'Favorite not found' });
        }

    } catch (err) {
        console.error('[Personalization Service] Error deleting favorite:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});


app.listen(port, () => {
    console.log(`[Developer B] Personalization Service (PostgreSQL) running on http://localhost:${port}`);
});

