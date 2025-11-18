"use client";

import React, {ChangeEvent, useState} from "react";
import { useRouter } from "next/navigation";
import Form from "next/form";

interface FilterBoxProps {disability?: string}
export default function FilterBox({disability}: FilterBoxProps) {
    // const router = useRouter();
    // function applyFilters(disability: string) {
    //     // router.push(`/games/f`)
    // }
    return (
        <Form action="" className="m-2 p-2 bg-neutral-800 rounded-md col-span-1">
            <h2 className="text-lg font-bold">Search Filters</h2>
            <p className="font-bold">Disability Category</p>
            <Checkbox id="cognitiveCheckbox" text="Cognitive" initialIsChecked={isDisabilityFiltered("Cognitive", disability)}/>
            <Checkbox id="hearingCheckbox" text="Hearing" initialIsChecked={isDisabilityFiltered("Hearing", disability)}/>
            <Checkbox id="motorCheckbox" text="Motor" initialIsChecked={isDisabilityFiltered("Motor", disability)}/>
            <Checkbox id="speechCheckbox" text="Speech" initialIsChecked={isDisabilityFiltered("Speech", disability)}/>
            <Checkbox id="visionCheckbox" text="Vision" initialIsChecked={isDisabilityFiltered("Vision", disability)}/>
        </Form>
    );
}

function isDisabilityFiltered(name: string, disability?: string): boolean {
    if (disability!=null) {
        return disability.toLowerCase()===name.toLowerCase();
    } else {
        return false;
    }
}

interface CheckboxProps {id: string; text: string, initialIsChecked?: boolean}

// isChecked and setIsChecked and checkHandler from:
// https://dev.to/collegewap/how-to-work-with-checkboxes-in-react-44bc?comments_sort=latest
// e => checkHandler() from:
// https://react.dev/reference/react-dom/components/input#controlling-an-input-with-a-state-variable
const Checkbox: React.FC<CheckboxProps> = ({id, text, initialIsChecked=false}) => {
    const [isChecked, setIsChecked] = useState(initialIsChecked);
    const checkHandler = (e: ChangeEvent<HTMLInputElement>) => {
        setIsChecked(!isChecked);
        
        e.currentTarget.form?.requestSubmit();
    }
    return (
        <div className="m-1">
            <input type="checkbox" id={id} checked={isChecked} onChange={e => checkHandler(e)}/>
            <label htmlFor={id} className="pl-1 select-none ">{text}</label>
        </div>
    );
}