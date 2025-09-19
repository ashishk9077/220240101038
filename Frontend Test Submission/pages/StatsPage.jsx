import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import { getUrlStats } from '../api';
import { log } from '../../../Logging_Middleware/logger.js';

function StatsPage({ shortenedUrls }) {
    const [stats, setStats] = useState([]);

    useEffect(() => {
        const fetchAllStats = async () => {
            const statsPromises = shortenedUrls.map(url => getUrlStats(url.shortcode));
            try {
                const results = await Promise.all(statsPromises);
                setStats(results.map((res, index) => ({ ...res.data, shortLink: shortenedUrls[index].shortLink })));
                await log('frontend', 'info', 'page', 'Successfully loaded statistics for all URLs');
            } catch (error) {
                await log('frontend', 'error', 'page', 'Failed to load some URL statistics');
                console.error("Failed to fetch stats:", error);
            }
        };

        if (shortenedUrls.length > 0) {
            fetchAllStats();
        }
    }, [shortenedUrls]);

    if (shortenedUrls.length === 0) {
        return <Typography>No URLs have been shortened in this session yet. Shorten a URL on the home page to see its stats.</Typography>;
    }

    return (
        <Box>
            <Typography variant="h4" gutterBottom>URL Statistics</Typography>
            {stats.map((stat, index) => (
                <Paper key={index} elevation={3} sx={{ p: 2, mb: 3 }}>
                    <Typography variant="h6">Short URL: <a href={stat.shortLink} target="_blank" rel="noopener noreferrer">{stat.shortLink}</a></Typography>
                    <Typography variant="body2">Original: {stat.originalUrl}</Typography>
                    <Typography variant="body2">Created: {new Date(stat.createdAt).toLocaleString()}</Typography>
                    <Typography variant="body2">Expires: {new Date(stat.expiresAt).toLocaleString()}</Typography>
                    <Typography variant="body1" sx={{ mt: 1 }}>Total Clicks: {stat.totalClicks}</Typography>

                    {stat.clicks.length > 0 && (
                         <Accordion sx={{mt: 2}}>
                            <AccordionSummary>
                                <Typography>View Click Details</Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <TableContainer>
                                    <Table size="small">
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>Timestamp</TableCell>
                                                <TableCell>Source (Referrer)</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {stat.clicks.map((click, i) => (
                                                <TableRow key={i}>
                                                    <TableCell>{new Date(click.timestamp).toLocaleString()}</TableCell>
                                                    <TableCell>{click.source}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </AccordionDetails>
                        </Accordion>
                    )}
                </Paper>
            ))}
        </Box>
    );
}

export default StatsPage;