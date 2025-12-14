"use client";

import styles from "./Navbar.module.css";
import { useAuth } from "@/context/AuthContext";
import { auth } from "@/lib/firebase";

export default function Navbar() {
    const { user } = useAuth();

    return (
        <header className={styles.navbar}>
            <div className={styles.searchContainer}>
                <span className={styles.searchIcon}>🔍</span>
                <input type="text" placeholder="Search in Drive" className={styles.searchInput} />
            </div>

            <div className={styles.actions}>
                <button className={styles.iconButton}>⚙️</button>
                <div className={styles.profile} onClick={() => auth.signOut()}>
                    {user?.email?.[0].toUpperCase() || "U"}
                </div>
            </div>
        </header>
    );
}
