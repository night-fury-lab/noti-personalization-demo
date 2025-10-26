/*
 * NEWS SERVICE (Developer B)
 * === DUMMY DATA VERSION ===
 *
 * This service does NOT connect to the PostgreSQL database.
 * It simulates fetching data from an external news API.
 */

const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

// This service runs on Port 3004
const PORT = 3004;

// --- DUMMY DATA ---
// This is our mock news feed, simulating an external API response.
// It matches the format from the API Contract (Endpoint 20).
const mockNewsData = [
    {
        id: "news-001",
        title: "Bitcoin Surges Past $70,000 Amidst New Market Optimism",
        summary: "Bitcoin (BTC) has broken a key resistance level, reaching new all-time highs as institutional interest grows.",
        url: "https://example.com/news/btc-surges-70k",
        source: "CryptoNews Daily",
        publishedAt: "2025-10-26T10:30:00Z"
    },
    {
        id: "news-002",
        title: "Ethereum 'Dencun' Upgrade Successfully Deployed on Mainnet",
        summary: "The much-anticipated 'Dencun' upgrade for Ethereum is now live, promising significantly lower transaction fees for Layer 2 rollups.",
        url: "https://example.com/news/eth-dencun-upgrade",
        source: "DeFi Times",
        publishedAt: "2025-10-25T14:00:00Z"
    },
    {
        id: "news-003",
        title: "Solana Labs Announces New Mobile 'Chapter 2' Device",
        summary: "Following the success of 'Saga', Solana Labs has announced a new, more affordable mobile device to further integrate web3.",
        url: "https://example.com/news/solana-chapter-2",
        source: "Web3 Wire",
        publishedAt: "2025-10-25T09:15:00Z"
    },
    {
        id: "news-004",
        title: "SEC Delays Decision on Spot Ethereum ETFs Again",
        summary: "The U.S. Securities and Exchange Commission has once again postponed its decision on several spot Ethereum ETF applications.",
        url: "https://example.com/news/sec-delays-eth-etf",
        source: "Regulation Today",
        publishedAt: "2025-10-24T18:00:00Z"
    },
    {
        id: "news-005",
        title: "Chainlink (LINK) Partners with Major Banking Consortium for CCIP",
        summary: "Chainlink's Cross-Chain Interoperability Protocol (CCIP) has been selected by a consortium of major banks for tokenization pilots.",
        url: "https://example.com/news/chainlink-ccip-banks",
        source: "The Block",
        publishedAt: "2025-10-24T11:00:00Z"
    }
];

// --- API Endpoints (from API Contract.pdf) ---

// 20. GET /api/v1/news
app.get('/api/v1/news', (req, res) => {
    // Get pagination query params, with default values
    const limit = parseInt(req.query.limit) || 10;
    const offset = parseInt(req.query.offset) || 0;

    // Slice the dummy data to simulate pagination
    const paginatedNews = mockNewsData.slice(offset, offset + limit);
    
    console.log(`[News Service] Serving ${paginatedNews.length} articles (limit: ${limit}, offset: ${offset})`);
    
    res.status(200).json({ news: paginatedNews });
});

// 21. GET /api/v1/news/{newsId}
// (Note: The API contract has a typo 'newsld', we'll use 'newsId')
app.get('/api/v1/news/:newsId', (req, res) => {
    const { newsId } = req.params;
    
    // Find the single article from our dummy data
    const article = mockNewsData.find(item => item.id === newsId);

    if (article) {
        console.log(`[News Service] Serving single article: ${newsId}`);
        res.status(200).json({ article: article });
    } else {
        console.log(`[News Service] Article not found: ${newsId}`);
        res.status(404).json({ error: 'Article not found' });
    }
});

app.listen(PORT, () => {
    console.log(`[Developer B] News Service (Dummy Data) running on http://localhost:${PORT}`);
});

