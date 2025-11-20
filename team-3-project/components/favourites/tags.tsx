"use client";

import { useState } from "react";
import { X } from "lucide-react";
import styles from "../../styles/favourites.module.css";

interface Props {
  tags: string[];
}

export default function FavouriteTags({ tags }: Props) {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showTagModal, setShowTagModal] = useState(false);

  const toggleSelection = (value: string, list: string[], setList: (v: string[]) => void) => {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  return (
    <>
      {showTagModal && (
        <div className={styles.modalOverlay} onClick={() => setShowTagModal(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button className={styles.closeIcon} onClick={() => setShowTagModal(false)}>
              <X size={22} />
            </button>
            <h2>Select Tags</h2>
            <div className={styles.modalGrid}>
              {tags.map((cat) => (
                <div
                  key={cat}
                  className={`${styles.circleOption} ${selectedTags.includes(cat) ? styles.selected : ""}`}
                  onClick={() => toggleSelection(cat, selectedTags, setSelectedTags)}
                >
                  {cat}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
