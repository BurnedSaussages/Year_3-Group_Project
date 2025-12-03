import {render, screen} from "@testing-library/react";
import PlatformTags from "@/components/games/tags/platformTags";

test("PlatformTags contains Android", () => {
    render(<PlatformTags appleAvailable={false} googleAvailable={true}/>);
    expect(screen.getByText("Android")).toBeInTheDocument();
});

test("PlatformTags contains iOS", () => {
    render(<PlatformTags appleAvailable={true} googleAvailable={false}/>);
    expect(screen.getByText("iOS")).toBeInTheDocument();
});