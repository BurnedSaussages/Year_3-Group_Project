"use client";

import React, { useState, useMemo } from "react";
import styles from "@/styles/admin-management.module.css";

export type AdminItem = {
  name: string;
  date_created: string;
  [key: string]: any; // tag_id / category_id etc.
};

type Props = {
  title: string;
  idKey: string;
  items: AdminItem[];
  type: string; 
};

export default function ManageAdmin({ title, idKey, items: initialItems, type }: Props) {
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState<AdminItem | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredItems = useMemo(() =>
    items
      .filter(i => i.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name)),
    [items, searchQuery]
  );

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
      <div className={styles.header}>
        <h1 className={styles.title}>{title}</h1>
        <input
          className={styles.searchInput}
          type="text"
          placeholder={`Search ${title.toLowerCase()}...`}
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
        <button className={styles.addButton} onClick={() => { setShowAddModal(true); setNewName(""); }}>+</button>
      </div>

      <div className={styles.list}>
        {filteredItems.length === 0 && <div className={styles.noResults}>No items found.</div>}
        {filteredItems.map(item => (
          <div 
            key={item[idKey]} 
            className={styles.listItem} 
            onClick={() => {
              setEditing(item);
              setNewName(item.name);
            }}
          >
            <div className={styles.itemName}>{item.name}</div>
            <div className={styles.itemDate}>{item.date_created}</div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2>Edit</h2>
            <input className={styles.input} value={newName} onChange={e => setNewName(e.target.value)} />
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
          <div className={styles.modal}>
            <h2>Add</h2>
            <input className={styles.input} value={newName} onChange={e => setNewName(e.target.value)} />
            <div className={styles.modalButtons}>
              <button className={styles.button} onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className={styles.button} onClick={addItem}>Add</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}