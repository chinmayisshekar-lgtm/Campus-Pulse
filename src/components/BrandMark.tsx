import { useState } from 'react';
import { EMBLEM_IMAGE_PATH } from '../data/defaults';

interface EmblemProps {
  className?: string;
}

export function CampusPulseEmblem({ className = 'w-full h-full object-contain' }: EmblemProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <svg
        viewBox="0 0 64 64"
        className={className}
        aria-label="CampusPulse emblem"
        fill="none"
      >
        <rect width="64" height="64" rx="14" fill="#EFF4FF" />
        <path
          d="M21 18H43M21 26H43M33 18C38 18 40 22 40 26C40 31 35 34 27 34L39 48"
          stroke="#3525CD"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15 39H23L27 31L33 45L38 35L42 39H50"
          stroke="#006A61"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <img
      src={EMBLEM_IMAGE_PATH}
      alt="CampusPulse official emblem with heartbeat pulse and rupee symbol"
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}


