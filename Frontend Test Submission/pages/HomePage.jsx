import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Paper, Grid } from '@mui/material';
import { createShortUrl } from '../api';
import { log } from '../../../Logging_Middleware/logger.js';

const initialRow = { id: 1, url: '', validity: '', shortcode: '', error: '' };

function HomePage({ onUrlsShortened }) {
    const [rows, setRows] = useState([initialRow]);
    const [results, setResults] = useState([]);

    const handleAddRow = () => {
        if (rows.length < 5) {
            setRows([...rows, { id: Date.now(), url: '', validity: '', shortcode: '', error: '' }]);
            log('frontend', 'info', 'component', 'User added a new URL input row');
        }
    };

    const handleChange = (id, field, value) => {
        setRows(rows.map(row => (row.id === id ? { ...row, [field]: value } : row)));
    };

    const validateUrl = (url) => {
        try {
            new URL(url);
            return true;
        } catch (_) {
            return false;
        }
    };

    const handleSubmit = async () => {
        setResults([]);
        const newResults = [];

        for (const row of rows) {
            if (!row.url) continue;

            if (!validateUrl(row.url)) {
                 handleChange(row.id, 'error', 'Invalid URL format');
                 await log('frontend', 'warn', 'component', `Invalid URL submitted: ${row.url}`);
                 continue;
            }
             handleChange(row.id, 'error', '');

            try {
                const payload = { url: row.url };
                if (row.validity) payload.validity = Number(row.validity);
                if (row.shortcode) payload.shortcode = row.shortcode;
                
                const response = await createShortUrl(payload);
                const resultData = { originalUrl: row.url, ...response.data };
                newResults.push(resultData);
                onUrlsShortened({ shortcode: response.data.shortLink.split('/').pop(), ...resultData });
                await log('frontend', 'info', 'api', `Successfully shortened ${row.url}`);
            } catch (error) {
                const errorMessage = error.response?.data?.error || 'An unknown error occurred';
                newResults.push({ originalUrl: row.url, error: errorMessage });
                await log('frontend', 'error', 'api', `Failed to shorten ${row.url}: ${errorMessage}`);
            }
        }
        setResults(newResults);
    };

    return (
        <Box>
            <Typography variant="h4" gutterBottom>Shorten a new URL</Typography>
            <Paper elevation={3} sx={{ p: 3 }}>
                {rows.map((row, index) => (
                    <Grid container spacing={2} key={row.id} sx={{ mb: 2 }}>
                        <Grid item xs={12} md={6}>
                            <TextField fullWidth label="Original Long URL" variant="outlined" value={row.url} onChange={(e) => handleChange(row.id, 'url', e.target.value)} error={!!row.error} helperText={row.error} />
                        </Grid>
                        <Grid item xs={6} md={3}>
                            <TextField fullWidth label="Validity (mins, optional)" type="number" variant="outlined" value={row.validity} onChange={(e) => handleChange(row.id, 'validity', e.target.value)} />
                        </Grid>
                        <Grid item xs={6} md={3}>
                            <TextField fullWidth label="Preferred Shortcode (optional)" variant="outlined" value={row.shortcode} onChange={(e) => handleChange(row.id, 'shortcode', e.target.value)} />
                        </Grid>
                    </Grid>
                ))}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                    <Button variant="outlined" onClick={handleAddRow} disabled={rows.length >= 5}>Add Another URL</Button>
                    <Button variant="contained" color="primary" onClick={handleSubmit}>Shorten URLs</Button>
                </Box>
            </Paper>

            {results.length > 0 && (
                <Box mt={4}>
                    <Typography variant="h5" gutterBottom>Results</Typography>
                     <Paper elevation={3} sx={{ p: 2 }}>
                        {results.map((result, index) => (
                            <Box key={index} p={2} my={1} bgcolor={result.error ? 'error.dark' : 'success.dark'} borderRadius={1}>
                                <Typography variant="body1">Original: {result.originalUrl}</Typography>
                                {result.shortLink ? (
                                    <>
                                        <Typography variant="body1">Shortened: <a href={result.shortLink} target="_blank" rel="noopener noreferrer">{result.shortLink}</a></Typography>
                                        <Typography variant="body2">Expires: {new Date(result.expiry).toLocaleString()}</Typography>
                                    </>
                                ) : (
                                    <Typography variant="body1" color="white">Error: {result.error}</Typography>
                                )}
                            </Box>
                        ))}
                    </Paper>
                </Box>
            )}
        </Box>
    );
}

export default HomePage;