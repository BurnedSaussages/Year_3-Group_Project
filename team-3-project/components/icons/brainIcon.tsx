import svgPaths from "./svgPaths";
import IconProps from "./iconProps";

function BrainIcon({ color = "white", className }: IconProps) {
  return (
    <svg className={className} fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
      <g clipPath="url(#clip0_brain)">
        <path d={svgPaths.pBrain} fill={color} />
      </g>

      <defs>
        <clipPath id="clip0_brain">
          <path d="M0 0H16V16H0V0Z" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
}
export default BrainIcon;
