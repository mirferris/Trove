interface TroveLogoProps {
  size?: number;
  className?: string;
}

export default function TroveLogo({ size = 32, className }: TroveLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Stylized "tv" letterform — organic, flowing cursive */}
      <path
        d="M12 28c8-2 18-4 30-4s22 2 30 4M42 24c0 0-2 32-4 44s-8 16-14 16c-8 0-10-6-8-14s8-22 16-32c8-10 18-16 26-16s14 6 14 14c0 10-6 24-10 34s-6 14-2 14c6 0 14-10 20-24"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
