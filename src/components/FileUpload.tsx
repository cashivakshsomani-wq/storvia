"use client";

import { useState, useRef } from "react";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { storage, db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import styles from "./FileUpload.module.css";

export default function FileUpload() {
    const { user } = useAuth();
    const [dragging, setDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFiles(e.dataTransfer.files);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            handleFiles(e.target.files);
        }
    };

    const handleFiles = async (files: FileList) => {
        if (!user) return;
        setUploading(true);

        // Upload each file
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const storageRef = ref(storage, `files/${user.uid}/${file.name}`);
            const uploadTask = uploadBytesResumable(storageRef, file);

            uploadTask.on('state_changed',
                (snapshot) => {
                    const p = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                    setProgress(p);
                },
                (error) => {
                    console.error("Upload error:", error);
                    setUploading(false);
                },
                async () => {
                    const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);

                    // Save metadata to Firestore
                    await addDoc(collection(db, "files"), {
                        uid: user.uid,
                        name: file.name,
                        type: file.type,
                        size: file.size,
                        url: downloadURL,
                        createdAt: serverTimestamp(),
                    });

                    setUploading(false);
                    setProgress(0);
                }
            );
        }
    };

    return (
        <div
            className={`${styles.uploadArea} ${dragging ? styles.dragging : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
        >
            <input
                type="file"
                multiple
                className={styles.hiddenInput}
                ref={fileInputRef}
                onChange={handleFileSelect}
            />

            <div className={styles.uploadIcon}>☁️</div>
            <p className={styles.uploadText}>Drag & drop files here, or click to select</p>
            <button className={styles.uploadButton}>Select Files</button>

            {uploading && (
                <div className={styles.progressContainer}>
                    <p>Uploading...</p>
                    <div className={styles.progressBar}>
                        <div className={styles.progressFill} style={{ width: `${progress}%` }}></div>
                    </div>
                </div>
            )}
        </div>
    );
}
