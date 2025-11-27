// __tests__/manage-admin.test.tsx
import { render, screen, fireEvent, act, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { mockUsers } from "../app/lib/mockData";

// Mock fetch and confirm globally
global.fetch = jest.fn(() => Promise.resolve({ json: () => Promise.resolve({}) })) as any;
global.confirm = jest.fn(() => true);

// Mock react-speech-recognition before importing component
jest.mock("react-speech-recognition", () => ({
  __esModule: true,
  default: { startListening: jest.fn() },
  useSpeechRecognition: jest.fn(() => ({
    transcript: "",
    browserSupportsSpeechRecognition: false,
  })),
}));

describe("ManageAdmin Component", () => {
  let ManageAdmin: any;

  beforeEach(() => {
    jest.clearAllMocks();
    // Require the component after mocks are set
    ManageAdmin = require("../components/admin/addAdmins").default;
  });

  test("renders users from mockData.tsx", () => {
    render(<ManageAdmin users={mockUsers} />);
    expect(screen.getByText("Manage Admins")).toBeInTheDocument();
    expect(screen.getByText("User1")).toBeInTheDocument();
    expect(screen.getByText("u1@test.com")).toBeInTheDocument();
    expect(screen.getByText("User2")).toBeInTheDocument();
  });

  test("search filters users by typing", () => {
    render(<ManageAdmin users={mockUsers} />);
    const search = screen.getByPlaceholderText("Search users...");
    fireEvent.change(search, { target: { value: "User1" } });
    expect(screen.getByText("User1")).toBeInTheDocument();
    expect(screen.queryByText("User2")).not.toBeInTheDocument();
  });

  test("filter toggle hides admins", () => {
    render(<ManageAdmin users={mockUsers} />);
    const adminCheckbox = screen.getByLabelText("Show Admins");
    fireEvent.click(adminCheckbox);

    // User1 is ADMIN
    expect(screen.queryByText("User1")).not.toBeInTheDocument();
    // User2 is USER
    expect(screen.getByText("User2")).toBeInTheDocument();
  });

  test("filter toggle hides users", () => {
    render(<ManageAdmin users={mockUsers} />);
    const usersCheckbox = screen.getByLabelText("Show Users");
    fireEvent.click(usersCheckbox);

    // User2 is USER
    expect(screen.queryByText("User2")).not.toBeInTheDocument();
    // User1 is ADMIN
    expect(screen.getByText("User1")).toBeInTheDocument();
  });

  test("role toggle updates UI and sends fetch", async () => {
    render(<ManageAdmin users={mockUsers} />);
    const user2Toggle = screen.getByLabelText("Make User2 an admin");

    await act(async () => {
      fireEvent.click(user2Toggle);
    });

    expect(global.confirm).toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledWith(
      "/api/admin/update-role",
      expect.any(Object)
    );
  });

  test("delete button removes user", async () => {
    render(<ManageAdmin users={mockUsers} />);
    const deleteBtn = screen.getByLabelText("Delete User2's acount");

    await act(async () => {
      fireEvent.click(deleteBtn);
    });

    expect(global.confirm).toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledWith(
      "/api/admin/delete-user",
      expect.any(Object)
    );

    expect(screen.queryByText("User2")).not.toBeInTheDocument();
  });

  test("voice command search filters users", async () => {
    // Update the mock to simulate voice input
    const { useSpeechRecognition } = require("react-speech-recognition");
    (useSpeechRecognition as jest.Mock).mockReturnValue({
      transcript: "User1",
      browserSupportsSpeechRecognition: true,
    });

    render(<ManageAdmin users={mockUsers} />);

    await waitFor(() => {
      expect(screen.getByText("User1")).toBeInTheDocument();
      expect(screen.queryByText("User2")).not.toBeInTheDocument();
    });
  });
});
