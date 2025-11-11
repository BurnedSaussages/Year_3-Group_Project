import svgPaths from "./svgPaths";
import IconProps from "./iconProps";

function EyeIcon({ color = "white", className }: IconProps) {
  return (
    <svg className={className} fill="none" preserveAspectRatio="none" viewBox="0 0 20 16">
      <g clipPath="url(#clip0_eye)">
        <path d={svgPaths.pEye} fill={color} />
      </g>
      <defs>
        <clipPath id="clip0_eye">
          <path d="M0 0H20V16H0V0Z" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
}
export default EyeIcon;
