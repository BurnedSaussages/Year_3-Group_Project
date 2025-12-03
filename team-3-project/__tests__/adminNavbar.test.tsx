import { render, screen } from "@testing-library/react";
import Header from "../components/header";
import * as nextNavigation from "next/navigation";

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
  usePathname: jest.fn(),
}));

describe("Header component on admin pages", () => {
  beforeEach(() => {
    (nextNavigation.useRouter as jest.Mock).mockReturnValue({
      push: jest.fn(),
    });
    (nextNavigation.usePathname as jest.Mock).mockReturnValue("/admin");
  });

  const checkLinks = (expectedLinks: { ariaLabel: string; href: string }[]) => {
    expectedLinks.forEach(({ ariaLabel, href }) => {
      const link = screen.getByRole("link", { name: ariaLabel });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute("href", href);
    });
  };

  it("renders correct header links for admin on admin page", () => {
    render(<Header role="admin" />);

    checkLinks([
      { ariaLabel: "Admin home", href: "/admin" },
      { ariaLabel: "User Home", href: "/" },
      { ariaLabel: "Manage Admins", href: "/admin/manage-admins" },
      { ariaLabel: "About", href: "/admin/about" },
      { ariaLabel: "Account details", href: "/admin/account" },
      { ariaLabel: "Profile Picture", href: "/admin/account" },
    ]);
  });
});
