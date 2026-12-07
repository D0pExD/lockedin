import React from 'react';
import { motion } from 'framer-motion';

interface RingData {
  label: string;
  value: number;
  target: number;
  unit: string;
  color: string;
  trackColor: string;
}

interface AppleRingsProps {
  rings: RingData[];
  size?: number;
}

export const AppleRings: React.FC<AppleRingsProps> = ({ rings, size = 180 }) => {
  const center = size / 2;
  const strokeWidth = 13;
  const gap = 4;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {rings.map((ring, i) => {
            const radius = center - strokeWidth / 2 - i * (strokeWidth + gap);
            const circumference = 2 * Math.PI * radius;
            const pct = Math.min(1, Math.max(0, ring.value / ring.target));
            const offset = circumference * (1 - pct);

            return (
              <g key={ring.label}>
                <circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={ring.trackColor}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                />
                <motion.circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: offset }}
                  transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: i * 0.12 }}
                  style={{
                    filter: `drop-shadow(0 0 8px ${ring.color}55)`,
                  }}
                />
              </g>
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[11px] uppercase tracking-widest text-zinc-400 font-semibold">
            Daily
          </span>
          <span className="text-lg font-bold tracking-tight tabular-nums">
            {Math.round(
              (rings.reduce((a, r) => a + Math.min(1, r.value / r.target), 0) / rings.length) * 100
            )}
            %
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-3">
        {rings.map((ring) => {
          const pct = Math.round((ring.value / ring.target) * 100);
          return (
            <div key={ring.label} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: ring.color, boxShadow: `0 0 8px ${ring.color}` }}
                />
                <div>
                  <p className="text-xs text-zinc-400 font-medium">{ring.label}</p>
                  <p className="text-sm font-semibold tabular-nums">
                    {ring.value} <span className="text-zinc-500 font-normal">/ {ring.target} {ring.unit}</span>
                  </p>
                </div>
              </div>
              <span
                className="text-xs font-semibold tabular-nums px-2 py-0.5 rounded-full"
                style={{ backgroundColor: `${ring.color}20`, color: ring.color }}
              >
                {pct}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
