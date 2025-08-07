import { createContext, useState } from "react";
import axios, { HttpStatusCode } from "axios";
import { useNavigate } from "react-router-dom";
import server from "../environment.js";

export const AuthContext = createContext({});

const client = axios.create({
  baseURL: `${server}/api/v1/users`,  // Make sure this matches your backend base URL
});

export const AuthProvider = ({ children }) => {
  const [userData, setUserData] = useState({});
  const navigate = useNavigate();

  // Register new user
  const handleRegister = async (name, username, password) => {
    try {
      const request = await client.post("/register", { name, username, password });
      if (request.status === HttpStatusCode.Created) {
        return request.data.message;
      }
    } catch (err) {
      throw err;
    }
  };

  // Login user and save token in localStorage
  const handleLogin = async (username, password) => {
    try {
      const request = await client.post("/login", { username, password });
      if (request.status === HttpStatusCode.OK || request.status === 200) {
        localStorage.setItem("token", request.data.token);  // Save token for later requests
        navigate("/home"); // Redirect after successful login
        return "Login Successful";
      }
    } catch (err) {
      throw err;
    }
  };

  // Fetch user's meeting history using token in Authorization header
  const getHistoryOfUser = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No token found");

      const response = await client.get("/get_all_activity", {
        headers: {
          Authorization: `Bearer ${token}`,  // Send token as Bearer token
        },
      });
      return response.data; // Return meeting history array
    } catch (err) {
      console.error("Error fetching history:", err);
      throw err;
    }
  };

  // Add a meeting code to user history
  const addToUserHistory = async (meetingCode) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No token found");

      const response = await client.post(
        "/add_to_activity",
        { meetingCode },  // meetingCode must be the exact key expected by backend
        {
          headers: {
            Authorization: `Bearer ${token}`,  // Send token as Bearer token
          },
        }
      );
      console.log("History added successfully", response.data);
      return response.data;
    } catch (err) {
      console.error("Error adding to history:", err);
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        userData,
        setUserData,
        handleRegister,
        handleLogin,
        getHistoryOfUser,
        addToUserHistory,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
