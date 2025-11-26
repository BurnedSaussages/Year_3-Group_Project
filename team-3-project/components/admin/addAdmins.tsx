"use client";

import { useState, useMemo, useEffect } from "react";
import Fuse from "fuse.js";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import styles from "@/styles/admin-add.module.css";
import { User } from "@/app/lib/definitions";

/**
 * Props for the ManageAdmins component.
 *
 * @property users - List of all users that can be filtered or assigned roles.
 */
interface Props {
  users: User[];
}

/**
 * Admin management interface that allows searching, filtering,
 * and promoting/demoting users between ADMIN and USER roles.
 *
 * Includes voice commands for role changes, search, and visibility filters.
 *
 * @param props - Contains the list of users to manage.
 * @returns A UI for managing admin/user roles.
 */
export default function ManageAdmins({ users }: Props) {
  const [search, setSearch] = useState("");
  const [showAdmins, setShowAdmins] = useState(true);
  const [showUsers, setShowUsers] = useState(true);
  const [localUsers, setLocalUsers] = useState(users);

  const userFuse = useMemo(() => new Fuse(users, { keys: ["username"], threshold: 0.4 }), [users]);

  const filteredUsers = useMemo(() => {
    return localUsers.filter((u) => {
      const matchesSearch =
        u.username.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase());

      const matchesRole =
        (showAdmins && u.role === "ADMIN") ||
        (showUsers && u.role === "USER");

      return matchesSearch && matchesRole;
    });
  }, [search, showAdmins, showUsers, localUsers]);

  const toggleRole = async (user: User) => {
    const newRole = user.role === "ADMIN" ? "USER" : "ADMIN";

    // Optimistic UI update
    setLocalUsers((prev) =>
      prev.map((u) =>
        u.user_id === user.user_id ? { ...u, role: newRole } : u
      )
    );

    await fetch("/api/admin/update-role", {
      method: "POST",
      body: JSON.stringify({
        userId: user.user_id,
        role: newRole,
      }),
    });
  };

  const commands = [
    {
      command: ["make * admin", "set * admin", "make * user", "set * user", "make * an admin", "set * as an admin", "make * a user", "set * as a user", "* admin", "* user"],
      callback: (spokenName: string) => {
        const results = userFuse.search(spokenName);
        if (!results.length) return;

        const user = results[0].item;
        const lowerTranscript = transcript.toLowerCase();

        if (lowerTranscript.includes("admin") && user.role !== "ADMIN") {
          toggleRole(user);
        } else if (lowerTranscript.includes("user") && user.role !== "USER") {
          toggleRole(user);
        }
      },
    },
    { command: ["show admins"], callback: () => setShowAdmins(true) },
    { command: ["hide admins"], callback: () => setShowAdmins(false) },
    { command: ["admins"], callback: () => setShowAdmins((prev) => !prev) },
    { command: ["show users"], callback: () => setShowUsers(true) },
    { command: ["hide users"], callback: () => setShowUsers(false) },
    { command: ["users"], callback: () => setShowUsers((prev) => !prev) },
    { command: ["search *", "find *"], callback: (query: string) => setSearch(query) },
    { command: ["clear search", "clear"], callback: () => setSearch("") },
  ];

  const { transcript, browserSupportsSpeechRecognition } = useSpeechRecognition({ commands });

  useEffect(() => {
    if (browserSupportsSpeechRecognition) {
      SpeechRecognition.startListening({ continuous: true });
    }
  }, [browserSupportsSpeechRecognition]);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Manage Admins</h1>
      <input
        type="text"
        placeholder="Search users..."
        value={search}
        className={styles.search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className={styles.filters}>
        <label className={styles.filterItem}>
          <input
            type="checkbox"
            checked={showAdmins}
            onChange={() => setShowAdmins((v) => !v)}
          />
          Admins
        </label>

        <label className={styles.filterItem}>
          <input
            type="checkbox"
            checked={showUsers}
            onChange={() => setShowUsers((v) => !v)}
          />
          Users
        </label>
      </div>

      <div className={styles.list}>
        {filteredUsers.map((user) => (
          <div
            key={user.user_id}
            className={styles.userRow}
            role="group"
            aria-labelledby={`username-${user.user_id}`}
            tabIndex={0}
          >
            <img
              src={`/${user.profile_picture ?? "default.png"}`}
              alt={`${user.username}'s avatar`}
              width={48}
              height={48}
              className={styles.avatar}
            />
            <div className={styles.info}>
              <p
                className={styles.username}
                id={`username-${user.user_id}`}
              >
                {user.username}
              </p>
              <p className={styles.email}>{user.email}</p>
            </div>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={user.role === "ADMIN"}
                onChange={() => toggleRole(user)}
                aria-label={`Make ${user.username} ${user.role === "ADMIN" ? "a user" : "an admin"}`}
              />
              Admin
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}
