import { useState } from "react";
import { useNavigate } from "react-router";
import { BookOpen, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { useApp } from "../context/AppContext";
import { motion, AnimatePresence } from "motion/react";

const BG_URL =
  "https://images.unsplash.com/photo-1739918075668-fc7844c6d921?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1600&q=80";

interface FloatingInputProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}

function FloatingInput({ id, label, type = "text", value, onChange, error }: FloatingInputProps) {
  const [focused, setFocused] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const isPw = type === "password";
  const floated = focused || value.length > 0;

  return (
    <div className="relative">
      <div
        className="relative rounded-lg border transition-all duration-200"
        style={{
          borderColor: focused ? "#6aa193" : error ? "#c0392b" : "rgba(110,80,40,0.2)",
          background: "#fdf5e6",
          boxShadow: focused ? "0 0 0 3px rgba(106,161,147,0.15)" : "none",
        }}
      >
        <label
          htmlFor={id}
          className="absolute left-4 transition-all duration-200 pointer-events-none"
          style={{
            top: floated ? "6px" : "50%",
            transform: floated ? "none" : "translateY(-50%)",
            fontSize: floated ? "10px" : "14px",
            color: focused ? "#6aa193" : "#7a6a50",
            fontFamily: "var(--font-sans)",
            letterSpacing: floated ? "0.08em" : "0",
            textTransform: floated ? "uppercase" : "none",
          }}
        >
          {label}
        </label>
        <input
          id={id}
          type={isPw && showPw ? "text" : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="w-full bg-transparent outline-none px-4 pb-3 text-[#0e0d0b]"
          style={{ paddingTop: "22px", fontFamily: "var(--font-sans)", fontSize: "14px" }}
        />
        {isPw && (
          <button
            type="button"
            onClick={() => setShowPw(!showPw)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#7a6a50] hover:text-[#4a2c17] transition-colors"
          >
            {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
      {error && (
        <p className="text-xs text-[#c0392b] mt-1 ml-1">{error}</p>
      )}
    </div>
  );
}

export function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const { login, register } = useApp();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoginError("");

    const newErrors: Record<string, string> = {};
    if (mode === "register" && !name.trim()) newErrors.name = "Name is required";
    if (!email.trim()) newErrors.email = "Email is required";
    if (password.length < 4) newErrors.password = "Password must be at least 4 characters";
    if (mode === "register" && password !== confirm) newErrors.confirm = "Passwords do not match";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 800)); // Simulate async

    if (mode === "login") {
      const ok = login(email, password);
      if (ok) {
        navigate("/dashboard");
      } else {
        setLoginError("Invalid credentials. Try: eleanor@arcadia.lib");
      }
    } else {
      const ok = register(name, email, password);
      if (ok) {
        navigate("/dashboard");
      } else {
        setErrors({ email: "An account with this email already exists" });
      }
    }
    setLoading(false);
  };

  const demoAccounts = [
    { label: "Member", email: "eleanor@arcadia.lib", role: "member" },
    { label: "Librarian", email: "james@arcadia.lib", role: "librarian" },
    { label: "Admin", email: "victoria@arcadia.lib", role: "admin" },
  ];

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative"
      style={{ fontFamily: "var(--font-sans)" }}
    >
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${BG_URL})` }}
      />
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(135deg, rgba(58,34,9,0.88) 0%, rgba(74,44,23,0.82) 50%, rgba(29,17,4,0.90) 100%)" }}
      />

      {/* Auth Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        <div
          className="rounded-2xl overflow-hidden shadow-2xl"
          style={{
            background: "rgba(253,245,230,0.97)",
            border: "1px solid rgba(238,198,125,0.3)",
            boxShadow: "0 25px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.8)",
          }}
        >
          {/* Card Header */}
          <div
            className="px-8 pt-8 pb-6 text-center border-b"
            style={{
              background: "linear-gradient(180deg, #f0e8d4 0%, #fdf5e6 100%)",
              borderColor: "rgba(110,80,40,0.12)",
            }}
          >
            <div
              className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg"
              style={{ background: "linear-gradient(135deg, #4a2c17, #6b3d20)" }}
            >
              <BookOpen className="w-7 h-7 text-[#eec67d]" />
            </div>
            <h1
              className="text-[#4a2c17] mb-1"
              style={{ fontFamily: "var(--font-serif)", fontSize: "26px", fontWeight: 600 }}
            >
              Arcadia Library
            </h1>
            <p className="text-xs text-[#7a6a50] tracking-widest uppercase">
              Member Portal
            </p>
          </div>

          {/* Tab Toggle */}
          <div className="flex mx-6 mt-6 rounded-lg overflow-hidden border" style={{ borderColor: "rgba(110,80,40,0.15)" }}>
            {(["login", "register"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => { setMode(tab); setErrors({}); setLoginError(""); }}
                className="flex-1 py-2 text-sm capitalize transition-all duration-200"
                style={{
                  background: mode === tab ? "#4a2c17" : "#f5ead4",
                  color: mode === tab ? "#fdf5e6" : "#7a6a50",
                  fontFamily: "var(--font-sans)",
                }}
              >
                {tab === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <AnimatePresence mode="wait">
              {mode === "register" && (
                <motion.div
                  key="name"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <FloatingInput
                    id="name"
                    label="Full Name"
                    value={name}
                    onChange={setName}
                    error={errors.name}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <FloatingInput
              id="email"
              label="Email Address"
              type="email"
              value={email}
              onChange={setEmail}
              error={errors.email}
            />
            <FloatingInput
              id="password"
              label="Password"
              type="password"
              value={password}
              onChange={setPassword}
              error={errors.password}
            />

            <AnimatePresence mode="wait">
              {mode === "register" && (
                <motion.div
                  key="confirm"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <FloatingInput
                    id="confirm"
                    label="Confirm Password"
                    type="password"
                    value={confirm}
                    onChange={setConfirm}
                    error={errors.confirm}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {loginError && (
              <p className="text-xs text-[#c0392b] bg-red-50 rounded-lg px-3 py-2 border border-red-100">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg flex items-center justify-center gap-2 transition-all duration-200 mt-2"
              style={{
                background: loading ? "#7a6a50" : "linear-gradient(135deg, #4a2c17, #6b3d20)",
                color: "#fdf5e6",
                fontFamily: "var(--font-sans)",
                fontSize: "14px",
                boxShadow: loading ? "none" : "0 4px 12px rgba(74,44,23,0.35)",
              }}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  {mode === "login" ? "Enter the Library" : "Create Account"}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Demo Accounts */}
          <div
            className="mx-6 mb-6 rounded-xl p-4 border"
            style={{ background: "#f5ead4", borderColor: "rgba(110,80,40,0.15)" }}
          >
            <p className="text-xs text-[#7a6a50] mb-3 uppercase tracking-widest">
              Demo Accounts (any password)
            </p>
            <div className="space-y-2">
              {demoAccounts.map(({ label, email: dEmail, role }) => (
                <button
                  key={dEmail}
                  type="button"
                  onClick={() => { setMode("login"); setEmail(dEmail); setPassword("demo"); }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg border transition-all hover:shadow-sm"
                  style={{
                    background: "#fdf5e6",
                    borderColor: "rgba(110,80,40,0.12)",
                  }}
                >
                  <span className="text-xs text-[#0e0d0b]">{dEmail}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full ${
                      role === "member"
                        ? "bg-[#6aa193]/20 text-[#4d7d70]"
                        : role === "librarian"
                        ? "bg-[#eec67d]/30 text-[#8b6520]"
                        : "bg-[#4a2c17]/15 text-[#4a2c17]"
                    }`}
                  >
                    {label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
