"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useLayoutEffect, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { faEye, faEyeSlash } from "@fortawesome/free-regular-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLock, faEnvelope, faBolt } from "@fortawesome/free-solid-svg-icons";
import { faGoogle, faGithub } from "@fortawesome/free-brands-svg-icons";
import { toast } from "react-toastify";
import LoadingComponent from "../loading";
import Footer from "@/components/Footer";
import { useCreds } from "@/hooks/useCreds";
import FacebookLoginObj from "@/components/FacebookLogin";

const cardStyle = {
  backgroundColor: "#111111",
  border: "1px solid #2A2A2A",
  borderRadius: "8px",
};

const inputStyle = {
  width: "100%",
  backgroundColor: "#1A1A1A",
  border: "1px solid #2A2A2A",
  borderRadius: "6px",
  color: "#FFFFFF",
  padding: "0.65rem 0.95rem",
  fontSize: "0.9rem",
  outline: "none",
  fontFamily: "'Inter', sans-serif",
  transition: "border-color 0.15s ease, box-shadow 0.15s ease",
};

function LoginContent() {
  const { user, isLoading } = useCreds();
  const router = useRouter();
  const params = useSearchParams();
  const [isShown, setIsShown] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useLayoutEffect(() => {
    if (!isLoading && user) router.push("/teams");
  }, [isLoading, user, router]);

  useEffect(() => {
    const error = params.get("error");
    if (error) {
      toast.error("User not found. Redirecting to signup...");
      setTimeout(() => router.push("/signup"), 1500);
    }
  }, [params]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const data = new FormData(e.currentTarget);
    const res = await signIn("credentials", {
      email: data.get("emailLogin"),
      password: data.get("passwordLogin"),
      redirect: false,
    });
    setSubmitting(false);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Welcome back!");
      router.refresh();
      setTimeout(() => router.push("/teams"), 1800);
    }
  };

  if (isLoading) return <LoadingComponent />;

  return (
    <>
      <div
        className="min-h-screen flex flex-col items-center justify-center px-4 py-16 relative"
        style={{ backgroundColor: "#0A0A0A" }}
      >
        {/* BG grid */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, #E8001D 1px, transparent 0)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative z-10 w-full max-w-sm">
          {/* Logo */}
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex flex-col items-center group select-none">
              <span
                className="text-3xl font-bold tracking-tight text-white group-hover:text-[#E8001D] transition-colors duration-200 leading-none"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Huddle<span className="text-[#E8001D]">.</span>
              </span>
              <span
                className="text-[10px] tracking-widest uppercase font-semibold text-[#888888] mt-1"
                style={{ fontFamily: "'Inter', sans-serif", letterSpacing: "0.15em" }}
              >
                by <span className="text-[#E8001D]">MicroLand</span>
              </span>
            </Link>
            <h1
              className="text-2xl font-bold text-white mt-4 mb-1"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Welcome Back
            </h1>
            <p className="text-sm" style={{ color: "#A0A0A0" }}>
              Sign in to your account to continue
            </p>
          </div>

          {/* Card */}
          <div className="p-8 flex flex-col gap-5" style={cardStyle}>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4" id="login">
              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label
                  className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5"
                  style={{ color: "#A0A0A0", fontFamily: "'Inter', sans-serif" }}
                >
                  <FontAwesomeIcon icon={faEnvelope} className="text-[#E8001D] text-[10px]" />
                  Email
                </label>
                <input
                  type="email"
                  name="emailLogin"
                  id="emailLogin"
                  style={inputStyle}
                  placeholder="you@example.com"
                  onFocus={(e) => { e.target.style.borderColor = "#E8001D"; e.target.style.boxShadow = "0 0 0 2px rgba(232,0,29,0.1)"; }}
                  onBlur={(e) => { e.target.style.borderColor = "#2A2A2A"; e.target.style.boxShadow = "none"; }}
                  required
                  suppressHydrationWarning
                />
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <label
                  className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5"
                  style={{ color: "#A0A0A0", fontFamily: "'Inter', sans-serif" }}
                >
                  <FontAwesomeIcon icon={faLock} className="text-[#E8001D] text-[10px]" />
                  Password
                </label>
                <div className="relative">
                  <input
                    type={isShown ? "text" : "password"}
                    name="passwordLogin"
                    id="passwordLogin"
                    style={{ ...inputStyle, paddingRight: "2.8rem" }}
                    placeholder="Min. 8 characters"
                    minLength={8}
                    onFocus={(e) => { e.target.style.borderColor = "#E8001D"; e.target.style.boxShadow = "0 0 0 2px rgba(232,0,29,0.1)"; }}
                    onBlur={(e) => { e.target.style.borderColor = "#2A2A2A"; e.target.style.boxShadow = "none"; }}
                    required
                    suppressHydrationWarning
                  />
                  <button
                    type="button"
                    onClick={() => setIsShown(!isShown)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: "#5A5A5A" }}
                    onMouseOver={(e) => (e.currentTarget.style.color = "#A0A0A0")}
                    onMouseOut={(e) => (e.currentTarget.style.color = "#5A5A5A")}
                  >
                    <FontAwesomeIcon icon={isShown ? faEyeSlash : faEye} className="text-sm" />
                  </button>
                </div>
              </div>

              {/* Forgot */}
              <div className="text-right -mt-2">
                <Link
                  href="/forgot_password"
                  className="text-xs transition-colors"
                  style={{ color: "#E8001D" }}
                  onMouseOver={(e) => (e.currentTarget.style.color = "#FF4444")}
                  onMouseOut={(e) => (e.currentTarget.style.color = "#E8001D")}
                >
                  Forgot password?
                </Link>
              </div>

              {/* Submit */}
              <button
                type="submit"
                id="login-btn"
                disabled={submitting}
                className="w-full py-3 rounded-md font-semibold text-white text-sm transition-all mt-1"
                style={{
                  background: submitting ? "#2A2A2A" : "linear-gradient(135deg, #E8001D, #FF4444)",
                  fontFamily: "'Inter', sans-serif",
                  boxShadow: !submitting ? "0 4px 16px rgba(232,0,29,0.3)" : "none",
                  cursor: submitting ? "not-allowed" : "pointer",
                }}
                suppressHydrationWarning
              >
                {submitting ? "Signing in..." : "Sign In"}
              </button>

              {/* ⚡ One-Click Demo Mode Button (No Database Required!) */}
              <button
                type="button"
                onClick={async () => {
                  setSubmitting(true);
                  const res = await signIn("credentials", {
                    email: "demo@microland.com",
                    password: "demo",
                    redirect: false,
                  });
                  setSubmitting(false);
                  if (res?.error) {
                    toast.error(res.error);
                  } else {
                    toast.success("Welcome, Test User Alex Rivera!");
                    router.refresh();
                    setTimeout(() => router.push("/createTeam"), 1000);
                  }
                }}
                className="w-full py-2.5 rounded-md font-semibold text-xs transition-all flex items-center justify-center gap-2"
                style={{
                  backgroundColor: "rgba(232,0,29,0.1)",
                  border: "1px dashed #E8001D",
                  color: "#E8001D",
                  fontFamily: "'Inter', sans-serif",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = "rgba(232,0,29,0.2)";
                  e.currentTarget.style.boxShadow = "0 0 16px rgba(232,0,29,0.25)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = "rgba(232,0,29,0.1)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <FontAwesomeIcon icon={faBolt} />
                One-Click Test User Login (No DB Required)
              </button>
            </form>

            {(Boolean(process.env.NEXT_PUBLIC_GOOGLE_AUTH_CLIENT_ID) ||
              Boolean(process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID) ||
              Boolean(process.env.NEXT_PUBLIC_FACEBOOK_APP_ID)) && (
              <>
                {/* Divider */}
                <div className="relative flex items-center gap-3">
                  <div className="flex-1 h-px" style={{ backgroundColor: "#2A2A2A" }} />
                  <span className="text-xs" style={{ color: "#5A5A5A" }}>or continue with</span>
                  <div className="flex-1 h-px" style={{ backgroundColor: "#2A2A2A" }} />
                </div>

                {/* OAuth */}
                {(Boolean(process.env.NEXT_PUBLIC_GOOGLE_AUTH_CLIENT_ID) ||
                  Boolean(process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID)) && (
                  <div className="flex gap-3 justify-center">
                    {Boolean(process.env.NEXT_PUBLIC_GOOGLE_AUTH_CLIENT_ID) && (
                      <button
                        type="button"
                        onClick={() => signIn("google")}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium transition-all"
                        style={{ color: "#A0A0A0", border: "1px solid #2A2A2A", backgroundColor: "#1A1A1A" }}
                        onMouseOver={(e) => { e.currentTarget.style.borderColor = "#E8001D"; e.currentTarget.style.color = "#FFFFFF"; }}
                        onMouseOut={(e) => { e.currentTarget.style.borderColor = "#2A2A2A"; e.currentTarget.style.color = "#A0A0A0"; }}
                      >
                        <FontAwesomeIcon icon={faGoogle} />
                        Google
                      </button>
                    )}
                    {Boolean(process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID) && (
                      <button
                        type="button"
                        onClick={() => signIn("github")}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium transition-all"
                        style={{ color: "#A0A0A0", border: "1px solid #2A2A2A", backgroundColor: "#1A1A1A" }}
                        onMouseOver={(e) => { e.currentTarget.style.borderColor = "#E8001D"; e.currentTarget.style.color = "#FFFFFF"; }}
                        onMouseOut={(e) => { e.currentTarget.style.borderColor = "#2A2A2A"; e.currentTarget.style.color = "#A0A0A0"; }}
                      >
                        <FontAwesomeIcon icon={faGithub} />
                        GitHub
                      </button>
                    )}
                  </div>
                )}
                {Boolean(process.env.NEXT_PUBLIC_FACEBOOK_APP_ID) && (
                  <div className="flex justify-center">
                    <FacebookLoginObj />
                  </div>
                )}
              </>
            )}

            {/* Signup link */}
            <p className="text-sm text-center" style={{ color: "#5A5A5A" }}>
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="font-medium transition-colors"
                style={{ color: "#E8001D" }}
                onMouseOver={(e) => (e.currentTarget.style.color = "#FF4444")}
                onMouseOut={(e) => (e.currentTarget.style.color = "#E8001D")}
              >
                Create one free
              </Link>
            </p>
          </div>

          {/* Features hint */}
          <div className="mt-6 flex flex-wrap gap-4 justify-center">
            {["AI-powered matching", "Free forever", "Real-time chat"].map((f) => (
              <span key={f} className="flex items-center gap-1.5 text-xs" style={{ color: "#5A5A5A" }}>
                <FontAwesomeIcon icon={faBolt} className="text-[#E8001D] text-[9px]" />
                {f}
              </span>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}

export default function Login() {
  return (
    <Suspense fallback={<LoadingComponent />}>
      <LoginContent />
    </Suspense>
  );
}
