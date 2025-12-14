"use client";

import { useState, useEffect } from "react";
import { createUserWithEmailAndPassword, signInWithPhoneNumber, RecaptchaVerifier, ConfirmationResult } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import styles from "./register.module.css";
import Link from "next/link";

declare global {
    interface Window {
        recaptchaVerifier: RecaptchaVerifier;
    }
}

export default function Register() {
    const [method, setMethod] = useState<"email" | "phone">("email");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [otp, setOtp] = useState("");
    const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    useEffect(() => {
        return () => {
            if (window.recaptchaVerifier) {
                window.recaptchaVerifier.clear();
                window.recaptchaVerifier = undefined as any;
            }
        };
    }, []);

    const setupRecaptcha = () => {
        if (!window.recaptchaVerifier) {
            window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
                size: "invisible",
            });
        }
    };

    const handleEmailRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await createUserWithEmailAndPassword(auth, email, password);
            router.push("/");
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handlePhoneRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        setupRecaptcha();
        try {
            const appVerifier = window.recaptchaVerifier;
            const result = await signInWithPhoneNumber(auth, phone, appVerifier);
            setConfirmationResult(result);
        } catch (err: any) {
            setError(err.message);
            if (window.recaptchaVerifier) {
                window.recaptchaVerifier.clear();
                window.recaptchaVerifier = undefined as any;
            }
        } finally {
            setLoading(false);
        }
    };

    const verifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            if (confirmationResult) {
                await confirmationResult.confirm(otp);
                router.push("/");
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <h1 className={styles.title}>Create Account</h1>

                <div className={styles.tabs}>
                    <div
                        className={`${styles.tab} ${method === "email" ? styles.activeTab : ""}`}
                        onClick={() => setMethod("email")}
                    >
                        Email
                    </div>
                    <div
                        className={`${styles.tab} ${method === "phone" ? styles.activeTab : ""}`}
                        onClick={() => setMethod("phone")}
                    >
                        Phone
                    </div>
                </div>

                {method === "email" && (
                    <form onSubmit={handleEmailRegister}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Email</label>
                            <input
                                type="email"
                                className={styles.input}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Password</label>
                            <input
                                type="password"
                                className={styles.input}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        {error && <p className={styles.error}>{error}</p>}
                        <button type="submit" className={styles.button} disabled={loading}>
                            {loading ? "Creating..." : "Register"}
                        </button>
                    </form>
                )}

                {method === "phone" && !confirmationResult && (
                    <form onSubmit={handlePhoneRegister}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Phone Number (with country code)</label>
                            <input
                                type="tel"
                                className={styles.input}
                                placeholder="+1234567890"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                            />
                        </div>
                        {error && <p className={styles.error}>{error}</p>}
                        <button type="submit" className={styles.button} disabled={loading}>
                            {loading ? "Sending OTP..." : "Send OTP"}
                        </button>
                    </form>
                )}

                {method === "phone" && confirmationResult && (
                    <form onSubmit={verifyOtp}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Enter OTP</label>
                            <input
                                type="text"
                                className={styles.input}
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                required
                            />
                        </div>
                        {error && <p className={styles.error}>{error}</p>}
                        <button type="submit" className={styles.button} disabled={loading}>
                            {loading ? "Verifying..." : "Verify OTP"}
                        </button>
                    </form>
                )}

                <div id="recaptcha-container"></div>

                <Link href="/login" className={styles.link}>
                    Already have an account? Login
                </Link>
            </div>
        </div>
    );
}
