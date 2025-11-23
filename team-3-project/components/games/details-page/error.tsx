/**
 * Error Component
 *
 * Displays an error message when game data fails to load.
 */

import React from 'react';
import styles from '@/styles/game-details.module.css';

interface ErrorProps {
    message: string | null;
}

const Error: React.FC<ErrorProps> = ({ message }) => {
    return (
        <main className={styles.main}>
            <div className={styles.container}>
                <div className={styles.card} style={{ display: 'flex', justifyContent: 'center' }}>
                    <div className={styles.error}>
                        <h1 className={styles.title}>Error</h1>
                        <p className={styles.errorMessage}>{message || 'An error occurred'}</p>
                    </div>
                </div>
            </div>
        </main>
    );
};

export default Error;