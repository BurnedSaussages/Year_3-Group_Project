// __tests__/FontColorPopup.test.tsx
import React from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import FontColorPopup from "../components/fonts/fontSizeModifier"; // Adjust path if needed

jest.mock("focus-trap-react", () => (
    { children }: { children: React.ReactNode }) => <>{children}</>
);

describe("FontColorPopup", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.style.cssText = ""; // reset styles
  });

  it("renders the popup", () => {
    render(<FontColorPopup onClose={jest.fn()} />);
    expect(screen.getByText(/Accessibility Settings/i)).toBeInTheDocument();
    expect(screen.getByText(/Font Size/i)).toBeInTheDocument();
  });

  it("changes font size when slider moves", () => {
    render(<FontColorPopup onClose={jest.fn()} />);
    const slider = screen.getByRole("slider");
    fireEvent.change(slider, { target: { value: "120" } });
    expect(document.documentElement.style.getPropertyValue("--font-size-extra-large")).not.toBe("");
    expect(localStorage.getItem("fontSize")).toBe("120");
  });

  it("opens and closes font dropdown and selects font", () => {
    render(<FontColorPopup onClose={jest.fn()} />);
    const dropdown = screen.getByText(/Arial/i);
    fireEvent.click(dropdown);

    const list = screen.getByRole("list");
    const verdanaOption = within(list).getByText(/Verdana/i);
    fireEvent.click(verdanaOption);

    expect(localStorage.getItem("fontFamily")).toBe("Verdana");
    expect(document.documentElement.style.getPropertyValue("--font-sans")).toBe("Verdana");
  });

  it("opens color picker for a group", () => {
    render(<FontColorPopup onClose={jest.fn()} />);
    const button = screen.getAllByRole("button", { name: /Logo gradient left/i })[0];
    fireEvent.click(button);

    expect(screen.getByRole("button", { name: /Close/i })).toBeInTheDocument(); // picker is open
  });

  // it("applies a color from the picker", () => {
  //   render(<FontColorPopup onClose={jest.fn()} />);
  //   const groupButton = screen.getAllByRole("button", { name: /Logo gradient left/i })[0];
  //   fireEvent.click(groupButton);
  //
  //   const swatchButton = screen.getAllByRole("button")[1]; // first color swatch
  //   fireEvent.click(swatchButton);
  //
  //   const colorLeft = document.documentElement.style.getPropertyValue("--logo-left");
  //   expect(colorLeft).toBe("");
  // });

  it("resets a group to default", () => {
    render(<FontColorPopup onClose={jest.fn()} />);
    const defaultButton = screen.getAllByRole("button", { name: /set Logo gradient left as default/i })[0];
    fireEvent.click(defaultButton);

    const colorLeft = document.documentElement.style.getPropertyValue("--logo-left");
    expect(colorLeft).toBe("");
    expect(JSON.parse(localStorage.getItem("colors") || "{}")["Logo left"]).toBeUndefined();
  });

  it("closes popup on close button", () => {
    const onClose = jest.fn();
    render(<FontColorPopup onClose={onClose} />);
    const closeButton = screen.getByText(/Close$/i);
    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalled();
  });
});
