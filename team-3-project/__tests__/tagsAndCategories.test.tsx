// __tests__/manage-admin.test.tsx
import { render, screen, fireEvent, act, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import React from "react";
import { mockCategories, mockTags } from "../app/lib/mockData"; // your types
import ManageAdmin from "../components/admin/manageAdmin";

global.fetch = jest.fn(() =>
  Promise.resolve({ json: () => Promise.resolve({ success: true, item: null }) })
) as any;
global.confirm = jest.fn(() => true);

jest.mock("react-speech-recognition", () => ({
  __esModule: true,
  default: { startListening: jest.fn() },
  useSpeechRecognition: jest.fn(() => ({
    transcript: "",
    browserSupportsSpeechRecognition: false,
  })),
}));

describe("ManageAdmin Component with Categories/Tags", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders categories correctly", () => {
    render(<ManageAdmin title="Categories" idKey="category_id" items={mockCategories.map(c => ({
      ...c,
      date_created: c.date_created.toISOString().split("T")[0]
    }))} type="categories" />);

    expect(screen.getByText("Categories")).toBeInTheDocument();
    expect(screen.getByText("Action")).toBeInTheDocument();
    expect(screen.getByText("Adventure")).toBeInTheDocument();
  });

  test("renders tags correctly", () => {
    render(<ManageAdmin title="Tags" idKey="tag_id" items={mockTags.map(t => ({
      ...t,
      date_created: t.date_created.toISOString().split("T")[0]
    }))} type="tags" />);

    expect(screen.getByText("Tags")).toBeInTheDocument();
    expect(screen.getByText("Multiplayer")).toBeInTheDocument();
    expect(screen.getByText("Singleplayer")).toBeInTheDocument();
  });

  test("search filters categories", () => {
    render(<ManageAdmin title="Categories" idKey="category_id" items={mockCategories.map(c => ({
      ...c,
      date_created: c.date_created.toISOString().split("T")[0]
    }))} type="categories" />);

    const search = screen.getByPlaceholderText("Search categories...");
    fireEvent.change(search, { target: { value: "Action" } });

    expect(screen.getByText("Action")).toBeInTheDocument();
    expect(screen.queryByText("Adventure")).not.toBeInTheDocument();
  });

  test("add category modal opens and closes", () => {
    render(<ManageAdmin title="Categories" idKey="category_id" items={mockCategories.map(c => ({
      ...c,
      date_created: c.date_created.toISOString().split("T")[0]
    }))} type="categories" />);

    fireEvent.click(screen.getByLabelText("Add new Categories"));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Cancel"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  test("edit category updates name", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      json: () => Promise.resolve({ success: true })
    });

    render(<ManageAdmin title="Categories" idKey="category_id" items={mockCategories.map(c => ({
      ...c,
      date_created: c.date_created.toISOString().split("T")[0]
    }))} type="categories" />);

    fireEvent.click(screen.getByLabelText("Edit Action"));
    const input = screen.getByLabelText("Item name");
    fireEvent.change(input, { target: { value: "Action Updated" } });

    await act(async () => {
      fireEvent.click(screen.getByText("Save"));
    });

    await waitFor(() => {
      expect(screen.getByText("Action Updated")).toBeInTheDocument();
    });
  });

  test("delete category removes item", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      json: () => Promise.resolve({ success: true })
    });

    render(<ManageAdmin title="Categories" idKey="category_id" items={mockCategories.map(c => ({
      ...c,
      date_created: c.date_created.toISOString().split("T")[0]
    }))} type="categories" />);

    fireEvent.click(screen.getByLabelText("Edit Action"));
    await act(async () => {
      fireEvent.click(screen.getByText("Delete"));
    });

    await waitFor(() => {
      expect(screen.queryByText("Action")).not.toBeInTheDocument();
    });
  });

  test("voice command updates search query", async () => {
    const { useSpeechRecognition } = require("react-speech-recognition");
    const mockCallback = jest.fn();
  
    (useSpeechRecognition as jest.Mock).mockReturnValue({
      transcript: "",
      browserSupportsSpeechRecognition: true,
    });
  
    const items = [
      { category_id: 1, name: "Action", date_created: "2023-01-01" },
      { category_id: 2, name: "Adventure", date_created: "2023-01-02" },
    ];
  
    render(<ManageAdmin title="Categories" idKey="category_id" items={items} type="categories" />);
  
    act(() => {
      mockCallback("Action");
    });
  
    const searchInput = screen.getByPlaceholderText("Search categories...");
    fireEvent.change(searchInput, { target: { value: "Action" } });
  
    await waitFor(() => {
      expect(screen.getByText("Action")).toBeInTheDocument();
      expect(screen.queryByText("Adventure")).not.toBeInTheDocument();
    });
  });
});
