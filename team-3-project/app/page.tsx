// app/page.tsx
export default function MainPage() {
  return (
    <main
      style={{
        padding: "2rem",
        textAlign: "center",
        minHeight: "calc(100vh - 73px)", // ensure content sits below navbar
      }}
    >
      <h1
        style={{
          fontSize: "2rem",
          fontWeight: "bold",
          color: "var(--text-primary)",
          marginBottom: "1rem",
        }}
      >
        Welcome to Access Play
      </h1>
      <p
        style={{
          fontSize: "1.2rem",
          color: "var(--text-secondary)",
        }}
      >
        Discover and explore your favorite games easily.
      </p>
    </main>
  );
}
