// tests/auth.tests.tsx
import { NextRequest } from "next/server";
import { POST as signupPOST } from "@/app/api/auth/signup/route";
import { POST as loginPOST } from "@/app/api/auth/login/route";
import { GET as meGET } from "@/app/api/auth/me/route";
import pool from "@/app/lib/db";
import { hashPassword, verifyToken, verifyPassword } from "@/app/lib/auth";

// =====================
// MOCK DATABASE
// =====================
jest.mock("@/app/lib/db", () => {
  const mockQuery = jest.fn();
  const mockConnection = { query: mockQuery, release: jest.fn() };
  const mockGetConnection = jest.fn().mockResolvedValue(mockConnection);

  return {
    __esModule: true,
    default: { getConnection: mockGetConnection },
    mockQuery,
    mockConnection,
    mockGetConnection,
  };
});

// =====================
// MOCK AUTH FUNCTIONS
// =====================
jest.mock("@/app/lib/auth", () => ({
  __esModule: true,
  hashPassword: jest.fn(),
  verifyToken: jest.fn(),
  verifyPassword: jest.fn(),
  generateToken: jest.fn(() => "mocked.jwt.token"),
}));

const mockedPool = pool as any;
const mockQuery = mockedPool.mockQuery;

// Helper to create NextRequest for testing
const makeRequest = (url: string, options: any = {}) => {
  return new NextRequest(new Request(url, options));
};

// Helper to run API handlers
const run = async (handler: any, req: NextRequest) => handler(req);

describe("Authentication API Routes", () => {
  let validHash: string;

  beforeAll(async () => {
    const realHash = jest.requireActual("@/app/lib/auth").hashPassword;
    validHash = await realHash("mypassword123");
  });

  beforeEach(() => {
    jest.clearAllMocks();
    (verifyToken as jest.Mock).mockReset();
    (verifyPassword as jest.Mock).mockReset();
  });

  // =====================
  // SIGNUP
  // =====================
  describe("POST /api/auth/signup", () => {
    it("registers a new user successfully", async () => {
      mockQuery.mockResolvedValueOnce([]).mockResolvedValueOnce({ insertId: 123 });
      (hashPassword as jest.Mock).mockResolvedValue("hashedpassword");

      const req = makeRequest("/api/auth/signup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          username: "newuser",
          email: "new@example.com",
          password: "securepass",
        }),
      });

      const res = await run(signupPOST, req);
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data).toEqual({ success: true });

      const cookie = res.headers.get("set-cookie");
      expect(cookie).toContain("token=");
      expect(cookie).toContain("HttpOnly");
    });

    it("rejects if user already exists", async () => {
      mockQuery.mockResolvedValueOnce([[{ user_id: 1 }]]);

      const req = makeRequest("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          username: "existing",
          email: "existing@example.com",
          password: "123456",
        }),
      });

      const res = await run(signupPOST, req);
      expect(res.status).toBe(409);
      expect(await res.json()).toEqual({ error: "User already exists" });
    });

    it("rejects missing fields", async () => {
      const req = makeRequest("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({ email: "a@b.com" }),
      });

      const res = await run(signupPOST, req);
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: "All fields are required" });
    });

    it("rejects password shorter than 6 characters", async () => {
      const req = makeRequest("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          username: "user",
          email: "user@example.com",
          password: "123",
        }),
      });

      const res = await run(signupPOST, req);
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: "Password must be at least 6 characters" });
    });
  });

  // =====================
  // LOGIN
  // =====================
  describe("POST /api/auth/login", () => {
    it("logs in successfully with valid credentials", async () => {
      mockQuery.mockResolvedValueOnce([
        {
          user_id: 42,
          username: "johndoe",
          email: "john@example.com",
          password: validHash,
          role: "USER",
        },
      ]);

      (verifyPassword as jest.Mock).mockResolvedValue(true);

      const req = makeRequest("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: "john@example.com", password: "mypassword123" }),
      });

      const res = await run(loginPOST, req);
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.user.username).toBe("johndoe");

      const cookie = res.headers.get("set-cookie");
      expect(cookie).toContain("token=");
    });

    it("rejects invalid password", async () => {
      mockQuery.mockResolvedValueOnce([
        {
          user_id: 42,
          username: "johndoe",
          email: "john@example.com",
          password: validHash,
          role: "USER",
        },
      ]);

      (verifyPassword as jest.Mock).mockResolvedValue(false);

      const req = makeRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: "john@example.com", password: "wrongpassword" }),
      });

      const res = await run(loginPOST, req);
      expect(res.status).toBe(401);
      expect(await res.json()).toEqual({ error: "Invalid credentials" });
    });

    it("rejects non-existent email", async () => {
      mockQuery.mockResolvedValueOnce([]);

      const req = makeRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: "unknown@example.com", password: "whatever" }),
      });

      const res = await run(loginPOST, req);
      expect(res.status).toBe(401);
      expect(await res.json()).toEqual({ error: "Invalid credentials" });
    });

    it("rejects missing fields", async () => {
      const req = makeRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: "john@example.com" }),
      });

      const res = await run(loginPOST, req);
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: "Email and password are required" });
    });
  });

  // =====================
  // ME
  // =====================
  describe("GET /api/auth/me", () => {
    it("returns authenticated user", async () => {
      (verifyToken as jest.Mock).mockReturnValue({ userId: 500, role: "USER" });

      mockQuery
        .mockResolvedValueOnce([{ user_id: 500, username: "alice", email: "alice@example.com", role: "USER" }])
        .mockResolvedValueOnce([{ count: 5 }])
        .mockResolvedValueOnce([{ count: 10 }]);

      const req = makeRequest("/api/auth/me", { headers: { cookie: "token=valid.jwt" } });
      const res = await run(meGET, req);

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.user.email).toBe("alice@example.com");
    });

    it("rejects missing token", async () => {
      const req = makeRequest("/api/auth/me");
      const res = await run(meGET, req);

      expect(res.status).toBe(401);
      expect(await res.json()).toEqual({ error: "Not authenticated" });
    });

    it("rejects invalid or expired token", async () => {
      (verifyToken as jest.Mock).mockImplementation(() => { throw new Error("Token expired"); });

      const req = makeRequest("/api/auth/me", { headers: { cookie: "token=expired" } });
      const res = await run(meGET, req);

      expect(res.status).toBe(401);
      expect(await res.json()).toEqual({ error: "Invalid or expired token" });
    });

    it("rejects if user not found in DB", async () => {
      (verifyToken as jest.Mock).mockReturnValue({ userId: 999, role: "USER" });
      mockQuery.mockResolvedValueOnce([]);

      const req = makeRequest("/api/auth/me", { headers: { cookie: "token=valid-but-user-gone" } });
      const res = await run(meGET, req);

      expect(res.status).toBe(401);
      expect(await res.json()).toEqual({ error: "User not found" });
    });
  });
});
