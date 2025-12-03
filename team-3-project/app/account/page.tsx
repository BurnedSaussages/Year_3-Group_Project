"use client";
import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {ReturnUserInfo, ReturnUserStats, UserInfo, UserStats} from "@/app/shared_types";
import styles from "@/styles/account.module.css"
import {Img} from "@react-email/img";

let profile_icon: string | null = null;

export default function AccountPage() {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [user, setUser] = useState<UserInfo | null>(null);
    const [stats, setStats] = useState<UserStats>({ review_count: 0, like_count: 0 });
    const [profileImage, setProfileImage] = useState("/profile-pictures/default.png");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [form, setForm] = useState({
        username: "",
        email: "",
    });

    useEffect(() => {
        async function loadProfile() {
            try {
                const res = await fetch("/api/auth/me", {
                    credentials: "include",
                });
                const resStats = await fetch("/api/account/user-stats", {
                    credentials: "include",
                });

                if (!res.ok) {
                    if (res.status === 401) router.push("/login");
                    throw new Error("Failed to load profile");
                }

                const data: ReturnUserInfo = await res.json();
                const dataStats: ReturnUserStats = await resStats.json();

                setUser(data.user);
                setStats(dataStats.stats);
                setForm({
                    username: data.user.username,
                    email: data.user.email,
                });

                if (data.user.profile_picture) {
                    setProfileImage(data.user.profile_picture);
                }
            } catch (err) {
                setError("Please log in again");
                setTimeout(() => router.push("/login"), 2000);
            } finally {
                setLoading(false);
            }
        }

        loadProfile();
    }, [router]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                if (reader.result === null) { return; }
                profile_icon = reader.result as string;
                setProfileImage(profile_icon);
                router.refresh();
            }
            reader.readAsDataURL(file);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        if (!user) return;
        setSaving(true);
        setError("");

        try {
            const res = await fetch("/api/account/update", {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username: form.username,
                    email: form.email,
                    profile_icon
                }),
            });

            const data = await res.json();

            if (res.ok) {
                setUser({ ...user, username: form.username, email: form.email });
                router.refresh();  
            } else {
                setError(data.error || "Failed to save");
            }
        } catch {
            setError("Network error");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm("Delete your account permanently? This cannot be undone.")) return;

        try {
            const res = await fetch("/api/account/delete", {
                method: "DELETE",
                credentials: "include",
            });

            if (res.ok) {
                document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
                router.push("/");
            }
        } catch {
            alert("Failed to delete account");
        }
    };

    if (loading) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-gray-50">
                <p className="text-2xl text-gray-600">Loading your profile...</p>
            </main>
        );
    }

    if (error && !user) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-gray-50">
                <p className="text-red-600 text-xl">{error}</p>
            </main>
        );
    }

    return (
        <main className={styles.page}>
            <div className={styles.wrapper}>
                <div className={styles.header}>
                    <div className={styles.headerTitle}>
                        <h1 className={styles.title}>Account Settings</h1>
                        <p className={styles.subtitle}>Update your profile and view stats</p>
                    </div>
    
                    <button
                        onClick={async () => {
                            await fetch("/api/auth/logout", {
                                method: "POST",
                                credentials: "include",
                            });
                            router.refresh();
                            router.push("/login");
                        }}
                        className={styles.logoutBtn}
                    >
                        Log Out
                    </button>
                </div>
    
                <div className={styles.contentGrid}>
                    <div className={styles.card}>
                        <div className={styles.profileTop}>
                            <div className={styles.avatarWrapper}>
                                <Img
                                    src={profileImage}
                                    alt="Profile"
                                    width={96}
                                    height={96}
                                    className={styles.avatar}
                                />
    
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className={styles.editAvatarBtn}
                                >
                                    Edit
                                </button>
    
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    hidden
                                    onChange={handleImageChange}
                                />
                            </div>
    
                            <div className={styles.userInfo}>
                                <h2 className={styles.userName}>{user?.username}</h2>
                                <p className={styles.userEmail}>{user?.email}</p>
                            </div>
                        </div>
    
                        <div className={styles.formGrid}>
                            <Input label="Username" name="username" value={form.username} onChange={handleChange} />
                            <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} />
                        </div>
    
                        {error && <p className={styles.errorText}>{error}</p>}
    
                        <div className={styles.buttonRow}>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className={styles.saveBtn}
                            >
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
    
                            <button
                                onClick={handleDelete}
                                className={styles.deleteBtn}
                            >
                                Delete Account
                            </button>
                        </div>
                    </div>
    
                    <div className={styles.statsColumn}>
                        <StatCard title="Games Reviewed" value={stats.review_count} />
                        <StatCard title="Games Liked" value={stats.like_count} />
                    </div>
                </div>
            </div>
        </main>
    );
}

// Reusable components
const Input = ({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) => (
    <div className={styles.inputGroup}>
        <label className={styles.label}>{label}</label>
        <input
            {...props}
            className={styles.input}
        />
    </div>
);


const StatCard = ({ title, value }: { title: string; value: number }) => (
    <div className={styles.statCard}>
        <h3 className={styles.statTitle}>{title}</h3>
        <p className={styles.statValue}>{value}</p>
    </div>
);
