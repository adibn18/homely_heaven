import React, { useState } from "react";
import "../styles/Login.scss"
import { setLogin } from "../redux/state";
import { useDispatch } from "react-redux"
import { useNavigate } from "react-router-dom"
import { Button } from "@mui/material";
import GoogleIcon from "@mui/icons-material/Google";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginMethod, setLoginMethod] = useState("email"); // "email" or "otp"
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch()
  const navigate = useNavigate()

  const handleEmailLogin = async (e) => {
    e.preventDefault()
    setLoading(true);

    try {
      const response = await fetch("http://localhost:3001/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      })

      const loggedIn = await response.json()

      if (response.ok && loggedIn.token) {
        dispatch(
          setLogin({
            user: loggedIn.user,
            token: loggedIn.token
          })
        )
        navigate(loggedIn.user.role === "admin" ? "/admin/dashboard" : "/dashboard")
      } else {
        alert(loggedIn.message || "Login failed");
      }
    } catch (err) {
      console.log("Login failed", err.message)
      alert("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const handleSendOTP = async () => {
    if (!phoneNumber) {
      alert("Please enter your phone number");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("http://localhost:3001/otp/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ phoneNumber })
      })

      const data = await response.json();
      if (response.ok) {
        setOtpSent(true);
        alert("OTP sent to your phone number");
      } else {
        alert(data.message || "Failed to send OTP");
      }
    } catch (err) {
      console.error("OTP send error:", err);
      alert("Failed to send OTP");
    } finally {
      setLoading(false);
    }
  }

  const handleOTPLogin = async (e) => {
    e.preventDefault();
    if (!otp) {
      alert("Please enter the OTP");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("http://localhost:3001/otp/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ phoneNumber, otp })
      })

      const data = await response.json();
      if (response.ok && data.token) {
        dispatch(
          setLogin({
            user: data.user,
            token: data.token
          })
        )
        navigate(data.user.role === "admin" ? "/admin/dashboard" : "/dashboard")
      } else {
        alert(data.message || "OTP verification failed");
      }
    } catch (err) {
      console.error("OTP verification error:", err);
      alert("OTP verification failed");
    } finally {
      setLoading(false);
    }
  }

  const handleGoogleLogin = () => {
    window.location.href = "http://localhost:3001/auth/google";
  }

  return (
    <div className="login">
      <div className="login_content">
        <div style={{ marginBottom: "20px" }}>
          <Button
            variant={loginMethod === "email" ? "contained" : "outlined"}
            onClick={() => setLoginMethod("email")}
            style={{ marginRight: "10px" }}
          >
            Email Login
          </Button>
          <Button
            variant={loginMethod === "otp" ? "contained" : "outlined"}
            onClick={() => setLoginMethod("otp")}
          >
            OTP Login
          </Button>
        </div>

        {loginMethod === "email" ? (
          <form className="login_content_form" onSubmit={handleEmailLogin}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="submit" disabled={loading}>
              {loading ? "Logging in..." : "LOG IN"}
            </button>
          </form>
        ) : (
          <form className="login_content_form" onSubmit={handleOTPLogin}>
            <input
              type="tel"
              placeholder="Phone Number (with country code)"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              required
              disabled={otpSent}
            />
            {!otpSent ? (
              <button type="button" onClick={handleSendOTP} disabled={loading}>
                {loading ? "Sending..." : "Send OTP"}
              </button>
            ) : (
              <>
                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                  maxLength={6}
                />
                <button type="submit" disabled={loading}>
                  {loading ? "Verifying..." : "Verify OTP"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtp("");
                  }}
                  style={{ marginTop: "10px" }}
                >
                  Resend OTP
                </button>
              </>
            )}
          </form>
        )}

        <div style={{ margin: "20px 0", textAlign: "center" }}>
          <p>OR</p>
          <Button
            variant="outlined"
            startIcon={<GoogleIcon />}
            onClick={handleGoogleLogin}
            fullWidth
            style={{ marginTop: "10px" }}
          >
            Sign in with Google
          </Button>
        </div>

        <a href="/register">Don't have an account? Sign Up Here</a>
      </div>
    </div>
  );
};

export default LoginPage;
