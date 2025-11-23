import { Html, Text, Button, Container } from "@react-email/components";

export default function WelcomeEmail({ username }: { username: string }) {
    return (
        <Html>
            <Container style={{ padding: "40px", fontFamily: "Arial, sans-serif" }}>
                <h1>Welcome to Access Play, {username}!</h1>
                <Text>Your account has been successfully created.</Text>
                <Text>Discover thousands of accessible games designed for everyone.</Text>
                <Button href={`${process.env.NEXT_PUBLIC_APP_URL}/dashboard`} style={{
                    background: "#2563eb",
                    color: "white",
                    padding: "12px 24px",
                    borderRadius: "8px",
                    textDecoration: "none",
                    marginTop: "20px",
                    display: "inline-block"
                }}>
                    Explore Games
                </Button>
            </Container>
        </Html>
    );
}