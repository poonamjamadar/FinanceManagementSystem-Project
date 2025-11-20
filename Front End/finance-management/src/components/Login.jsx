import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";
import login from "../assests/login.png";
import headerLogo from "../assests/image (1).png";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const abstractLogo = headerLogo;
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!email.trim()) {
      alert("Please enter your email address");
      return;
    }
    if (!password.trim()) {
      alert("Please enter your password");
      return;
    }

    setIsLoading(true);

    try {
      console.log("Attempting login with:", { email, password: "***" });
      
      const response = await fetch("https://localhost:7086/api/account/login", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({ email: email.trim(), password })
      });

      console.log("Response status:", response.status);
      console.log("Response headers:", response.headers);
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response:", text);
        alert("Server error: Invalid response format");
        return;
      }

      const data = await response.json();
      console.log("Response data:", data);

      if (!response.ok) {
        console.error("Login failed:", data);
        alert(data.message || data.error || "Login failed. Please check your credentials.");
        return;
      }

      localStorage.setItem('user', JSON.stringify(data));
      localStorage.setItem('token', data.token || 'dummy-token');

      console.log("Login successful, redirecting based on role:", data.role);

      switch ((data.role || "").toLowerCase()) {
        case "employee":
          navigate("/employee/dashboard");
          break;
        case "manager":
          navigate("/manager/dashboard");
          break;
        case "finance":
          navigate("/finance/dashboard");
          break;
        default:
          console.warn("Unknown role:", data.role);
          alert("Unknown user role. Please contact administrator.");
          break;
      }
    } catch (error) {
      console.error("Login error:", error);
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        alert("Cannot connect to server. Please check if the backend is running on https://localhost:7086");
      } else {
        alert("Login error: " + error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <header className="login-header">
        <img src={abstractLogo} alt="Abstract Group Logo" className="header-logo" />
      </header>
      <div className="login-left">
        <div className="login-left-content">
          <div className="login-logo">
            <svg
              className="login-icon"
              fill="currentColor"
              viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                clipRule="evenodd"
                fillRule="evenodd"
                d="M10 2a8 8 0 100 16 8 8 0 000-16zM8.707 6.293a1 1 0 00-1.414 1.414L8.586 9H6a1 1 0 100 2h2.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414l-3-3z"
              ></path>
            </svg>
            <span>FinanceFlow</span>
          </div>
          <h2>Streamline Your Finances</h2>
          <p>
            Efficiently manage expenses, reports, and budgets in one secure
            platform.
          </p>
          <img src={login} alt="Finance illustration" />
        </div>
      </div>

      <div className="login-right">
        <div className="login-box">
          <h1>Welcome To FinanceFlow</h1>
          <p>Login to your account</p>

          <div className="form-group">
            <label>Username or Email</label>
            <input
              type="text"
              placeholder="Enter your username or email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  {showPassword ? (
                    <circle cx="12" cy="12" r="3" />
                  ) : (
                    <line x1="1" y1="1" x2="23" y2="23" />
                  )}
                </svg>
              </button>
            </div>
            <div className="forgot-password-container">
              <a href="#" className="forgot-password-link">Forgot Password?</a>
            </div>
          </div>

          <button className="login-btn" onClick={handleLogin} disabled={isLoading}>
            {isLoading ? "Logging in..." : "Login"}
          </button>

          <p className="note">
            New user registration is by Admin invitation only.
          </p>
        </div>
      </div>
    </div>
  );
}
