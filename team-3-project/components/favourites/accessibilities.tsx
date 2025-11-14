"use client";

import { useState } from "react";
import { Search, ChevronDown, X, StarIcon, HeartIcon } from "lucide-react";
import styles from "../../styles/favourites.module.css";

interface Props {
    allAccessibilities: string[];
}

export default function FavouriteAccessibilities({  allAccessibilities }: Props) {
    const [selectedcategories, setSelectedcategories] = useState<string[]>([]);
    const [showAccessibilityModal, setShowAccessibilityModal] = useState(false);
  
    const accessibilities = allAccessibilities;
  
  
    const toggleSelection = (value: string, list: string[], setList: (v: string[]) => void) => {
      setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
    };
    return (
        <>
        {showAccessibilityModal && (
            <div className={styles.modalOverlay} onClick={() => setShowAccessibilityModal(false)}>
              <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <button className={styles.closeIcon} onClick={() => setShowAccessibilityModal(false)}>
                  <X size={22} />
                </button>
                <h2>Select categories</h2>
                <div className={styles.modalGrid}>
                  {accessibilities.map((cat) => (
                    <div
                      key={cat}
                      className={`${styles.circleOption} ${selectedcategories.includes(cat) ? styles.selected : ""}`}
                      onClick={() => toggleSelection(cat, selectedcategories, setSelectedcategories)}
                    >
                      {cat}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}    
          </>
        )
}
