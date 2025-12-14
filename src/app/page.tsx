"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import FileUpload from "@/components/FileUpload";
import DriveFileList from "@/components/DriveFileList";
import styles from "./dashboard.module.css";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        Loading...
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className={styles.container}>
      <Sidebar />
      <div className={styles.main}>
        <Navbar />
        <main className={styles.content}>
          <div className={styles.header}>
            <h2 className={styles.title}>My Drive</h2>
            <div className={styles.viewToggle}>
              <button className={styles.toggleButton}>📅</button>
              <button className={styles.toggleButton}>ℹ️</button>
            </div>
          </div>

          <div style={{ paddingBottom: '2rem' }}>
            <FileUpload />
            <h3 style={{ margin: '1.5rem 0 1rem', fontSize: '1rem', color: 'var(--text-secondary)' }}>Files</h3>
            <DriveFileList />
          </div>
        </main>
      </div>
    </div>
  );
}
