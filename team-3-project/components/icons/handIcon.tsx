import svgPaths from "./svgPaths";
import IconProps from "./iconProps";

function HandIcon({ color = "white", className }: IconProps) {
  return (
    <svg className={className} fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
      <g clipPath="url(#clip0_hand)">
        <path d={svgPaths.pHandIcon} fill={color} />
      </g>
      <defs>
        <clipPath id="clip0_hand">
          <path d="M0 0H16V16H0V0Z" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
}
export default HandIcon;