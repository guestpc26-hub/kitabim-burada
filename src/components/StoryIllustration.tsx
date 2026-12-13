import React from 'react';
import { BookIllustration } from '../types/book';
import { Maximize2 } from 'lucide-react';

interface StoryIllustrationProps {
  illustration: BookIllustration;
  fullCanvas?: boolean;
  onZoom?: () => void;
}

function getSkyStops(timeOfDay: BookIllustration['timeOfDay'], palette: [string, string, string]): [string, string] {
  if (timeOfDay === 'night') return ['#0f172a', '#312e81'];
  if (timeOfDay === 'sunset') return ['#fb923c', '#c084fc'];
  if (timeOfDay === 'morning') return ['#38bdf8', '#fde68a'];
  return [palette[0], palette[1]];
}

export const StoryIllustration: React.FC<StoryIllustrationProps> = ({
  illustration,
  fullCanvas = false,
  onZoom
}) => {
  const { scene, palette, accentEmoji, secondaryEmoji, timeOfDay, variant } = illustration;
  const [skyTop, skyBot] = getSkyStops(timeOfDay, palette);
  const shiftX = ((variant * 37) % 120) - 60;
  const shiftY = ((variant * 19) % 24) - 12;
  const isNight = timeOfDay === 'night' || scene === 'space' || scene === 'night-sky';
  const gradId = `sky-${scene}-${variant}-${fullCanvas ? 'fc' : 'in'}`;

  return (
    <div
      onClick={onZoom}
      className={`group relative w-full overflow-hidden rounded-3xl border shadow-xl select-none ${
        fullCanvas ? 'aspect-[16/10] min-h-[300px] sm:min-h-[420px]' : 'aspect-[16/8] mb-6'
      } ${onZoom ? 'cursor-zoom-in' : ''}`}
      style={{ borderColor: `${palette[2]}55` }}
    >
      <svg
        viewBox="0 0 800 450"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="100%" stopColor={skyBot} />
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect x="0" y="0" width="800" height="450" fill={`url(#${gradId})`} />

        {/* Night stars or Day sun & clouds */}
        {isNight ? (
          <g>
            {[
              [80, 55, 3], [160, 110, 2], [240, 45, 3.5], [330, 88, 2.5],
              [440, 50, 3], [540, 105, 2], [620, 62, 4], [720, 95, 2.5],
              [120, 165, 2], [490, 155, 2.5], [685, 160, 2]
            ].map(([cx, cy, r], i) => (
              <circle
                key={i}
                cx={(cx + variant * 17) % 780 + 10}
                cy={(cy + i * 7) % 190 + 20}
                r={r}
                fill="#fef08a"
                opacity={0.7 + (i % 3) * 0.1}
              />
            ))}
            {/* Crescent Moon */}
            <circle cx={660 + shiftX * 0.3} cy={88 + shiftY} r="36" fill="#fde047" />
            <circle cx={674 + shiftX * 0.3} cy={80 + shiftY} r="31" fill={skyTop} />
          </g>
        ) : (
          <g>
            <circle
              cx={120 + Math.abs(shiftX)}
              cy={88 + shiftY}
              r="42"
              fill="#fde047"
              opacity="0.95"
            />
            <circle
              cx={120 + Math.abs(shiftX)}
              cy={88 + shiftY}
              r="58"
              fill="#fde047"
              opacity="0.22"
            />
            {/* Clouds */}
            {[
              [260 + shiftX * 0.4, 86],
              [560 - shiftX * 0.3, 112]
            ].map(([x, y], i) => (
              <g key={i} opacity="0.9">
                <circle cx={x} cy={y} r="26" fill="#ffffff" />
                <circle cx={x + 28} cy={y - 8} r="32" fill="#ffffff" />
                <circle cx={x + 58} cy={y + 2} r="24" fill="#ffffff" />
              </g>
            ))}
          </g>
        )}

        {/* Rainbow overlay for rainbow/meadow/butterfly/garden variants */}
        {(scene === 'rainbow' || (variant % 4 === 0 && !isNight)) && (
          <g fill="none" strokeWidth="11" opacity="0.82">
            {['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#6366f1', '#a855f7'].map(
              (col, i) => (
                <path
                  key={col}
                  d={`M ${110 + i * 11} 360 A ${290 - i * 11} ${245 - i * 11} 0 0 1 ${
                    690 - i * 11
                  } 360`}
                  stroke={col}
                />
              )
            )}
          </g>
        )}

        {/* Distant Hills / Mountains */}
        {scene !== 'space' && scene !== 'ocean' && scene !== 'library' && scene !== 'robot-lab' && (
          <g>
            <path
              d="M0 320 Q 170 215 360 305 T 800 285 L 800 450 L 0 450 Z"
              fill={isNight ? '#1e293b' : '#4ade80'}
              opacity="0.72"
            />
            <path
              d="M0 355 Q 230 285 480 350 T 800 330 L 800 450 L 0 450 Z"
              fill={isNight ? '#0f172a' : '#22c55e'}
            />
          </g>
        )}

        {/* Scene Specific Centerpiece Vector Art */}
        {(scene === 'ocean' || scene === 'boat' || scene === 'lighthouse') && (
          <g>
            <rect x="0" y="295" width="800" height="155" fill="#0284c7" />
            <path
              d="M0 315 Q 60 295 120 315 T 240 315 T 360 315 T 480 315 T 600 315 T 720 315 T 800 315"
              fill="none"
              stroke="#bae6fd"
              strokeWidth="5"
              opacity="0.7"
            />
            {scene === 'ocean' && (
              /* Friendly Yellow-Blue Submarine */
              <g transform={`translate(${275 + shiftX * 0.5}, ${225 + shiftY})`}>
                <rect x="35" y="38" width="160" height="68" rx="34" fill="#facc15" stroke="#0369a1" strokeWidth="5" />
                <rect x="92" y="10" width="44" height="32" rx="8" fill="#fb923c" />
                <rect x="110" y="-8" width="8" height="22" fill="#e2e8f0" />
                <circle cx="80" cy="72" r="14" fill="#e0f2fe" stroke="#0369a1" strokeWidth="4" />
                <circle cx="122" cy="72" r="14" fill="#e0f2fe" stroke="#0369a1" strokeWidth="4" />
                <circle cx="164" cy="72" r="14" fill="#e0f2fe" stroke="#0369a1" strokeWidth="4" />
              </g>
            )}
            {scene === 'boat' && (
              /* Sailboat */
              <g transform={`translate(${305 + shiftX * 0.6}, ${180 + shiftY * 0.4})`}>
                <path d="M10 120 L185 120 L155 158 L40 158 Z" fill="#dc2626" />
                <rect x="92" y="18" width="8" height="104" fill="#78350f" />
                <path d="M98 22 L175 108 L98 108 Z" fill="#ffffff" />
                <path d="M90 36 L28 108 L90 108 Z" fill="#fef08a" />
              </g>
            )}
            {scene === 'lighthouse' && (
              /* Coastal Lighthouse */
              <g>
                <path d="M560 320 L790 285 L800 450 L540 450 Z" fill="#475569" />
                <polygon points="625,135 675,135 692,300 608,300" fill="#ffffff" />
                <polygon points="617,190 683,190 687,232 613,232" fill="#ef4444" />
                <rect x="625" y="105" width="50" height="30" rx="5" fill="#fde047" />
                <polygon points="620,105 680,105 650,76" fill="#ef4444" />
                <polygon points="625,120 280,55 280,175" fill="#fef08a" opacity="0.28" />
              </g>
            )}
          </g>
        )}

        {scene === 'space' && (
          <g>
            {/* Ringed Planet */}
            <circle cx={210 - shiftX * 0.3} cy="175" r="46" fill="#fb923c" />
            <ellipse
              cx={210 - shiftX * 0.3}
              cy="178"
              rx="78"
              ry="16"
              fill="none"
              stroke="#fde68a"
              strokeWidth="8"
              transform={`rotate(-14 ${210 - shiftX * 0.3} 178)`}
            />
            {/* Friendly Rocket */}
            <g transform={`translate(${410 + shiftX * 0.5}, ${155 + shiftY}) rotate(-18)`}>
              <path d="M40 0 C72 42 74 110 64 150 L16 150 C6 110 8 42 40 0 Z" fill="#f8fafc" />
              <path d="M40 0 C56 22 64 48 66 56 L14 56 C16 48 24 22 40 0 Z" fill="#ef4444" />
              <circle cx="40" cy="86" r="16" fill="#38bdf8" stroke="#1e293b" strokeWidth="4" />
              <polygon points="14,120 -8,162 18,150" fill="#ef4444" />
              <polygon points="66,120 88,162 62,150" fill="#ef4444" />
              <polygon points="24,150 56,150 40,196" fill="#facc15" />
            </g>
          </g>
        )}

        {scene === 'train' && (
          <g transform={`translate(${185 + shiftX * 0.6}, 235)`}>
            <line x1="-220" y1="138" x2="640" y2="138" stroke="#475569" strokeWidth="8" />
            <rect x="40" y="38" width="175" height="72" rx="14" fill="#ef4444" />
            <rect x="145" y="-5" width="75" height="58" rx="8" fill="#dc2626" />
            <rect x="160" y="10" width="42" height="28" rx="5" fill="#bae6fd" />
            <rect x="58" y="8" width="24" height="32" rx="4" fill="#1e293b" />
            <circle cx="68" cy="-16" r="14" fill="#ffffff" opacity="0.8" />
            <circle cx="96" cy="-34" r="19" fill="#ffffff" opacity="0.65" />
            <circle cx="76" cy="116" r="22" fill="#1e293b" stroke="#facc15" strokeWidth="5" />
            <circle cx="132" cy="116" r="22" fill="#1e293b" stroke="#facc15" strokeWidth="5" />
            <circle cx="192" cy="116" r="24" fill="#1e293b" stroke="#facc15" strokeWidth="5" />
            {/* Second carriage */}
            <rect x="242" y="28" width="145" height="82" rx="12" fill="#3b82f6" />
            <rect x="262" y="44" width="38" height="28" rx="5" fill="#fef08a" />
            <rect x="322" y="44" width="38" height="28" rx="5" fill="#fef08a" />
            <circle cx="274" cy="116" r="20" fill="#1e293b" stroke="#e2e8f0" strokeWidth="4" />
            <circle cx="352" cy="116" r="20" fill="#1e293b" stroke="#e2e8f0" strokeWidth="4" />
          </g>
        )}

        {(scene === 'farm' || scene === 'castle' || scene === 'treehouse') && (
          <g transform={`translate(${285 + shiftX * 0.35}, 168)`}>
            {scene === 'farm' && (
              <>
                <rect x="40" y="75" width="160" height="125" rx="8" fill="#dc2626" />
                <polygon points="25,80 120,12 215,80" fill="#7f1d1d" />
                <rect x="92" y="130" width="56" height="70" fill="#fef3c7" />
                <line x1="92" y1="130" x2="148" y2="200" stroke="#92400e" strokeWidth="4" />
                <line x1="148" y1="130" x2="92" y2="200" stroke="#92400e" strokeWidth="4" />
              </>
            )}
            {scene === 'castle' && (
              <>
                <rect x="30" y="90" width="180" height="120" fill="#e2e8f0" />
                <rect x="10" y="50" width="48" height="160" fill="#cbd5e1" />
                <rect x="182" y="50" width="48" height="160" fill="#cbd5e1" />
                <polygon points="10,50 34,8 58,50" fill="#6366f1" />
                <polygon points="182,50 206,8 230,50" fill="#6366f1" />
                <path d="M95 210 L95 148 A25 25 0 0 1 145 148 L145 210 Z" fill="#78350f" />
              </>
            )}
            {scene === 'treehouse' && (
              <>
                <rect x="100" y="125" width="46" height="115" fill="#78350f" />
                <circle cx="123" cy="82" r="88" fill="#15803d" />
                <rect x="65" y="45" width="116" height="82" rx="10" fill="#b45309" />
                <polygon points="55,50 123,-2 191,50" fill="#ef4444" />
                <rect x="105" y="72" width="36" height="32" rx="6" fill="#fef08a" />
              </>
            )}
          </g>
        )}

        {(scene === 'library' || scene === 'robot-lab') && (
          <g>
            <rect x="0" y="340" width="800" height="110" fill={scene === 'library' ? '#451a03' : '#1e293b'} />
            <rect x="120" y="75" width="560" height="275" rx="16" fill={scene === 'library' ? '#78350f' : '#334155'} />
            {[115, 195, 275].map((y, row) => (
              <rect key={row} x="140" y={y + 42} width="520" height="10" fill="#451a03" />
            ))}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <rect
                key={i}
                x={165 + i * 62 + ((i * variant) % 10)}
                y={104 + (i % 2) * 80}
                width="26"
                height="52"
                rx="4"
                fill={['#ef4444', '#f59e0b', '#38bdf8', '#10b981', '#a855f7'][i % 5]}
              />
            ))}
            {scene === 'robot-lab' && (
              <g transform={`translate(${345 + shiftX * 0.4}, 178)`}>
                <rect x="18" y="42" width="84" height="86" rx="16" fill="#38bdf8" />
                <rect x="28" y="4" width="64" height="44" rx="12" fill="#e2e8f0" />
                <circle cx="45" cy="24" r="7" fill="#0f172a" />
                <circle cx="75" cy="24" r="7" fill="#0f172a" />
                <rect x="44" y="64" width="32" height="26" rx="6" fill="#fef08a" />
              </g>
            )}
          </g>
        )}

        {(scene === 'forest' || scene === 'meadow' || scene === 'garden' || scene === 'butterfly' || scene === 'mountain' || scene === 'campfire') && (
          <g>
            {/* Trees */}
            {[
              [110 + shiftX * 0.25, 290, 1],
              [675 - shiftX * 0.25, 285, 1.05]
            ].map(([tx, ty, sc], i) => (
              <g key={i} transform={`translate(${tx}, ${ty}) scale(${sc})`}>
                <rect x="-12" y="10" width="24" height="65" fill="#78350f" />
                <circle cx="0" cy="-15" r="46" fill="#16a34a" />
                <circle cx="-26" cy="4" r="32" fill="#15803d" />
                <circle cx="28" cy="4" r="32" fill="#22c55e" />
              </g>
            ))}

            {/* Campfire highlight */}
            {scene === 'campfire' && (
              <g transform={`translate(${370 + shiftX * 0.2}, 295)`}>
                <polygon points="-80,75 80,75 0,-35" fill="#f97316" />
                <polygon points="-25,75 25,75 0,15" fill="#fef08a" />
              </g>
            )}

            {/* Flowers across meadow/garden */}
            {[180, 265, 345, 445, 535, 610].map((fx, i) => (
              <g key={fx} transform={`translate(${fx + (variant % 3) * 12}, ${368 + (i % 2) * 18})`}>
                <line x1="0" y1="0" x2="0" y2="30" stroke="#15803d" strokeWidth="4" />
                <circle cx="0" cy="0" r="10" fill={['#f43f5e', '#facc15', '#a855f7', '#38bdf8'][i % 4]} />
                <circle cx="0" cy="0" r="4" fill="#fef9c3" />
              </g>
            ))}
          </g>
        )}

        {/* Prominent Story Character Badges inside the scene */}
        <g>
          <circle
            cx={340 + shiftX * 0.35}
            cy={290 + shiftY * 0.4}
            r={fullCanvas ? 56 : 44}
            fill="rgba(255,255,255,0.22)"
          />
          <text
            x={340 + shiftX * 0.35}
            y={308 + shiftY * 0.4}
            textAnchor="middle"
            fontSize={fullCanvas ? '78' : '60'}
          >
            {accentEmoji}
          </text>

          {secondaryEmoji && (
            <text
              x={495 - shiftX * 0.3}
              y={262 - shiftY * 0.4}
              textAnchor="middle"
              fontSize={fullCanvas ? '56' : '44'}
            >
              {secondaryEmoji}
            </text>
          )}
        </g>
      </svg>

      {onZoom && !fullCanvas && (
        <button
          type="button"
          onClick={onZoom}
          className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-xl bg-slate-950/70 backdrop-blur-md px-2.5 py-1.5 text-[11px] font-semibold text-white opacity-80 group-hover:opacity-100 transition"
          title="Görseli Büyüt"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          Görseli Büyüt
        </button>
      )}
    </div>
  );
};
