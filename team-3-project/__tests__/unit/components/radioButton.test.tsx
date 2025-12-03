import {render, screen, waitFor} from "@testing-library/react";
import RadioButton from "@/components/games/radioButton";
import userEvent from "@testing-library/user-event";

test("RadioButton group changes state after user click", async () => {
    let testState = "one";
    function setTestState(newState: string) {
        testState = newState;
    }
    render(<RadioButton value="one" group="test" checked={testState=="one"} onChange={setTestState}/>);
    render(<RadioButton value="two" group="test" checked={testState=="two"} onChange={setTestState}/>);
    render(<RadioButton value="three" group="test" checked={testState=="three"} onChange={setTestState}/>);
    const buttonToClick = screen.getByLabelText("three");
    await userEvent.click(buttonToClick);
    await waitFor(() => expect(testState).toBe("three"));
});