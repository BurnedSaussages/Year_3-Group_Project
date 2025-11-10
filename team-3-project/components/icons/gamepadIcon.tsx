import React from "react";
import svgPaths from "./svgPaths";
import IconProps from "./IconProps";

const GamepadIcon: React.FC<IconProps> = ({ color = "white", className }) => {
  if (!svgPaths?.pGamepadIcon) return null; // safe check

  return (
    <svg
      className={className}
      width="100%"
      height="100%"
      viewBox="0 0 23 18"
      fill={color}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d={svgPaths.pGamepadIcon} fill={color} />
    </svg>
  );
};


export default GamepadIcon;
