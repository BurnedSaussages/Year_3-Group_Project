// __tests__/fontSizeModifier.test.tsx
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import FontColorPopup from "../components/fonts/fontSizeModifier";
import { FONT_LIST, colorGroups } from "../components/fonts/colors";

const onClose = jest.fn();

// Mock focus-trap-react globally
jest.mock("focus-trap-react", () => {
  return ({ children }: { children: React.ReactNode }) => <>{children}</>;
});

beforeAll(() => {
    HTMLCanvasElement.prototype.getContext = jest.fn().mockImplementation((type: string) => {
      if (type === "2d") {
        return {
          fillStyle: "",
        } as unknown as CanvasRenderingContext2D;
      }
      return null; // for other context types
    });
  });
  
describe("FontColorPopup", () => {
  beforeEach(() => {
    onClose.mockClear();
  });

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

  it("changes font family from dropdown", () => {
    render(<FontColorPopup onClose={onClose} />);
    const dropdown = screen.getByText(FONT_LIST[0]);
    fireEvent.click(dropdown);

    const newFont = FONT_LIST[1];
    fireEvent.click(screen.getByText(newFont));
    expect(screen.getByText(newFont)).toBeInTheDocument();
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
    expect(screen.getByText(/Choose a color/i)).toBeInTheDocument();

    const closeModal = screen.getByRole("button", { name: /close/i });
    fireEvent.click(closeModal);
    expect(screen.queryByText(/Pick a color/i)).not.toBeInTheDocument();
  });

  it("resets a color group to default", () => {
    render(<FontColorPopup onClose={onClose} />);
    const resetButton = screen.getAllByRole("button", { name: /set .* as default/i })[0];

    fireEvent.click(resetButton);
    // optionally check some state or class change for reset
  });

  it("resets all colors to default", () => {
    render(<FontColorPopup onClose={onClose} />);
    const resetAllButton = screen.getByText("Reset Colours");

    fireEvent.click(resetAllButton);
    // optionally check state/class changes
  });

  it("closes popup when Close button clicked", () => {
    render(<FontColorPopup onClose={onClose} />);
    const closeButton = screen.getByText("Close");

    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
