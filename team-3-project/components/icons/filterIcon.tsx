import IconProps from "@/components/icons/iconProps";
import {JSX} from "react";
import svgPaths from "@/components/icons/svgPaths";

export default function FilterIcon({ color = "white", className }: IconProps): JSX.Element {
    return (
        <svg className={className} fill="none" viewBox="0 0 640 640">
            <path d={svgPaths.pFilter} fill={color} />
        </svg>
    );
}