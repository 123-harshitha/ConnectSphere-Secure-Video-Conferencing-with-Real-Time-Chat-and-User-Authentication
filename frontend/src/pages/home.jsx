import React, { useContext, useState } from "react";
import withAuth from "../utils/withAuth";
import { useNavigate } from "react-router-dom";
import { Button, IconButton, TextField, Typography, Box, Paper } from "@mui/material";
import RestoreIcon from "@mui/icons-material/Restore";
import { AuthContext } from "../contexts/AuthContext";

function HomeComponent() {
  const navigate = useNavigate();
  const [meetingCode, setMeetingCode] = useState("");
  const [error, setError] = useState(null);
  const { addToUserHistory } = useContext(AuthContext);

  const handleJoinVideoCall = async () => {
    if (!meetingCode.trim()) {
      setError("Please enter a valid meeting code");
      return;
    }
    setError(null);
    try {
      await addToUserHistory(meetingCode.trim());
      navigate(`/${meetingCode.trim()}`);
    } catch (err) {
      console.error("Failed to add to history:", err);
      setError("Failed to join meeting. Please try again.");
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "linear-gradient(135deg, #f0f4f8 0%, #ffffff 100%)",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        color: "#333",
      }}
    >
      {/* Navbar */}
      <Box
        component="nav"
        sx={{
          px: { xs: 3, md: 6 },
          py: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
          backgroundColor: "#ffffffcc",
          backdropFilter: "blur(10px)",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <Box display="flex" alignItems="center" gap={1.5}>
  <img
    src="/nexorabgr.png"
    alt="Nexora Logo"
    style={{
      width: 70,
      height: 70,
      objectFit: "contain"
    }}
  />
  <Typography
    variant="h5"
    fontWeight={900}
    sx={{ letterSpacing: 2, color: "#1976d2", userSelect: "none" }}
  >
    ConnectSphere Video Call
  </Typography>
</Box>


        <Box display="flex" alignItems="center" gap={2}>
          <IconButton
            onClick={() => navigate("/history")}
            sx={{
              color: "#1976d2",
              transition: "transform 0.2s ease",
              "&:hover": { transform: "scale(1.1)", backgroundColor: "#e3f2fd" },
            }}
            size="large"
            aria-label="View history"
          >
            <RestoreIcon fontSize="inherit" />
          </IconButton>
          <Typography
            variant="subtitle1"
            sx={{ cursor: "pointer", color: "#1976d2", fontWeight: 600 }}
            onClick={() => navigate("/history")}
          >
            History
          </Typography>

          <Button
            onClick={() => {
              localStorage.removeItem("token");
              navigate("/auth");
            }}
            variant="outlined"
            sx={{
              color: "#1976d2",
              borderColor: "#1976d2",
              fontWeight: 700,
              textTransform: "none",
              px: 3,
              py: 1,
              borderRadius: 2,
              "&:hover": {
                backgroundColor: "#1976d2",
                color: "#fff",
                borderColor: "#1976d2",
              },
            }}
          >
            Logout
          </Button>
        </Box>
      </Box>

      {/* Main Content */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: { xs: 3, md: 6 },
          py: 8,
        }}
      >
        <Paper
          elevation={6}
          sx={{
            maxWidth: 2000, // wider card
            width: "100%",
            display: "flex",
            flexWrap: "wrap",
            gap: 6,
            borderRadius: 4,
            padding: { xs: 4, md: 6 },
            backgroundColor: "#ffffffdd",
            boxShadow: "0 16px 32px rgba(25, 118, 210, 0.15)",
          }}
        >
          {/* Left Panel */}
          <Box sx={{ flex: 1, minWidth: 320 }}>
            <Typography
              variant="h3"
              fontWeight={900}
              gutterBottom
              sx={{ color: "#0d47a1", lineHeight: 1.2 }}
            >
              Providing Quality Video Calls <br /> Just Like Quality Education
            </Typography>
            <Typography
              variant="body1"
              mb={4}
              sx={{ fontSize: "2rem", color: "#555", fontWeight: 500 }}
            >
              Enter a meeting code to start or join a call instantly.
            </Typography>

            <Box
              display="flex"
              gap={2}
              flexWrap="wrap"
              alignItems="center"
              sx={{ maxWidth: 480 }}
            >
              <TextField
                label="Meeting Code"
                value={meetingCode}
                onChange={(e) => setMeetingCode(e.target.value)}
                variant="outlined"
                error={!!error}
                helperText={error}
                fullWidth
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 5,
                    boxShadow: "0 3px 8px rgba(25, 118, 210, 0.15)",
                    "&.Mui-focused": {
                      boxShadow: "0 0 8px 2px #1976d2aa",
                    },
                  },
                }}
              />

              <Button
                variant="contained"
                size="large"
                onClick={handleJoinVideoCall}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  px: 5,
                  borderRadius: 3,
                  background: "linear-gradient(45deg, #1976d2, #63a4ff)",
                  boxShadow: "0 5px 15px rgba(25, 118, 210, 0.4)",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    background: "linear-gradient(45deg, #1565c0, #1e88e5)",
                    boxShadow: "0 8px 24px rgba(21, 101, 192, 0.6)",
                    transform: "scale(1.05)",
                  },
                }}
              >
                Join
              </Button>
            </Box>
          </Box>

          {/* Right Panel with shimmer overlay */}
          <Box
            sx={{
              flex: 1,
              minWidth: 320,
              position: "relative",
              borderRadius: 3,
              overflow: "hidden",
              background: "linear-gradient(135deg, #1976d2aa 0%, #63a4ff55 100%)",
              boxShadow: "0 12px 30px rgba(25, 118, 210, 0.35)",
              "&:hover": {
                transform: "scale(1.05) translateY(-8px)",
                boxShadow: "0 20px 40px rgba(25, 118, 210, 0.5)",
              },
              transition: "transform 0.3s ease, box-shadow 0.3s ease",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <img
              src="/logo3.png"
              alt="Video Call"
              style={{
                maxWidth: "100%",
                height: "auto",
                borderRadius: 20,
                userSelect: "none",
                pointerEvents: "none",
                display: "block",
              }}
              draggable={false}
            />

            {/* Shimmer Overlay */}
            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: "-150%",
                width: "50%",
                height: "100%",
                background:
                  "linear-gradient(120deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)",
                animation: "shimmer 3s linear infinite",
                pointerEvents: "none",
                borderRadius: 20,
              }}
            />
          </Box>
        </Paper>
      </Box>

      {/* Keyframes for shimmer animation */}
      <style>
        {`
          @keyframes shimmer {
            0% {
              left: -150%;
            }
            100% {
              left: 150%;
            }
          }
        `}
      </style>
    </Box>
  );
}

export default withAuth(HomeComponent);
