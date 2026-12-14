import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  animate?: boolean;
}

export const ClaimRadarLogo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  showTagline = false,
  animate = true,
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
    xl: 'text-3xl',
  };

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Radar Emblem */}
      <div className={`relative ${iconSizes[size]} shrink-0 flex items-center justify-center`}>
        {/* Outer metallic ring */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#927012] via-[#F3CA40] to-[#E5A91E] p-[1.5px] shadow-[0_0_15px_rgba(243,202,64,0.2)]">
          <div className="w-full h-full rounded-full bg-[#0B101B] flex items-center justify-center">
            {/* Concentric radar circles */}
            <div className="w-3/4 h-3/4 rounded-full border border-amber-500/30 flex items-center justify-center">
              <div className="w-1/2 h-1/2 rounded-full border border-amber-500/50 flex items-center justify-center">
                {/* Center target core */}
                <div className="w-2 h-2 rounded-full bg-gradient-to-br from-amber-300 to-amber-600 shadow-[0_0_8px_#F3CA40]" />
              </div>
            </div>
          </div>
        </div>

        {/* Crosshair reticles */}
        <div className="absolute inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
        <div className="absolute inset-y-0 w-[1px] bg-gradient-to-b from-transparent via-amber-400/60 to-transparent" />

        {/* Sweeping radar beam */}
        {animate && (
          <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none">
            <div
              className="w-full h-full animate-radar origin-center"
              style={{
                background: 'conic-gradient(from 0deg, rgba(243, 202, 64, 0.4) 0deg, rgba(243, 202, 64, 0.05) 45deg, transparent 75deg)',
              }}
            />
          </div>
        )}
      </div>

      {/* Brand Typography */}
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5 leading-none">
          <span className={`font-extrabold tracking-tight text-white ${textSizes[size]}`}>
            CLAIM<span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500">RADAR</span>
          </span>
          <span className="text-[10px] font-mono font-bold tracking-wider px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30 shadow-[0_0_8px_rgba(245,158,11,0.15)]">
            AI
          </span>
        </div>
        {showTagline && (
          <span className="text-xs text-slate-400 tracking-wide mt-1 font-medium">
            Never Let Recoverable Money Expire.
          </span>
        )}
      </div>
    </div>
  );
};
