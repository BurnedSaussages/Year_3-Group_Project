"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { getConnection } from '@/app/lib/data'; // adjust the import path to where you keep the pool functions

interface UserProfile {
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    bio: string | null;
    profilePicture: string | null;
}

interface UserStats {
    reviews: number;
    likes: number; // favourites
}

export default function AccountPage() {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    // ------------------------------------------------------------------
    // State
    // ------------------------------------------------------------------
    const [profileImage, setProfileImage] = useState("/avatar-placeholder.png");
    const [form, setForm] = useState<UserProfile>({
        firstName: "",
        lastName: "",
        email: "",
        username: "",
        bio: "",
    });
    const [stats, setStats] = useState<UserStats>({ reviews: 0, likes: 0 });
    const [loading, setLoading] = useState(true);

    // ------------------------------------------------------------------
    // Load user data + stats (replace 1 with real user ID from your auth)
    // ------------------------------------------------------------------
    useEffect(() => {
        async function loadData() {
            const userId = 1; // <-- replace with your real session/userId logic

            const conn = await getConnection();

            try {
                // 1. User profile
                const userRows = await conn.query(
                    `SELECT 
              SUBSTRING_INDEX(username, ' ', 1) AS firstName,
              SUBSTRING_INDEX(username, ' ', -1) AS lastName,
              email,
              username,
              bio,
              profile_picture AS profilePicture
           FROM users WHERE user_id = ?`,
                    [userId]
                );

                if (userRows.length > 0) {
                    const u = userRows[0];
                    setForm({
                        firstName: u.firstName ?? "",
                        lastName: u.lastName ?? "",
                        email: u.email ?? "",
                        username: u.username ?? "",
                        bio: u.bio ?? "",
                    });
                    if (u.profilePicture) setProfileImage(u.profilePicture);
                }

                // 2. Stats
                const [reviewCount, favCount] = await Promise.all([
                    conn.query("SELECT COUNT(*) AS cnt FROM reviews WHERE user_id = ?", [userId]),
                    conn.query("SELECT COUNT(*) AS cnt FROM favourites WHERE user_id = ?", [userId]),
                ]);

                setStats({
                    reviews: reviewCount[0].cnt,
                    likes: favCount[0].cnt,
                });
            } catch (err) {
                console.error("Failed to load profile/stats", err);
            } finally {
                conn.release();
                setLoading(false);
            }
        }

        loadData();
    }, []);

    // ------------------------------------------------------------------
    // Handlers
    // ------------------------------------------------------------------
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => setProfileImage(reader.result as string);
        reader.readAsDataURL(file);

        // TODO: upload to S3 / save URL to DB
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        // TODO: real API call to update users table + upload image if changed
        console.log("Saving:", form);
        alert("Profile updated successfully");
    };

    const handleDelete = async () => {
        if (!window.confirm("This will permanently delete your account.")) return;
        // TODO: real delete API call
        router.push("/");
    };

    // ------------------------------------------------------------------
    // Render
    // ------------------------------------------------------------------
    if (loading) {
        return (
            <main className="min-h-screen bg-[var(--background)] flex items-center justify-center">
                <p className="text-2xl">Loading profile…</p>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[var(--background)] px-8 py-16">
            <div className="max-w-6xl mx-auto">
                {/* HEADER */}
                <div className="flex justify-between items-center mb-14">
                    <div>
                        <h1 className="text-4xl font-bold text-[var(--text-primary)]">
                            Account Settings
                        </h1>
                        <p className="text-[var(--text-secondary)] mt-2">
                            Manage your profile and accessibility preferences
                        </p>
                    </div>
                    <button
                        onClick={() => router.push("/logout")}
                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--blue-main)] to-[var(--purple-main)] text-white font-semibold shadow"
                    >
                        Log Out
                    </button>
                </div>

                <div className="grid lg:grid-cols-3 gap-12">
                    {/* LEFT COLUMN – PROFILE */}
                    <div className="lg:col-span-2 bg-white rounded-3xl shadow-xl p-10">
                        {/* PROFILE HEADER */}
                        <div className="flex items-center gap-6 mb-10">
                            <div className="relative">
                                <Image
                                    src={profileImage}
                                    alt="Profile"
                                    width={96}
                                    height={96}
                                    className="rounded-full object-cover"
                                />
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="absolute bottom-0 right-0 bg-[var(--blue-main)] text-white rounded-full p-2 shadow"
                                >
                                    ✎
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
                                <h2 className="text-2xl font-bold">
                                    {form.firstName} {form.lastName}
                                </h2>
                                <span className="text-sm px-3 py-1 rounded-full bg-green-100 text-green-700 font-semibold">
                  Active
                </span>
                                <p className="text-sm text-gray-500 mt-1">
                                    Member since March 2023
                                </p>
                            </div>
                        </div>

                        {/* FORM */}
                        <div className="grid md:grid-cols-2 gap-6">
                            <Input label="First Name" name="firstName" value={form.firstName} onChange={handleChange} />
                            <Input label="Last Name" name="lastName" value={form.lastName} onChange={handleChange} />
                            <Input label="Email Address" name="email" value={form.email} onChange={handleChange} />
                            <Input label="Username" name="username" value={form.username} onChange={handleChange} />
                        </div>

                        <div className="mt-6">
                            <label className="font-semibold block mb-2">Bio</label>
                            <textarea
                                name="bio"
                                value={form.bio ?? ""}
                                onChange={handleChange}
                                className="w-full p-4 border rounded-xl focus:ring-2 focus:ring-[var(--blue-main)]"
                                rows={4}
                            />
                        </div>

                        {/* ACTIONS */}
                        <div className="flex flex-wrap gap-6 mt-10">
                            <button
                                onClick={handleSave}
                                className="px-8 py-3 rounded-xl bg-gradient-to-r from-[var(--blue-main)] to-[var(--purple-main)] text-white font-bold"
                            >
                                Save Changes
                            </button>
                            <button className="px-8 py-3 rounded-xl bg-gray-200 font-semibold">
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
                                className="px-8 py-3 rounded-xl text-red-600 font-bold"
                            >
                                Delete Account
                            </button>
                        </div>
                    </div>

                    {/* RIGHT COLUMN – STATS */}
                    <div className="space-y-8">
                        <StatCard
                            title="Games Reviewed"
                            value={stats.reviews}
                            onClick={() => router.push("/reviews")}
                        />
                        <StatCard
                            title="Games Liked"
                            value={stats.likes}
                            onClick={() => router.push("/likes")}
                        />
                    </div>
                </div>
            </div>
        </main>
    );
}

/* ---------------------
   REUSABLE COMPONENTS
----------------------*/
const Input = ({ label, ...props }: any) => (
    <div>
        <label className="font-semibold block mb-2">{label}</label>
        <input
            {...props}
            className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-[var(--blue-main)] outline-none"
        />
    </div>
);

const StatCard = ({ title, value, onClick }: { title: string; value: number; onClick?: () => void }) => (
    <div
        onClick={onClick}
        className={`bg-white rounded-3xl shadow-xl p-8 text-center transition ${
            onClick ? "cursor-pointer hover:scale-105" : ""
        }`}
    >
        <h3 className="text-lg font-semibold mb-3">{title}</h3>
        <p className="text-4xl font-bold text-[var(--blue-main)]">{value}</p>
    </div>
);