import { useState, useEffect, useRef } from "react";
import { auth } from "./firebase";
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signOut,
} from "firebase/auth";

export default function App() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("phone");
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const recaptchaVerifierRef = useRef(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("otp_user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setStep("success");
    }
  }, []);

  // Cleanup reCAPTCHA completely
  const clearRecaptcha = () => {
    if (recaptchaVerifierRef.current) {
      recaptchaVerifierRef.current.clear();
      recaptchaVerifierRef.current = null;
    }
    // Remove the old container and create a fresh one
    const old = document.getElementById("recaptcha-container");
    if (old) {
      old.innerHTML = "";
    }
  };

  const setupRecaptcha = () => {
    clearRecaptcha();
    recaptchaVerifierRef.current = new RecaptchaVerifier(
      auth,
      "recaptcha-container",
      { size: "invisible", callback: () => {} }
    );
  };

  const handleSendOTP = async () => {
    setError("");
    if (!phone || phone.length < 10) {
      setError("Enter a valid phone number with country code e.g. +911234567890");
      return;
    }
    try {
      setLoading(true);
      setupRecaptcha();
      const result = await signInWithPhoneNumber(auth, phone, recaptchaVerifierRef.current);
      setConfirmationResult(result);
      setStep("otp");
    } catch (err) {
      setError(err.message || "Failed to send OTP.");
      clearRecaptcha();
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    setError("");
    if (!otp || otp.length !== 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }
    try {
      setLoading(true);
      const result = await confirmationResult.confirm(otp);
      const userData = { phone: result.user.phoneNumber, uid: result.user.uid };
      localStorage.setItem("otp_user", JSON.stringify(userData));
      setUser(userData);
      setStep("success");
    } catch (err) {
      setError("Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem("otp_user");
    setUser(null);
    setPhone("");
    setOtp("");
    setStep("phone");
    setConfirmationResult(null);
    clearRecaptcha();
  };

  return (
    <div className="app">
      <div className="card">
        <div className="logo">🔐</div>
        <h1>Phone Login</h1>

        {step === "phone" && (
          <div className="form">
            <p className="subtitle">Enter your phone number to receive an OTP</p>
            <input
              type="tel"
              placeholder="+91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <div id="recaptcha-container"></div>
            <button onClick={handleSendOTP} disabled={loading}>
              {loading ? "Sending..." : "Send OTP"}
            </button>
          </div>
        )}

        {step === "otp" && (
          <div className="form">
            <p className="subtitle">OTP sent to <strong>{phone}</strong></p>
            <input
              type="number"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            <button onClick={handleVerifyOTP} disabled={loading}>
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
            <button className="secondary" onClick={() => {
              setStep("phone");
              setOtp("");
              setError("");
              clearRecaptcha();
            }}>
              ← Back
            </button>
          </div>
        )}

        {step === "success" && (
          <div className="form success">
            <div className="check">✅</div>
            <h2>Login Successful!</h2>
            <p className="subtitle">Welcome back!</p>
            <div className="user-info">
              <span>📱</span>
              <span>{user?.phone}</span>
            </div>
            <button className="logout" onClick={handleLogout}>Logout</button>
          </div>
        )}

        {error && <p className="error">{error}</p>}
      </div>
    </div>
  );
}