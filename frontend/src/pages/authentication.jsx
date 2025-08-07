import React, { useState, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import {
  TextField,
  Button,
  Box,
  Typography,
  Snackbar,
  Alert,
  Paper,
  IconButton,
  InputAdornment,
  Checkbox,
  FormControlLabel,
  Fade,
} from "@mui/material";
import { Visibility, VisibilityOff, LockPerson } from "@mui/icons-material";

export default function Authentication() {
  const [formState, setFormState] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  const { handleLogin, handleRegister } = useContext(AuthContext);
  const navigate = useNavigate();

  const submitHandler = async () => {
    setError("");
    try {
      if (formState === "login") {
        const result = await handleLogin(username, password);
        setSnackbarMessage(result || "Login successful!");
        setSnackbarOpen(true);
        navigate("/home");
      } else {
        const result = await handleRegister(name, username, password);
        setSnackbarMessage(result || "Registration successful! Please login.");
        setSnackbarOpen(true);
        setFormState("login");
        setName("");
        setUsername("");
        setPassword("");
      }
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || "Something went wrong!";
      setError(message);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(to right, #e0eafc, #cfdef3)",
        p: 2,
      }}
    >
      <Fade in={true}>
        <Paper
          elevation={6}
          sx={{
            width: 500,
            p: 5,
            borderRadius: 4,
            backgroundColor: "#fff",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Box textAlign="center" mb={3}>
            <LockPerson sx={{ fontSize: 52, color: "#1976d2" }} />
            <Typography variant="h4" mt={1} fontWeight={700} fontSize="2rem">
              {formState === "login" ? "Login" : "Register"}
            </Typography>
          </Box>

          {formState === "register" && (
            <TextField
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              fullWidth
              margin="normal"
              required
              InputLabelProps={{ sx: { fontSize: "1rem" } }}
              inputProps={{ style: { fontSize: "1rem" } }}
            />
          )}

          <TextField
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            fullWidth
            margin="normal"
            required
            InputLabelProps={{ sx: { fontSize: "1rem" } }}
            inputProps={{ style: { fontSize: "1rem" } }}
          />

          <TextField
            label="Password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            fullWidth
            margin="normal"
            required
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    edge="end"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            InputLabelProps={{ sx: { fontSize: "1rem" } }}
            inputProps={{ style: { fontSize: "1rem" } }}
          />

          {formState === "login" && (
            <>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    color="primary"
                  />
                }
                label={<Typography fontSize="0.95rem">Remember me</Typography>}
                sx={{ mt: 1 }}
              />
              <Typography
                variant="body2"
                sx={{
                  color: "#1976d2",
                  cursor: "pointer",
                  textAlign: "right",
                  mt: -2,
                  mb: 1,
                  fontSize: "0.95rem",
                }}
              >
                Forgot Password?
              </Typography>
            </>
          )}

          {error && (
            <Typography color="error" mt={1} sx={{ fontSize: "0.95rem" }}>
              {error}
            </Typography>
          )}

          <Button
            variant="contained"
            color="primary"
            fullWidth
            onClick={submitHandler}
            sx={{
              mt: 3,
              py: 1.3,
              fontWeight: "bold",
              fontSize: "1rem",
              borderRadius: 2,
              transition: "0.3s",
              ":hover": {
                backgroundColor: "#115293",
              },
            }}
          >
            {formState === "login" ? "Login" : "Register"}
          </Button>

          <Button
            variant="text"
            onClick={() => {
              setError("");
              setFormState(formState === "login" ? "register" : "login");
            }}
            sx={{
              mt: 2,
              textTransform: "none",
              fontSize: "1rem",
              color: "#1976d2",
              ":hover": {
                color: "#0d47a1",
              },
            }}
          >
            {formState === "login"
              ? "Don't have an account? Register"
              : "Already have an account? Login"}
          </Button>

          <Snackbar
            open={snackbarOpen}
            autoHideDuration={4000}
            onClose={() => setSnackbarOpen(false)}
            anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
          >
            <Alert
              onClose={() => setSnackbarOpen(false)}
              severity="success"
              sx={{ width: "100%", fontSize: "1rem" }}
            >
              {snackbarMessage}
            </Alert>
          </Snackbar>
        </Paper>
      </Fade>
    </Box>
  );
}
