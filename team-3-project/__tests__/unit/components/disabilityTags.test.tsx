import {render, screen} from "@testing-library/react";
import DisabilityTags from "@/components/games/tags/disabilityTags";

test("DisabilityTags shows Cognitive tag", () => {
    render(<DisabilityTags cognitive={true} hearing={false} motor={false} speech={false} vision={false}/>);
    expect(screen.getByText("Cognitive")).toBeInTheDocument();
});

test("DisabilityTags shows Hearing tag", () => {
    render(<DisabilityTags cognitive={false} hearing={true} motor={false} speech={false} vision={false}/>);
    expect(screen.getByText("Hearing")).toBeInTheDocument();
});

test("DisabilityTags shows Motor tag", () => {
    render(<DisabilityTags cognitive={false} hearing={false} motor={true} speech={false} vision={false}/>);
    expect(screen.getByText("Motor")).toBeInTheDocument();
});

test("DisabilityTags shows Speech tag", () => {
    render(<DisabilityTags cognitive={false} hearing={false} motor={false} speech={true} vision={false}/>);
    expect(screen.getByText("Speech")).toBeInTheDocument();
});

test("DisabilityTags shows Vision tag", () => {
    render(<DisabilityTags cognitive={false} hearing={false} motor={false} speech={false} vision={true}/>);
    expect(screen.getByText("Vision")).toBeInTheDocument();
});