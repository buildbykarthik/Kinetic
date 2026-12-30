import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function MeditationPoseIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      {...props}
    >
      <circle cx="12" cy="5.2" r="2.1" fill="currentColor" />
      <path
        fill="currentColor"
        d="M12 8.4c-1.85 0-3.15 1.15-4.35 2.75-.75 1-1.65 1.7-2.85 2.05-.65.19-1 .86-.78 1.48.2.58.85.9 1.45.73 1.45-.42 2.65-1.2 3.63-2.31v2.65c0 .3.2.55.5.62.78.18 1.58.28 2.4.28s1.62-.1 2.4-.28c.3-.07.5-.32.5-.62v-2.65c.98 1.11 2.18 1.89 3.63 2.31.6.17 1.25-.15 1.45-.73.22-.62-.13-1.29-.78-1.48-1.2-.35-2.1-1.05-2.85-2.05C15.15 9.55 13.85 8.4 12 8.4Z"
      />
      <path
        fill="currentColor"
        d="M6.2 16.5c-.85 0-1.45.72-1.25 1.52.23.94 1.18 1.48 2.45 1.48h9.2c1.27 0 2.22-.54 2.45-1.48.2-.8-.4-1.52-1.25-1.52-1.15 0-2.55.45-3.85.95-.65.25-1.3.4-1.95.4s-1.3-.15-1.95-.4c-1.3-.5-2.7-.95-3.85-.95Z"
      />
    </svg>
  );
}

export function LotusFlowerIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.95}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M12 4.2c2.1 2.5 3.1 5.2 3.1 7.9 0 2.6-1.3 4.7-3.1 5.9-1.8-1.2-3.1-3.3-3.1-5.9 0-2.7 1-5.4 3.1-7.9Z" />
      <path d="M9 10.2C6.4 9.1 4.2 10 3.2 12.6c1 2.9 3.6 5.1 7.2 5.4" />
      <path d="M15 10.2c2.6-1.1 4.8-.2 5.8 2.4-1 2.9-3.6 5.1-7.2 5.4" />
      <path d="M5.5 20.2c2.2.7 4.3 1 6.5 1s4.3-.3 6.5-1" />
    </svg>
  );
}

export function YogaTreePoseIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <circle cx="12" cy="7.1" r="1.9" fill="currentColor" stroke="none" />
      <path d="M9.6 10.6C7.8 8.6 8.6 4.8 12 2.8c3.4 2 4.2 5.8 2.4 7.8" />
      <path d="M9.6 10.6Q12 11.3 14.4 10.6" />
      <path d="M12 11v10" />
      <path d="M12 14.6c2.5 0 4.2.9 4.2 2.1 0 1.1-1.4 1.8-3.9 1.8" />
      <path d="M9.5 21h5" />
    </svg>
  );
}

export function StretchPoseIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <circle cx="13.5" cy="5.2" r="1.9" fill="currentColor" stroke="none" />
      <path d="M16.5 3.4C14.7 4.8 13.3 7 12.3 9.4l-2 4.8" />
      <path d="M12.3 9.6c-1.8-.3-3.6-1-5-2.1" />
      <path d="M10.3 14.2 6.2 20.4" />
      <path d="M10.3 14.2c2.2.4 3.8 1.2 4.7 2.4l2.3 3.8" />
    </svg>
  );
}

export function NamasteHandsIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M12 4.2v12.8" />
      <path d="M12 4.2c-2.2 3-3.8 6.4-4 10.5-.1 1.4.9 2.3 2.3 2.3H12" />
      <path d="M12 4.2c2.2 3 3.8 6.4 4 10.5.1 1.4-.9 2.3-2.3 2.3H12" />
      <path d="M6.2 20.2l2.3-4" />
      <path d="M17.8 20.2l-2.3-4" />
    </svg>
  );
}

export function RunnerIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.15}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <circle cx="15.2" cy="4.9" r="1.9" fill="currentColor" stroke="none" />
      <path d="M7.2 11.2c1.4-1.5 2.8-2.3 4.3-2.3 1.4 0 2.2.9 3.4 1.3 1 .3 2.1 0 3.1-.7" />
      <path d="M12.6 9.3l-1.9 4.8" />
      <path d="M10.7 14.1l-4.2 2.3-1.5 3.8" />
      <path d="M10.7 14.1l3.6 1.8c.5.3.7.9.5 1.5l-1.2 3.1" />
    </svg>
  );
}

export function WalkerIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.15}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <circle cx="12.6" cy="4.7" r="1.9" fill="currentColor" stroke="none" />
      <path d="M12.1 7.6l-.6 5.8" />
      <path d="M11.9 9.2l-3.4 2.8" />
      <path d="M11.9 9.2l3.4 2.2" />
      <path d="M11.5 13.4l-2.8 7.1" />
      <path d="M11.5 13.4l3.5 3.4-.6 3.7" />
    </svg>
  );
}

export function SwimmerIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.05}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <circle cx="16.4" cy="7.2" r="1.8" fill="currentColor" stroke="none" />
      <path d="M5.2 12.1c2.1-1.6 4.1-2.5 5.8-2.5 1.5 0 2.5 1.1 3.7 1.4 1.2.3 2.5-.2 3.6-1.1" />
      <path d="M3 16.5c1.5-.9 3-.9 4.5 0s3 .9 4.5 0 3-.9 4.5 0 3 .9 4.5 0" />
      <path d="M4.5 19.9c1.3-.8 2.7-.8 4 0s2.7.8 4 0 2.7-.8 4 0 2.7.8 3.5.3" />
    </svg>
  );
}

export function FaceWashIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <circle cx="10.2" cy="11.4" r="6" />
      <circle cx="8.3" cy="10.7" r="0.7" fill="currentColor" stroke="none" />
      <circle cx="12.1" cy="10.7" r="0.7" fill="currentColor" stroke="none" />
      <path d="M8.5 13.2c.5.6 1.1.9 1.7.9s1.2-.3 1.7-.9" />
      <path d="M18.8 4.2s2 2.2 2 3.5a2 2 0 1 1-4 0c0-1.3 2-3.5 2-3.5Z" />
      <circle cx="18.6" cy="13.8" r="1.35" />
      <path d="M4.2 19.8c2-1 4-1 6 0s4 1 6 0" />
    </svg>
  );
}

export function ToothbrushIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M3.5 16h16.8" strokeWidth={2.3} />
      <path d="M14.2 15.8v-4.3M16.6 15.8v-4.3M19 15.8v-4.3" />
      <path d="M13.5 9.2c1.2-1.4 3.1-1.4 4.3-.3.7.6 1.5.5 2.2-.1" />
      <path d="M7.2 6.2v3M5.7 7.7h3" />
    </svg>
  );
}

export function ShowerHeadIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M4 20V8a4 4 0 0 1 4-4h2l3.8 3.8-4.4 4.4-1.4-1.4" />
      <path d="M12.5 13.2l1.4 1.4M15.4 10.3l1.4 1.4M15 16.5l1.4 1.4M17.9 13.6l1.4 1.4" />
    </svg>
  );
}
