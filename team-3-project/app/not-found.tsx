import Link from 'next/link';
import styles from '@/styles/not-found.module.css';

export default function NotFound() {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>404</h1>
        <p className={styles.subtitle}>Oops! The page you're looking for doesn't exist.</p>
        <p className={styles.description}>
          It might have been removed, renamed, or maybe you just typed the wrong URL.
        </p>
        <Link href="/" className={styles.homeButton}>
          Go Back Home
        </Link>
      </div>
    </div>
  );
}
