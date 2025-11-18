import React, {ChangeEvent, useState} from "react";

interface CheckboxProps {id: string; text: string, defaultChecked?: boolean}

// isChecked replaced with this from:
// https://hackernoon.com/how-to-set-a-default-checkbox-value-in-react
// isChecked and setIsChecked and checkHandler from:
// https://dev.to/collegewap/how-to-work-with-checkboxes-in-react-44bc?comments_sort=latest
// e => checkHandler() from:
// https://react.dev/reference/react-dom/components/input#controlling-an-input-with-a-state-variable
const Checkbox: React.FC<CheckboxProps> = ({id, text, defaultChecked=false}) => {
    const [isChecked, setIsChecked] = useState(defaultChecked);
    const checkHandler = (e: ChangeEvent<HTMLInputElement>) => {
        setIsChecked(e.target.checked);
        e.currentTarget.form?.requestSubmit();
    }
    return (
        <div className="m-1">
            <input type="checkbox" id={id} name={id} defaultChecked={defaultChecked} onChange={e => checkHandler(e)}/>
            <label htmlFor={id} className="pl-1 select-none ">{text}</label>
        </div>
    );
}
export default Checkbox;