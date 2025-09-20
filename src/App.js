import React, { useState, useEffect } from "react";
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  Snackbar,
  Alert,
  List,
  ListItem,
  ListItemText,
  Divider,
  IconButton,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { BrowserRouter as Router, Routes, Route, useNavigate, useParams } from "react-router-dom";
import "./App.css"; // Custom CSS

// Utility: generate unique short code
const generateShortCode = () => Math.random().toString(36).substring(2, 8);

// URL Shortener Page
const UrlShortener = () => {
  const [url, setUrl] = useState("");
  const [shortUrls, setShortUrls] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("shortUrls")) || [];
      setShortUrls(stored);
    } catch (e) {
      console.error("Failed to parse stored URLs", e);
      setShortUrls([]);
    }
  }, []);

  const handleShorten = () => {
    if (!url || !/^https?:\/\/.+/.test(url)) {
      setSnackbar({ open: true, message: "Please enter a valid URL (http/https).", severity: "error" });
      return;
    }

    const newEntry = { longUrl: url, code: generateShortCode() };
    const updated = [...shortUrls, newEntry];
    setShortUrls(updated);
    localStorage.setItem("shortUrls", JSON.stringify(updated));
    setUrl("");
    setSnackbar({ open: true, message: "URL shortened successfully!", severity: "success" });
  };

  const handleCopy = (code) => {
    const shortLink = ${window.location.origin}/${code};
    navigator.clipboard.writeText(shortLink);
    setSnackbar({ open: true, message: "Short link copied!", severity: "info" });
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 5 }}>
      <Paper className="card">
        <Typography variant="h4" gutterBottom className="title">
          🚀 My URL Shortener
        </Typography>

        <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
          <TextField
            label="Enter your long URL"
            placeholder="https://example.com"
            fullWidth
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="input"
          />
          <Button variant="contained" onClick={handleShorten} className="btn">
            Shorten
          </Button>
        </Box>

        <List className="list">
          {shortUrls.map((item) => (
            <React.Fragment key={item.code}>
              <ListItem
                secondaryAction={
                  <IconButton edge="end" onClick={() => handleCopy(item.code)}>
                    <ContentCopyIcon />
                  </IconButton>
                }
              >
                <ListItemText
                  primary={${window.location.origin}/${item.code}}
                  secondary={item.longUrl}
                  className="listItem"
                />
              </ListItem>
              <Divider />
            </React.Fragment>
          ))}
        </List>
      </Paper>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Container>
  );
};

// Redirect Page
const RedirectPage = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("shortUrls")) || [];
      const match = stored.find((u) => u.code === code);
      if (match) {
        window.location.href = match.longUrl;
      } else {
        setError("Short link not found.");
      }
    } catch (e) {
      setError("Error retrieving link.");
    }
  }, [code, navigate]);

  return (
    <Container sx={{ mt: 5, textAlign: "center" }}>
      <Typography variant="h6" color="error" gutterBottom>
        {error}
      </Typography>
      <Button variant="contained" onClick={() => navigate("/")}>
        Go Home
      </Button>
    </Container>
  );
};

// Root App
const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<UrlShortener />} />
        <Route path="/:code" element={<RedirectPage />} />
      </Routes>
    </Router>
  );
};

export default App;