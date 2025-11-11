generate.js
// --- GEMINI API PROXY SERVER (Vercel Ready) ---
// This file is adapted to work as a serverless function on Vercel.

const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');

const app = express();

// --- IMPORTANT: API KEY HANDLING ---
// The API key MUST be set as an Environment Variable (GEMINI_API_KEY) in your Vercel project settings.
const GEMINI_API_KEY = process.env.GEMINI_API_KEY; 
// ------------------------------------------

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent';

// Middleware setup
// Enable CORS for all origins, allowing your Neocities site to talk to the proxy
app.use(cors());
app.use(express.json()); // To parse JSON request bodies

// --- Health Check Endpoint (Optional) ---
app.get('/', (req, res) => {
    res.send('Gemini Vercel Proxy is running! Use POST /generate to access the API.');
});

// --- Main Proxy Endpoint ---
app.post('/generate', async (req, res) => {
    // 1. Validate API Key
    if (!GEMINI_API_KEY) {
        return res.status(500).json({ 
            error: 'Server configuration error: GEMINI_API_KEY is missing.',
            details: 'Please set the GEMINI_API_KEY environment variable in your Vercel project settings.'
        });
    }

    // 2. Extract payload from client request body (sent by the Neocities HTML)
    const clientPayload = req.body;

    // 3. Forward request to Google's API
    try {
        // We append the key to the URL here on the server side (securely)
        const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(clientPayload)
        });

        // 4. Check for non-200 responses from Google
        if (!response.ok) {
            const errorBody = await response.text();
            console.error('Gemini API Error:', response.status, errorBody);
            return res.status(response.status).json({ 
                error: 'Failed to communicate with Gemini API.', 
                details: errorBody 
            });
        }

        // 5. Send the successful response back to the client (Neocities page)
        const geminiResponse = await response.json();
        res.json(geminiResponse);

    } catch (error) {
        console.error('Proxy Fetch Error:', error);
        res.status(500).json({ error: 'Internal proxy server error during API communication.' });
    }
});

// --- VERCEL EXPORT ---
// Export the app instance so Vercel can run it as a serverless function.
module.exports = app;