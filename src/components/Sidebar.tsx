"use client";

import styles from "./Sidebar.module.css";
import Link from "next/link";

export default function Sidebar() {
    return (
        <aside className={styles.sidebar}>
            <div className={styles.logo}>
                <span className={styles.logoIcon}>☁️</span>
                <span className={styles.logoText}>Storvia</span>
            </div>

            <button className={styles.newButton}>
                <span className={styles.plusIcon}>+</span> New
            </button>

            <nav className={styles.nav}>
                <Link href="/" className={`${styles.navItem} ${styles.active}`}>
                    <span className={styles.icon}>📁</span> My Drive
                </Link>
                <Link href="/recent" className={styles.navItem}>
                    <span className={styles.icon}>🕒</span> Recent
                </Link>
                <Link href="/starred" className={styles.navItem}>
                    <span className={styles.icon}>⭐</span> Starred
                </Link>
                <Link href="/trash" className={styles.navItem}>
                    <span className={styles.icon}>🗑️</span> Trash
                </Link>
            </nav>

            <div className={styles.storage}>
                <div className={styles.storageBar}>
                    <div className={styles.storageUsed} style={{ width: '30%' }}></div>
                </div>
                <p className={styles.storageText}>3 GB of 15 GB used</p>
            </div>
        </aside>
    );
}
