/**
 * Loading Component
 *
 * Displays a loading spinner while game data is being fetched.
 */

import React from 'react';
import styles from '@/styles/game-details.module.css';

const Loading: React.FC = () => {
    return (
        <main className={styles.main}>
            <div className={styles.container}>
                <div className={styles.card} style={{ display: 'flex', justifyContent: 'center' }}>
                    <div className={styles.loading}>
                        <div className={styles.spinner}></div>
                        <p>Loading game...</p>
                    </div>
                </div>
            </div>
        </main>
    );
};

export default Loading;