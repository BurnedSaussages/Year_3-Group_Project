/**
 * @module app/page
 * @name page
 * @description
 * The main landing page for Access Play.
 * 
 * Displays a welcoming message and brief description of the site.
 * Ensures content is rendered below the header navigation.
 */

/**
 * MainPage component.
 *
 * Renders the landing page of Access Play.
 * Includes a centered heading and description text.
 *
 * @example
 * ```tsx
 * <MainPage />
 * ```
 *
 * @returns {JSX.Element} The main page content.
 */

export default function MainPage() {
  return (
    <main
      style={{
        padding: "2rem",
        textAlign: "center",
        minHeight: "calc(100vh - 73px)",
      }}
    >
      <h1
        style={{
          fontSize: "var(--font-size-hero)",
          fontWeight: "bold",
          color: "var(--text-primary)",
          marginBottom: "1rem",
        }}
      >
        Welcome to Access Play
      </h1>
      <p
        style={{
          fontSize: "var(--font-size-title)",
          color: "var(--text-secondary)",
        }}
      >
        Discover and explore your favorite games easily.
      </p>
    </main>
  );
}
