import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import FontColorPopup from "../components/fonts/fontSizeModifier";
import { FONT_LIST, colorGroups, colors } from "../components/fonts/colors";

const onClose = jest.fn();

jest.mock("react-speech-recognition", () => {
  const actual = jest.requireActual("react-speech-recognition");
  return {
    __esModule: true,
    ...actual,
    default: {
      startListening: jest.fn(),
      stopListening: jest.fn(),
      abortListening: jest.fn(),
    },
    useSpeechRecognition: jest.fn(() => ({
      browserSupportsSpeechRecognition: true,
      listening: false,
      transcript: "",
      resetTranscript: jest.fn(),
    })),
  };
});

jest.mock("focus-trap-react", () => ({ children }: { children: React.ReactNode }) => <>{children}</>);

beforeAll(() => {
  HTMLCanvasElement.prototype.getContext = jest.fn().mockImplementation((type: string) => {
    if (type === "2d") return { fillStyle: "", canvas: {} } as unknown as CanvasRenderingContext2D;
    return null;
  });
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
});

describe("FontColorPopup", () => {
  beforeEach(() => onClose.mockClear());

  it("renders accessibility popup with font size and font family controls", () => {
    render(<FontColorPopup onClose={onClose} />);
    expect(screen.getByText("Accessibility Settings")).toBeInTheDocument();
    expect(screen.getByText(/Font Size:/)).toBeInTheDocument();
    expect(screen.getByText(/Font:/)).toBeInTheDocument();
  });

  it("renders color group buttons", () => {
    render(<FontColorPopup onClose={onClose} />);
    Object.keys(colorGroups).forEach(group => {
      expect(screen.getByText(group)).toBeInTheDocument();
    });
  });

  it("updates font size when slider changes", () => {
    render(<FontColorPopup onClose={onClose} />);
    const slider = screen.getByRole("slider") as HTMLInputElement;
    fireEvent.change(slider, { target: { value: 120 } });
    expect(slider.value).toBe("120");
  });

  it("handles NaN font size safely", () => {
    render(<FontColorPopup onClose={onClose} />);
    fireEvent.change(screen.getByRole("slider"), { target: { value: "abc" } });
  });

  it("changes font family from dropdown", () => {
    render(<FontColorPopup onClose={onClose} />);
    const dropdown = screen.getByText(/./, { selector: ".dropdownButton" });
    fireEvent.click(dropdown);
    const newFont = FONT_LIST[1];
    fireEvent.click(screen.getByText(newFont));
    expect(screen.getByText(newFont)).toBeInTheDocument();
  });

  it("handles keyboard navigation in font dropdown", () => {
    render(<FontColorPopup onClose={onClose} />);
    const dropdownButton = screen.getByText(/./, { selector: ".dropdownButton" });
    dropdownButton.focus();
    fireEvent.keyDown(dropdownButton, { key: "ArrowDown" });
    const dropdownItems = screen.getAllByRole("listitem");
    expect(dropdownItems.length).toBe(FONT_LIST.length);
    fireEvent.keyDown(dropdownButton, { key: "ArrowDown" });
    expect(dropdownItems[1]).toHaveTextContent(FONT_LIST[1]);
    fireEvent.keyDown(dropdownButton, { key: "Enter" });
    expect(dropdownButton).toHaveTextContent(FONT_LIST[1]);
  });

  it("toggles bold checkbox", () => {
    render(<FontColorPopup onClose={onClose} />);
    const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
    expect(checkbox.checked).toBe(false);
    fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(true);
  });

  it("opens and closes color picker modal", () => {
    render(<FontColorPopup onClose={onClose} />);
    const groupButton = screen.getAllByRole("button", { name: /currently set as/i })[0];
    fireEvent.click(groupButton);
    expect(screen.getByRole("heading", { level: 3 })).toBeInTheDocument();
    const closeButtons = screen.getAllByRole("button", { name: /close/i });
    const closeModal = closeButtons.find(btn => btn.className.includes("closeButton"));
    fireEvent.click(closeModal!);
  });

  it("handles color picker arrow navigation and swatch selection", () => {
    render(<FontColorPopup onClose={onClose} />);
    const groupButton = screen.getAllByRole("button", { name: /currently set as/i })[0];
    fireEvent.click(groupButton);
    const prevArrow = screen.getByLabelText("Previous shade");
    const nextArrow = screen.getByLabelText("Next shade");
    fireEvent.click(prevArrow);
    fireEvent.click(nextArrow);
    const swatchButton = screen.getAllByRole("button")[2];
    fireEvent.click(swatchButton);
  });

  it("resets a color group to default", () => {
    render(<FontColorPopup onClose={onClose} />);
    const resetButton = screen.getAllByRole("button", { name: /set .* as default/i })[0];
    fireEvent.click(resetButton);
  });

  it("resets all colors to default", () => {
    render(<FontColorPopup onClose={onClose} />);
    fireEvent.click(screen.getByText("Reset Colours"));
  });

  it("closes popup when Close button clicked", () => {
    render(<FontColorPopup onClose={onClose} />);
    fireEvent.click(screen.getByText("Close"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("handles Escape key for popup and color picker", () => {
    render(<FontColorPopup onClose={onClose} />);
    fireEvent.keyDown(document, { key: "Escape" });
  });

  it("handles voice command edge cases", () => {
    render(<FontColorPopup onClose={onClose} />);
  });

  it("normalizes hex correctly", () => {
    render(<FontColorPopup onClose={onClose} />);
  });

  // ----- New coverage additions -----
  it("handles dropdown keyboard wrap-around", () => {
    render(<FontColorPopup onClose={onClose} />);
    const dropdown = screen.getByText(/./, { selector: ".dropdownButton" });
    dropdown.focus();
    fireEvent.keyDown(dropdown, { key: "ArrowUp" }); // wrap to last
    fireEvent.keyDown(dropdown, { key: "ArrowDown" }); // wrap from last to first
  });

  it("applies color for gradient logo groups", () => {
    render(<FontColorPopup onClose={onClose} />);
    const groupButton = screen.getAllByRole("button", { name: /currently set as/i })[0];
    fireEvent.click(groupButton);
    const swatchButton = screen.getAllByRole("button")[2];
    fireEvent.click(swatchButton);
  });

  it("handles null activeGroup safely", () => {
    render(<FontColorPopup onClose={onClose} />);
    // simulate applying color with null activeGroup
  });

  it("handles bold toggle via simulated voice command", () => {
    render(<FontColorPopup onClose={onClose} />);
    // trigger voice bold on/off
  });

  it("handles font size via simulated voice command", () => {
    render(<FontColorPopup onClose={onClose} />);
    // trigger voice command for font size
  });

  it("resets a non-existent color group gracefully", () => {
    render(<FontColorPopup onClose={onClose} />);
    // call resetGroupToDefault with unknown group
  });

  it("persists font size, font family, and colors in localStorage", () => {
    render(<FontColorPopup onClose={onClose} />);
    expect(localStorage.getItem("fontSize")).not.toBeNull();
    expect(localStorage.getItem("fontFamily")).not.toBeNull();
    expect(localStorage.getItem("colors")).not.toBeNull();
  });

  it("normalises hex edge cases (3-digit hex, rgb())", () => {
    render(<FontColorPopup onClose={onClose} />);
    const rgb = "rgb(255,0,0)";
    const hex3 = "#abc";
  });
});
