"use client";
import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {ReturnUserInfo, ReturnUserStats, UserInfo, UserStats} from "@/app/shared_types";

let profile_icon: string | null = null;

export default function AccountPage() {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [user, setUser] = useState<UserInfo | null>(null);
    const [stats, setStats] = useState<UserStats>({ review_count: 0, like_count: 0 });
    const [profileImage, setProfileImage] = useState("/avatar-placeholder.png");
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
                alert("Profile saved successfully!");
                setUser({ ...user, username: form.username, email: form.email });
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
        <main className="min-h-screen px-8 py-16 bg-gray-50">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-14">
                    <div>
                        <h1 className="text-4xl font-bold">Account Settings</h1>
                        <p className="text-gray-500 mt-2">Update your profile and view stats</p>
                    </div>

                    {/* ✅ UPDATED LOGOUT BUTTON */}
                    <button
                        onClick={async () => {
                            await fetch("/api/auth/logout", {
                                method: "POST",
                                credentials: "include",
                            });
                            router.push("/login");
                        }}
                        className="px-6 py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 transition"
                    >
                        Log Out
                    </button>
                </div>

                <div className="grid lg:grid-cols-3 gap-12">
                    <div className="lg:col-span-2 bg-white rounded-3xl shadow-xl p-10">
                        <div className="flex items-center gap-6 mb-10">
                            <div className="relative">
                                <Image
                                    src={profileImage}
                                    alt="Profile"
                                    width={96}project_database
                                    height={96}
                                    className="rounded-full object-cover border-4 border-gray-200"
                                />

                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="absolute bottom-0 right-0 bg-blue-600 text-white rounded-full p-2.5 shadow-lg hover:bg-blue-700"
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

                            <div>
                                <h2 className="text-2xl font-bold">{user?.username}</h2>
                                <p className="text-sm text-gray-500">{user?.email}</p>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6 mb-8">
                            <Input label="Username" name="username" value={form.username} onChange={handleChange} />
                            <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} />
                        </div>

                        {error && <p className="text-red-600 mb-4">{error}</p>}

                        <div className="flex gap-6">
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="px-8 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 disabled:opacity-70 transition"
                            >
                                {saving ? "Saving..." : "Save Changes"}
                            </button>

                            <button
                                onClick={handleDelete}
                                className="px-8 py-3 rounded-xl border border-red-600 text-red-600 font-bold hover:bg-red-50 transition"
                            >
                                Delete Account
                            </button>
                        </div>
                    </div>

                    <div className="space-y-8">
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
    <div>
        <label className="font-semibold block mb-2 text-gray-700">{label}</label>
        <input
            {...props}
            className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
        />
    </div>
);

const StatCard = ({ title, value }: { title: string; value: number }) => (
    <div className="bg-white rounded-3xl shadow-xl p-8 text-center">
        <h3 className="text-lg font-semibold text-gray-600 mb-3">{title}</h3>
        <p className="text-5xl font-bold text-blue-600">{value}</p>
    </div>
);

