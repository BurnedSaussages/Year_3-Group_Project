"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import styles from "@/styles/admin-management.module.css";

export type AdminItem = {
  name: string;
  date_created: string;
  [key: string]: any;
};
/**
 * Component props for ManageAdmin.
 *
 * @property title - Title of the admin management page ("Genres", "Platforms", etc.)
 * @property idKey - The property name used as the item's unique identifier (e.g. "genre_id").
 * @property items - Initial collection of items to manage.
 * @property type - Entity type passed to the backend API ("genre", "platform", etc.)
 */
type Props = {
  title: string;
  idKey: string;
  items: AdminItem[];
  type: string; 
};
/**
 * Generic admin management item type.
 *
 * Represents any manageable entity (genre, platform, tag, etc.)
 * in the admin panel.
 *
 * @property name - Item name displayed in UI.
 * @property date_created - ISO date string when the item was created.
 * @property [key: string] - Additional dynamic fields (e.g. database ID).
 */
export default function ManageAdmin({ title, idKey, items: initialItems, type }: Props) {
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState<AdminItem | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const modalRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.title = title;
  }, []);
  const filteredItems = useMemo(() =>
    items
      .filter(i => i.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name)),
    [items, searchQuery]
  );
  useEffect(() => {
    document.title = 'Analytics';
  }, []);
  const commands: any[] = [
    { command: ["search *", "search for *"], callback: (query: string) => { if (!showAddModal && !editing) setSearchQuery(query); } },
    { command: ["add", "create"], callback: () => { if (showAddModal) addItem(); else setShowAddModal(true); } },
    { command: ["cancel"], callback: () => { if (showAddModal) setShowAddModal(false); else if (editing) setEditing(null); } },
    { command: ["name *"], callback: (text: string) => { if (showAddModal) setNewName(text); } },
    { command: ["save"], callback: () => { if (editing) saveEdit(); } },
    { command: ["delete"], callback: () => { if (editing) deleteCurrent(); } },
    { command: ["edit name *", "rename *", "type *"], callback: (text: string) => { if (editing) setNewName(text); } },
    { command: ["clear text", "clear"], callback: () => { if (editing) setNewName(""); } },
    ...items.map(item => ({ command: [`click ${item.name.toLowerCase()}`, `edit ${item.name.toLowerCase()}`], callback: () => { setEditing(item); setNewName(item.name); } }))
  ];

  const { browserSupportsSpeechRecognition } = useSpeechRecognition({ commands });
  
  useEffect(() => {
    if (browserSupportsSpeechRecognition) {
      SpeechRecognition.startListening({ continuous: true });
    }
  }, [browserSupportsSpeechRecognition]);
    
  useEffect(() => {
    if (!showAddModal && !editing) return;

    const modal = modalRef.current;
    if (!modal) return;

    const focusableSelectors = [
      'a[href]',
      'button',
      'textarea',
      'input',
      'select',
      '[tabindex]:not([tabindex="-1"])'
    ];
    const focusableEls = Array.from(modal.querySelectorAll<HTMLElement>(focusableSelectors.join(',')));
    const firstEl = focusableEls[0];
    const lastEl = focusableEls[focusableEls.length - 1];

    firstEl?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setEditing(null);
        setShowAddModal(false);
      }
      if (e.key === "Tab") {
        if (focusableEls.length === 0) return;
        if (e.shiftKey) {
          if (document.activeElement === firstEl) {
            e.preventDefault();
            lastEl.focus();
          }
        } else {
          if (document.activeElement === lastEl) {
            e.preventDefault();
            firstEl.focus();
          }
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [showAddModal, editing]);

  const saveEdit = async () => {
    if (!editing) return;
    const res = await fetch(`/api/admin/edit`, { 
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: type, id: editing[idKey], name: newName }),
    });
    const data = await res.json();
    if (data.success) {
      setItems(prev => prev.map(i => i[idKey] === editing[idKey] ? { ...i, name: newName } : i));
      setEditing(null);
    }
  };

  const deleteCurrent = async () => {
    if (!editing) return;
    const confirmed = confirm(`Delete "${editing.name}"?`);
    if (!confirmed) return;

    const res = await fetch(`/api/admin/delete`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type:type, id:editing[idKey] })
    });
    const data = await res.json();
    if (data.success) {
      setItems(prev => prev.filter(i => i[idKey] !== editing[idKey]));
      setEditing(null);
    }
  };

  const addItem = async () => {
    const res = await fetch(`/api/admin/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type:type, name: newName }),
    });
    const data = await res.json();
    if (data.success && data.item) {
      setItems(prev => [...prev, { ...data.item, date_created: new Date(data.item.date_created).toISOString().split("T")[0] }]);
      setShowAddModal(false);
      setNewName("");
    }
  };

  return (
    <div className={styles.container}>
      <main>
        <div className={styles.header}>
          <div className={styles.headerTop}>
            <h1 className={styles.title}>{title}</h1>
            <button
              className={styles.addButton}
              onClick={() => {
                setShowAddModal(true);
                setNewName("");
              }}
              aria-label={`Add new ${title}`}
            >
              +
            </button>
          </div>
          <input
            className={styles.searchInput}
            type="text"
            placeholder={`Search ${title.toLowerCase()}...`}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            aria-label={`Search ${title}`}
          />
        </div>
      <div className={styles.list}>
        {filteredItems.length === 0 && <div className={styles.noResults}>No items found.</div>}
        {filteredItems.map(item => (
          <div 
            key={item[idKey]} 
            className={styles.listItem} 
            tabIndex={0}
            role="button"
            onClick={() => {
              setEditing(item);
              setNewName(item.name);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                setEditing(item);
                setNewName(item.name);
              }
            }}
            aria-label={`Edit ${item.name}`}
          >
            <div className={styles.itemName}>{item.name}</div>
            <div className={styles.itemDate}>{item.date_created}</div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className={styles.modalOverlay}>
          <div
            className={styles.modal}
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-modal-title"
          >
            <h2 id="edit-modal-title">Edit</h2>
            <input
              className={styles.input}
              value={newName}
              onChange={e => setNewName(e.target.value)}
              aria-label="Item name"
            />
            <div className={styles.modalButtons}>
              <button className={styles.deleteButton} onClick={deleteCurrent}>Delete</button>
              <button className={styles.button} onClick={() => setEditing(null)}>Cancel</button>
              <button className={styles.button} onClick={saveEdit}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className={styles.modalOverlay}>
          <div
            className={styles.modal}
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-modal-title"
          >
            <h2 id="add-modal-title">Add</h2>
            <input
              className={styles.input}
              value={newName}
              onChange={e => setNewName(e.target.value)}
              aria-label="Item name"
            />
            <div className={styles.modalButtons}>
              <button className={styles.button} onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className={styles.button} onClick={addItem}>Add</button>
            </div>
          </div>
        </div>
      )}
      </main>
    </div>
  );
}
