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
export default function ManageAdmin({ users }: Props) {
  const [search, setSearch] = useState("");
  const [showAdmins, setShowAdmins] = useState(true);
  const [showUsers, setShowUsers] = useState(true);
  const [localUsers, setLocalUsers] = useState(users);
  useEffect(() => {
    document.title = 'Add Admin';
  }, []);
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

    const confirmed = confirm(
      `Are you sure you want to change ${user.username}'s role to ${newRole}?`
    );
    if (!confirmed) return;
  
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
    try {
      await fetch("/api/admin/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: user.email,
          subject: "Role Changed",
          message: `Hello ${user.username}, your role has been changed to ${newRole} by the admins.`,
        }),
      });    
    } catch (err) {
      console.error("Failed to send delete email:", err)
    }
  };

  const deleteUser = async (userId: string, username: string, email: string) => {
    const confirmed = confirm(`Are you sure you want to delete \"${username}\" ?`);
    if (!confirmed) return;
  
    // Optimistic UI update
    setLocalUsers((prev) => prev.filter((u) => u.user_id+"" !== userId));
  
    try {
      await fetch("/api/admin/delete-user", {
        method: "POST",
        body: JSON.stringify({ userId }),
      });
    } catch (err) {
      console.error("Failed to delete user:", err);
      // Rollback if needed
      setLocalUsers(users);
    }
    try {
      await fetch("/api/admin/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: email,
          subject: "Account Deleted",
          message: `Hello ${username}, your account has been deleted by the admins.`,
        }),
      });    } catch (err) {
      console.error("Failed to send delete email:", err)
    }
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
    { command: ["delete *", "remove *"], callback: (username: string) => {
      const results = userFuse.search(username);
      if (!results.length) return;
      const user = results[0].item;
  
      deleteUser(user.user_id + "", user.username, user.email);
    }}
  ];

  const { transcript, browserSupportsSpeechRecognition } = useSpeechRecognition({ commands });

  useEffect(() => {
    if (transcript.toLowerCase().startsWith("search ")) {
      setSearch(transcript.slice(7));
    } else if (transcript) {
      const match = users.find(
        (u) => u.username.toLowerCase() === transcript.toLowerCase()
      );
      if (match) setSearch(match.username);
    }
  }, [transcript, users]);
  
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
        <div className={styles["checkbox-wrapper-12"]}>
          <div className={styles.cbx}>
            <input
              type="checkbox"
              id="admins-checkbox"
              aria-label={"Show Admins"}
              checked={showAdmins}
              onChange={() => setShowAdmins((v) => !v)}
            />
            <label htmlFor="admins-checkbox"></label>
            <svg width="15" height="14" viewBox="0 0 15 14" fill="none">
              <path d="M2 8.36364L6.23077 12L13 2"></path>
            </svg>
          </div>
          <span className={styles.filterLabel}>Admins</span>
        </div>

        <div className={styles["checkbox-wrapper-12"]}>
          <div className={styles.cbx}>
            <input
              type="checkbox"
              id="users-checkbox"
              aria-label={"Show Users"}
              checked={showUsers}
              onChange={() => setShowUsers((v) => !v)}
            />
            <label htmlFor="users-checkbox"></label>
            <svg width="15" height="14" viewBox="0 0 15 14" fill="none">
              <path d="M2 8.36364L6.23077 12L13 2"></path>
            </svg>
          </div>
          <span className={styles.filterLabel}>Users</span>
        </div>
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
            <div className={styles.actions}>
              <div className={styles["checkbox-wrapper-26"]}
                  tabIndex={0}
                  aria-label={`${user.username} checkbox, currently role ${user.role}`}
                  onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter") {
                      e.preventDefault();
                      toggleRole(user);
                  }}}>
                <input
                  type="checkbox"
                  id={`cb-${user.user_id}`}
                  checked={user.role === "ADMIN"}
                  onChange={() => toggleRole(user)}
                />
                <label
                  htmlFor={`cb-${user.user_id}`}
                  className={styles["check-box"]}
                  aria-label={`Make ${user.username} ${user.role === "ADMIN" ? "a user" : "an admin"}`}
                ></label>
              </div>
              <button
                className={styles.deleteButton}
                onClick={() => deleteUser(user.user_id+"", user.username, user.email)}
                tabIndex={0}
                aria-label={`Delete ${user.username}'s acount`}
              >
                DELETE
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
