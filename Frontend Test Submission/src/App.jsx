import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link as RouterLink } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Container } from '@mui/material';
import HomePage from './pages/HomePage';
import StatsPage from './pages/StatsPage';

function App() {
    const [shortenedUrls, setShortenedUrls] = useState([]);

    const addShortenedUrl = (urlData) => {
        setShortenedUrls(prev => [...prev, urlData]);
    };

    return (
        <BrowserRouter>
            <AppBar position="static">
                <Toolbar>
                    <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                        URL Shortener
                    </Typography>
                    <Button color="inherit" component={RouterLink} to="/">Home</Button>
                    <Button color="inherit" component={RouterLink} to="/stats">Stats</Button>
                </Toolbar>
            </AppBar>
            <Container sx={{ mt: 4 }}>
                <Routes>
                    <Route path="/" element={<HomePage onUrlsShortened={addShortenedUrl} />} />
                    <Route path="/stats" element={<StatsPage shortenedUrls={shortenedUrls} />} />
                </Routes>
            </Container>
        </BrowserRouter>
    );
}

export default App;