import express from 'express';
import cors from 'cors';
import { nanoid } from 'nanoid';
import 'dotenv/config';
import { log } from '../Logging_Middleware/logger.js';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

const urlDatabase = new Map();

app.post('/shorturls', async (req, res) => {
    const { url, validity, shortcode: customShortcode } = req.body;

    if (!url) {
        await log('backend', 'error', 'handler', 'Missing URL in request body');
        return res.status(400).json({ error: 'URL is required' });
    }

    try {
        new URL(url);
    } catch (error) {
        await log('backend', 'error', 'handler', `Invalid URL format: ${url}`);
        return res.status(400).json({ error: 'Invalid URL format' });
    }

    let shortcode = customShortcode;
    if (shortcode) {
        if (urlDatabase.has(shortcode)) {
            await log('backend', 'warn', 'service', `Custom shortcode collision: ${shortcode}`);
            return res.status(409).json({ error: 'Custom shortcode already in use' });
        }
    } else {
        shortcode = nanoid(7);
        while (urlDatabase.has(shortcode)) {
            shortcode = nanoid(7);
        }
    }

    const validityMinutes = validity ? parseInt(validity, 10) : 30;
    const createdAt = new Date();
    const expiry = new Date(createdAt.getTime() + validityMinutes * 60 * 1000);

    const data = {
        originalUrl: url,
        createdAt: createdAt.toISOString(),
        expiry: expiry.toISOString(),
        clicks: [],
        totalClicks: 0,
    };

    urlDatabase.set(shortcode, data);

    const host = req.get('host');
    const shortLink = `${req.protocol}://${host}/${shortcode}`;

    await log('backend', 'info', 'service', `Short URL created: ${shortLink} for ${url}`);
    res.status(201).json({ shortLink, expiry: data.expiry });
});

app.get('/shorturls/:shortcode', async (req, res) => {
    const { shortcode } = req.params;
    const data = urlDatabase.get(shortcode);

    if (!data) {
        await log('backend', 'error', 'handler', `Statistics lookup failed for non-existent shortcode: ${shortcode}`);
        return res.status(404).json({ error: 'Shortcode not found' });
    }

    await log('backend', 'info', 'service', `Statistics retrieved for ${shortcode}`);
    res.status(200).json({
        originalUrl: data.originalUrl,
        createdAt: data.createdAt,
        expiresAt: data.expiry,
        totalClicks: data.totalClicks,
        clicks: data.clicks,
    });
});

app.get('/:shortcode', async (req, res) => {
    const { shortcode } = req.params;
    const data = urlDatabase.get(shortcode);

    if (!data) {
        await log('backend', 'error', 'handler', `Redirect failed for non-existent shortcode: ${shortcode}`);
        return res.status(404).send('URL not found');
    }

    if (new Date() > new Date(data.expiry)) {
        await log('backend', 'warn', 'service', `Redirect attempt on expired shortcode: ${shortcode}`);
        urlDatabase.delete(shortcode);
        return res.status(410).send('URL has expired');
    }

    const clickData = {
        timestamp: new Date().toISOString(),
        source: req.get('Referrer') || 'Direct',
        location: 'Unknown',
    };

    data.clicks.push(clickData);
    data.totalClicks += 1;

    await log('backend', 'info', 'service', `Redirecting shortcode ${shortcode} to ${data.originalUrl}`);
    res.redirect(302, data.originalUrl);
});

app.listen(port, () => {
    log('backend', 'info', 'utils', `Server running on port ${port}`);
});