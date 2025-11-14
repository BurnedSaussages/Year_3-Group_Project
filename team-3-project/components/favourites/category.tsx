"use client";

import { useState } from "react";
import { X } from "lucide-react";
import styles from "../../styles/favourites.module.css";

interface Props {
  allCategories: string[];
}

export default function FavouriteCategories({ allCategories }: Props) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  const categories = allCategories;

  const toggleSelection = (value: string, list: string[], setList: (v: string[]) => void) => {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };


  return (
    <>
      {showCategoryModal && (
        <div className={styles.modalOverlay} onClick={() => setShowCategoryModal(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button className={styles.closeIcon} onClick={() => setShowCategoryModal(false)}>
              <X size={22} />
            </button>
            <h2>Select Categories</h2>
            <div className={styles.modalGrid}>
              {categories.map((cat) => (
                <div
                  key={cat}
                  className={`${styles.circleOption} ${selectedCategories.includes(cat) ? styles.selected : ""}`}
                  onClick={() => toggleSelection(cat, selectedCategories, setSelectedCategories)}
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
