import svgPaths from "./svgPaths";
import IconProps from "./iconProps";

function SpeachIcon({ color = "white", className }: IconProps) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 32 32"
      preserveAspectRatio="xMidYMid meet"
    >
      <path d={svgPaths.pSpeach} fill={color} />
    </svg>
  );
}

export default SpeachIcon;
