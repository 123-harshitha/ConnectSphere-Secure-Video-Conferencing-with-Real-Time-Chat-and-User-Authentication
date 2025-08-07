import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardContent,
  Typography,
  IconButton,
  Box,
  Button,
  AppBar,
  Toolbar,
  Container,
  Snackbar,
} from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import LogoutIcon from '@mui/icons-material/Logout';
import DeleteIcon from '@mui/icons-material/Delete';

export default function History() {
  const { getHistoryOfUser } = useContext(AuthContext);
  const [meetings, setMeetings] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const history = await getHistoryOfUser();
        console.log("Fetched meeting history:", history);
        setMeetings(history);
      } catch (error) {
        console.error("Error fetching meeting history:", error);
      }
    };
    fetchHistory();
  }, [getHistoryOfUser]);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const handleDelete = (meetingCode) => {
    const updatedMeetings = meetings.filter((m) => m.meetingCode !== meetingCode);
    setMeetings(updatedMeetings);
    setSnackbar({ open: true, message: `Deleted meeting: ${meetingCode}` });

    // TODO: If you have a backend delete API, call it here.
    // await deleteMeeting(meetingCode);
  };

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#f5f9ff" }}>
      {/* AppBar */}
      <AppBar
        position="sticky"
        elevation={4}
        sx={{
          backgroundColor: "#ffffffcc",
          color: "#1976d2",
          backdropFilter: "blur(10px)",
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Box display="flex" alignItems="center" gap={1.5}>
            <img
              src="/nexorabgr.png"
              alt="Nexora Logo"
              style={{ width: 50, height: 50, objectFit: "contain" }}
            />
            <Typography
              variant="h6"
              fontWeight={800}
              sx={{ letterSpacing: 1.5, userSelect: "none" }}
            >
            ConnectSphere Video Call
            </Typography>
          </Box>

          <Box display="flex" alignItems="center" gap={2}>
            <IconButton
              onClick={() => navigate("/home")}
              sx={{ color: "#1976d2", "&:hover": { backgroundColor: "#e3f2fd" } }}
              aria-label="Go to Home"
            >
              <HomeIcon />
            </IconButton>

            <Button
              variant="outlined"
              onClick={() => {
                localStorage.removeItem("token");
                navigate("/auth");
              }}
              startIcon={<LogoutIcon />}
              sx={{
                color: "#1976d2",
                borderColor: "#1976d2",
                fontWeight: 600,
                textTransform: "none",
                borderRadius: 2,
                "&:hover": {
                  backgroundColor: "#1976d2",
                  color: "#fff",
                },
              }}
            >
              Logout
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom sx={{ color: "#0d47a1" }}>
          Your Meeting History
        </Typography>

        {meetings.length !== 0 ? (
          meetings.map((e, i) => (
            <Card
              key={i}
              variant="outlined"
              sx={{
                mb: 3,
                transition: "all 0.3s ease",
                borderRadius: 3,
                boxShadow: "0 8px 24px rgba(25, 118, 210, 0.1)",
                "&:hover": {
                  boxShadow: "0 12px 30px rgba(25, 118, 210, 0.2)",
                  transform: "translateY(-4px)",
                },
              }}
            >
              <CardContent sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Code: <strong>{e.meetingCode}</strong>
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Date: {formatDate(e.createdAt)}
                  </Typography>
                </Box>
                <IconButton
                  aria-label="delete"
                  onClick={() => handleDelete(e.meetingCode)}
                  sx={{ color: "#d32f2f" }}
                >
                  <DeleteIcon />
                </IconButton>
              </CardContent>
            </Card>
          ))
        ) : (
          <Typography variant="body1" color="text.secondary">
            No meetings found.
          </Typography>
        )}

        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
          onClose={() => setSnackbar({ open: false, message: "" })}
          message={snackbar.message}
        />
      </Container>
    </Box>
  );
}
