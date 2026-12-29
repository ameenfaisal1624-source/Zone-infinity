interface CryogonIconProps {
  className?: string;
}

export function CryogonIcon({ className = 'w-5 h-5' }: CryogonIconProps) {
  return (
    <svg
      viewBox="0 0 12 14"
      className={className}
      style={{ imageRendering: 'pixelated' }}
      aria-hidden="true"
    >
      <polygon points="6,0 11,4 11,9 6,14 1,9 1,4" fill="#083344" />
      <polygon points="6,1 10,4.5 10,8.5 6,12.5 2,8.5 2,4.5" fill="#06b6d4" />
      <polygon points="6,1 2,4.5 2,8.5 6,7" fill="#67e8f9" />
      <polygon points="6,1 10,4.5 6,7" fill="#22d3ee" />
      <polygon points="6,1.8 4,4.4 6,5.8" fill="#f0f9ff" />
      <polygon points="6,12.5 10,8.5 6,7" fill="#0891b2" />
    </svg>
  );
}
