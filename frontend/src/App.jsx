import axios from "axios";
import React from "react";
import { Route, Routes } from "react-router-dom";
import HomePage from "./components/HomePage";
import Login from "./components/Login";
import NotFound from "./components/NotFound";

// Configure axios to send credentials (cookies) automatically
axios.defaults.withCredentials = true;

// hehe1
// hehe2
// hehe3

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/homepage" element={<HomePage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
