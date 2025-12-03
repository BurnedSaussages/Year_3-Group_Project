import { render, screen } from "@testing-library/react";
import FavouritesClient from "@/app/favourites/client";

jest.mock("@/components/favourites/title", () => () => <div data-testid="title" />);
jest.mock("@/components/favourites/search", () => () => <div data-testid="search" />);

describe("FavouritesClient", () => {
  it("renders title and search components", () => {
    render(
      <FavouritesClient
        games={[]}
        categories={[]}
        accessibilities={[]}
        tags={[]}
        userId={1}
      />
    );

    expect(screen.getByTestId("title")).toBeInTheDocument();
    expect(screen.getByTestId("search")).toBeInTheDocument();
  });
});
