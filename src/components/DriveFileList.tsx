"use client";

import { useEffect, useState } from "react";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import styles from "./DriveFileList.module.css";

interface FileData {
    id: string;
    name: string;
    type: string;
    size: number;
    url: string;
    createdAt: any;
}

export default function DriveFileList() {
    const { user } = useAuth();
    const [files, setFiles] = useState<FileData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const q = query(
            collection(db, "files"),
            where("uid", "==", user.uid),
            orderBy("createdAt", "desc")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const filesData: FileData[] = [];
            snapshot.forEach((doc) => {
                filesData.push({ id: doc.id, ...doc.data() } as FileData);
            });
            setFiles(filesData);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    if (loading) {
        return <div>Loading files...</div>;
    }

    if (files.length === 0) {
        return <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '2rem' }}>No files found</div>;
    }

    const formatSize = (bytes: number) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <div className={styles.grid}>
            {files.map((file) => (
                <div key={file.id} className={styles.card} onClick={() => window.open(file.url, '_blank')}>
                    <div className={styles.preview}>
                        {file.type.startsWith('image/') ? (
                            <img src={file.url} alt={file.name} className={styles.previewImg} />
                        ) : (
                            <span className={styles.icon}>📄</span>
                        )}
                    </div>
                    <div className={styles.info}>
                        <div className={styles.name} title={file.name}>{file.name}</div>
                        <div className={styles.meta}>
                            <span>{formatSize(file.size)}</span>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
