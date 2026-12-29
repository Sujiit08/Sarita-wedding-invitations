import React from 'react';
import type { GalleryPhoto } from '../config/invitationConfig';

/** Ornate 16-petal golden carved lotus lock medallion for the temple doors */
export function GoldenLotusLock({ className = '' }: { className?: string }) {
  const outerPetals = Array.from({ length: 12 }, (_, i) => i * 30);
  const innerPetals = Array.from({ length: 8 }, (_, i) => i * 45 + 22.5);

  return (
    <svg
      viewBox="0 0 240 240"
      className={className}
      aria-hidden="true"
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <defs>
        <radialGradient id="lotusGoldCore" cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor="#fff6d1" />
          <stop offset="40%" stopColor="#e8bc62" />
          <stop offset="78%" stopColor="#b07326" />
          <stop offset="100%" stopColor="#5e320b" />
        </radialGradient>
        <linearGradient id="petalLight" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fff4c4" />
          <stop offset="48%" stopColor="#e6b354" />
          <stop offset="100%" stopColor="#7a4212" />
        </linearGradient>
        <linearGradient id="petalDeep" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f5d380" />
          <stop offset="60%" stopColor="#b87826" />
          <stop offset="100%" stopColor="#5b2d0a" />
        </linearGradient>
      </defs>

      {/* Backing carved brass disc */}
      <circle cx="120" cy="120" r="108" fill="#3a1b08" fillOpacity="0.88" stroke="#c8923f" strokeWidth="4" />
      <circle cx="120" cy="120" r="99" fill="none" stroke="#f0c772" strokeWidth="1.5" strokeDasharray="4 4" />
      <circle cx="120" cy="120" r="90" fill="url(#lotusGoldCore)" fillOpacity="0.32" stroke="#8f581c" strokeWidth="2" />

      {/* Outer scalloped brass beads */}
      {Array.from({ length: 24 }, (_, i) => {
        const angle = (i * 15 * Math.PI) / 180;
        const cx = 120 + Math.cos(angle) * 103;
        const cy = 120 + Math.sin(angle) * 103;
        return <circle key={i} cx={cx} cy={cy} r="2.6" fill="#f7d688" stroke="#5b2d0a" strokeWidth="0.6" />;
      })}

      {/* Outer 12 lotus petals */}
      <g>
        {outerPetals.map((deg) => (
          <g key={deg} transform={`rotate(${deg} 120 120)`}>
            <path
              d="M120 28 C134 50 138 78 120 100 C102 78 106 50 120 28Z"
              fill="url(#petalDeep)"
              stroke="#4d2407"
              strokeWidth="1.4"
            />
            <path d="M120 38 C126 56 127 74 120 92" fill="none" stroke="#fff3c6" strokeWidth="1" opacity="0.65" />
          </g>
        ))}
      </g>

      {/* Inner 8 lotus petals */}
      <g>
        {innerPetals.map((deg) => (
          <g key={deg} transform={`rotate(${deg} 120 120)`}>
            <path
              d="M120 50 C134 68 134 90 120 108 C106 90 106 68 120 50Z"
              fill="url(#petalLight)"
              stroke="#5b2d0a"
              strokeWidth="1.4"
            />
            <path d="M120 58 C125 72 125 86 120 100" fill="none" stroke="#fffbe0" strokeWidth="1.1" opacity="0.7" />
          </g>
        ))}
      </g>

      {/* Center mandala boss */}
      <circle cx="120" cy="120" r="30" fill="url(#lotusGoldCore)" stroke="#5b2d0a" strokeWidth="2.5" />
      <circle cx="120" cy="120" r="21" fill="none" stroke="#fff4c4" strokeWidth="1.2" opacity="0.8" />
      <circle cx="120" cy="120" r="10" fill="#fff3c2" stroke="#7a4212" strokeWidth="1.8" />
      <circle cx="120" cy="120" r="4" fill="#9a4f16" />
    </svg>
  );
}

/** Graceful carved temple floral arch framing the top of the Ram Mandir cover */
export function TempleBellArch() {
  return (
    <svg viewBox="0 0 430 140" className="w-full h-auto block" aria-hidden="true">
      <defs>
        <linearGradient id="archSandstone" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#8d4c26" />
          <stop offset="55%" stopColor="#b97848" />
          <stop offset="100%" stopColor="#d9a473" stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id="garlandGold" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#d98a2b" />
          <stop offset="50%" stopColor="#f2be59" />
          <stop offset="100%" stopColor="#c96f28" />
        </linearGradient>
      </defs>

      {/* Subtle carved wood/sandstone arch beam */}
      <path
        d="M0 0 L430 0 L430 56 C380 40 318 22 215 18 C112 22 50 40 0 56 Z"
        fill="url(#archSandstone)"
        opacity="0.92"
      />
      <path
        d="M0 54 C52 38 114 20 215 16 C316 20 378 38 430 54"
        fill="none"
        stroke="#f3d49b"
        strokeWidth="2"
        opacity="0.85"
      />
      <path
        d="M0 44 C56 29 116 14 215 11 C314 14 374 29 430 44"
        fill="none"
        stroke="#5f250f"
        strokeWidth="1.2"
        opacity="0.45"
      />

      {/* Draped marigold festoons (toran) */}
      <path
        d="M0 48 Q55 76 112 36 Q164 62 215 24 Q266 62 318 36 Q375 76 430 48"
        fill="none"
        stroke="url(#garlandGold)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray="1 9"
      />
      <path
        d="M0 48 Q55 76 112 36 Q164 62 215 24 Q266 62 318 36 Q375 76 430 48"
        fill="none"
        stroke="#fff3d2"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="1 18"
        opacity="0.7"
      />

      {/* Small crimson mango leaves along top border */}
      {[36, 78, 126, 174, 215, 256, 304, 352, 394].map((x, idx) => {
        const y = idx === 4 ? 22 : Math.abs(idx - 4) === 1 ? 28 : Math.abs(idx - 4) === 2 ? 36 : 46;
        return (
          <path
            key={x}
            d={`M${x} ${y} C${x - 6} ${y + 9} ${x - 4} ${y + 18} ${x} ${y + 22} C${x + 4} ${y + 18} ${x + 6} ${y + 9} ${x} ${y} Z`}
            fill={idx % 2 === 0 ? '#6e8148' : '#859657'}
            stroke="#4c5c2f"
            strokeWidth="0.6"
            opacity="0.9"
          />
        );
      })}
      {/* Center lotus pendant */}
      <g transform="translate(215, 24)">
        <circle r="7" fill="#d97b38" stroke="#6b2e10" strokeWidth="1" />
        <circle r="3.5" fill="#ffe6a0" />
      </g>
    </svg>
  );
}

/** Corner floral marigold & olive sprig spray that gently sways */
export function CornerFloralSpray() {
  return (
    <svg viewBox="0 0 80 110" className="w-full h-auto block" aria-hidden="true">
      <g className="painted-sprig">
        <path d="M40 6 C38 34 32 62 24 94" fill="none" stroke="#5d6e3a" strokeWidth="2" />
        <path d="M36 22 C18 22 10 34 8 44 C20 42 30 34 36 22Z" fill="#7c8f52" stroke="#4d5c2f" strokeWidth="0.8" />
        <path d="M34 40 C52 38 62 48 64 58 C50 56 40 48 34 40Z" fill="#8fa163" stroke="#4d5c2f" strokeWidth="0.8" />
        <path d="M29 58 C12 58 6 68 6 78 C18 76 26 68 29 58Z" fill="#6d8044" stroke="#4d5c2f" strokeWidth="0.8" />
        <path d="M27 72 C42 74 48 84 48 94 C36 90 29 82 27 72Z" fill="#819457" stroke="#4d5c2f" strokeWidth="0.8" />
      </g>
      <g className="painted-flower">
        <circle cx="44" cy="30" r="14" fill="#d97a28" stroke="#7c3510" strokeWidth="1" />
        <circle cx="44" cy="30" r="9.5" fill="#f0a83e" stroke="#9e4814" strokeWidth="0.8" />
        <circle cx="44" cy="30" r="4.5" fill="#ffe69e" />
        <circle cx="24" cy="48" r="10" fill="#c25236" stroke="#6c2314" strokeWidth="0.8" />
        <circle cx="24" cy="48" r="5.5" fill="#e58062" />
        <circle cx="24" cy="48" r="2.4" fill="#ffdf9a" />
      </g>
    </svg>
  );
}

/** Antique brass temple bell hanging from cord */
export function BrassTempleBell({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 80" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="brassBellGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8a521b" />
          <stop offset="32%" stopColor="#e8bf68" />
          <stop offset="56%" stopColor="#fff0b8" />
          <stop offset="82%" stopColor="#b9792a" />
          <stop offset="100%" stopColor="#6c3a11" />
        </linearGradient>
      </defs>
      {/* Top hanging ring */}
      <circle cx="30" cy="8" r="5" fill="none" stroke="#9a6423" strokeWidth="2.8" />
      {/* Neck finial */}
      <path d="M24 13 L36 13 L34 22 L26 22 Z" fill="url(#brassBellGrad)" stroke="#5c310e" strokeWidth="1" />
      {/* Bell dome */}
      <path
        d="M25 22 C16 26 14 40 12 52 C10 58 6 62 5 64 L55 64 C54 62 50 58 48 52 C46 40 44 26 35 22 Z"
        fill="url(#brassBellGrad)"
        stroke="#5c310e"
        strokeWidth="1.3"
      />
      {/* Embossed horizontal bands */}
      <path d="M16 37 Q30 41 44 37" fill="none" stroke="#784214" strokeWidth="1.4" opacity="0.65" />
      <path d="M11 55 Q30 60 49 55" fill="none" stroke="#fff2c2" strokeWidth="1.4" opacity="0.7" />
      {/* Clapper */}
      <ellipse cx="30" cy="68" rx="4.5" ry="5.5" fill="#7c4716" stroke="#472308" strokeWidth="1" />
    </svg>
  );
}

/** Sacred Lord Ganesha terracotta line-art invocation emblem */
export function GaneshaInvocation({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 120" className={className} aria-label="Lord Ganesha">
      <g fill="none" stroke="#a9591f" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        {/* Crown / Mukut */}
        <path d="M36 28 C38 14 44 8 48 6 C52 8 58 14 60 28" />
        <path d="M31 31 C40 24 56 24 65 31" />
        <circle cx="48" cy="18" r="2.2" fill="#a9591f" />
        {/* Ears */}
        <path d="M31 36 C16 32 10 46 14 60 C18 70 28 68 33 60" />
        <path d="M65 36 C80 32 86 46 82 60 C78 70 68 68 63 60" />
        {/* Forehead tilak */}
        <path d="M44 37 Q48 40 52 37" strokeWidth="2" />
        <circle cx="48" cy="43" r="1.8" fill="#a9591f" />
        {/* Head & gracefully curled trunk */}
        <path d="M33 34 C31 48 34 62 42 66 C48 69 48 80 42 84 C36 88 31 82 35 77" />
        <path d="M63 34 C65 48 62 62 54 66" />
        {/* Eyes */}
        <path d="M39 46 Q41.5 44 44 46" strokeWidth="2" />
        <path d="M52 46 Q54.5 44 57 46" strokeWidth="2" />
        {/* Seated lotus base & body suggestion */}
        <path d="M26 78 C20 92 28 104 48 104 C68 104 76 92 70 78" strokeWidth="2.2" />
        <path d="M32 109 Q48 115 64 109" strokeWidth="2" />
        {/* Sacred dots */}
        <circle cx="48" cy="116" r="1.6" fill="#a9591f" />
      </g>
    </svg>
  );
}

/** Delicate horizontal gold & terracotta lotus filigree divider */
export function GoldDivider({ width = 180 }: { width?: number }) {
  return (
    <svg
      viewBox="0 0 220 18"
      style={{ width, height: 'auto', display: 'block' }}
      aria-hidden="true"
    >
      <path d="M8 9 L86 9" stroke="#d49b57" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M134 9 L212 9" stroke="#d49b57" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="6" cy="9" r="2" fill="#c9883e" />
      <circle cx="214" cy="9" r="2" fill="#c9883e" />
      <path
        d="M110 2 C113 6 116 7 122 9 C116 11 113 12 110 16 C107 12 104 11 98 9 C104 7 107 6 110 2 Z"
        fill="#a9591f"
        opacity="0.85"
      />
      <circle cx="91" cy="9" r="2.2" fill="#d9ad6b" />
      <circle cx="129" cy="9" r="2.2" fill="#d9ad6b" />
    </svg>
  );
}

/** Ornate twin-lotus crest placed beneath the ceremony schedule grid */
export function LotusEventEmblem({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 78" className={className} aria-hidden="true">
      <g fill="none" stroke="#b97b3a" strokeWidth="1.3">
        <path d="M14 48 C42 46 62 32 76 44 C56 54 34 52 14 48 Z" fill="#f2d6ab" fillOpacity="0.4" />
        <path d="M186 48 C158 46 138 32 124 44 C144 54 166 52 186 48 Z" fill="#f2d6ab" fillOpacity="0.4" />
        {/* Center lotus petals */}
        <path
          d="M100 12 C112 26 114 44 100 58 C86 44 88 26 100 12 Z"
          fill="#d98a5f"
          fillOpacity="0.72"
          stroke="#8a4220"
        />
        <path
          d="M100 58 C82 48 74 32 82 20 C90 28 96 42 100 58 Z"
          fill="#e8b28e"
          fillOpacity="0.65"
          stroke="#8a4220"
        />
        <path
          d="M100 58 C118 48 126 32 118 20 C110 28 104 42 100 58 Z"
          fill="#e8b28e"
          fillOpacity="0.65"
          stroke="#8a4220"
        />
        <path d="M62 56 Q100 66 138 56" stroke="#a9591f" strokeWidth="1.6" />
        <circle cx="100" cy="67" r="2.6" fill="#a9591f" />
      </g>
    </svg>
  );
}

/** Arched cream & gold filigree ceremony card frame (450 x 696 ratio) */
export function EventCardArchFrame() {
  return (
    <svg
      viewBox="0 0 225 348"
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cardParchment" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fffaf1" />
          <stop offset="70%" stopColor="#fdf1de" />
          <stop offset="100%" stopColor="#f5dfb9" />
        </linearGradient>
      </defs>
      {/* Outer scalloped arch card shape */}
      <path
        d="M12 104 C12 52 54 14 112.5 10 C171 14 213 52 213 104 L213 324 C213 332 207 338 199 338 L26 338 C18 338 12 332 12 324 Z"
        fill="url(#cardParchment)"
        stroke="#c99352"
        strokeWidth="2"
      />
      {/* Inner delicate gold hairline */}
      <path
        d="M20 106 C20 59 59 23 112.5 19 C166 23 205 59 205 106 L205 320 C205 326 201 330 195 330 L30 330 C24 330 20 326 20 320 Z"
        fill="none"
        stroke="#a9591f"
        strokeWidth="0.9"
        opacity="0.55"
      />
      {/* Top tiny lotus crest */}
      <g transform="translate(112.5, 34)" fill="#b96d38" opacity="0.8">
        <path d="M0 -9 C4 -3 4 2 0 6 C-4 2 -4 -3 0 -9 Z" />
        <path d="M0 6 C-7 3 -10 -2 -7 -6 C-4 -3 -2 1 0 6 Z" opacity="0.7" />
        <path d="M0 6 C7 3 10 -2 7 -6 C4 -3 2 1 0 6 Z" opacity="0.7" />
      </g>
      {/* Bottom decorative floral lotus motif */}
      <g transform="translate(112.5, 294)">
        <path d="M-54 0 L-18 0 M18 0 L54 0" stroke="#c99352" strokeWidth="1" opacity="0.7" />
        <path
          d="M0 -18 C8 -8 8 4 0 12 C-8 4 -8 -8 0 -18 Z"
          fill="#d9875c"
          fillOpacity="0.65"
          stroke="#974821"
          strokeWidth="0.9"
        />
        <path
          d="M0 12 C-12 6 -16 -5 -10 -12 C-5 -6 -2 2 0 12 Z"
          fill="#e7b48a"
          fillOpacity="0.65"
          stroke="#974821"
          strokeWidth="0.8"
        />
        <path
          d="M0 12 C12 6 16 -5 10 -12 C5 -6 2 2 0 12 Z"
          fill="#e7b48a"
          fillOpacity="0.65"
          stroke="#974821"
          strokeWidth="0.8"
        />
        <circle cx="0" cy="18" r="2.2" fill="#a9591f" />
      </g>
    </svg>
  );
}

/** Ornamental story frame with lotus crest and bottom sunburst */
export function StoryArchFrame() {
  return (
    <svg
      viewBox="0 0 340 418"
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="storyCream" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fffaf1" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#faedd8" stopOpacity="0.96" />
        </linearGradient>
      </defs>
      <path
        d="M16 90 C16 42 78 16 170 14 C262 16 324 42 324 90 L324 374 C324 392 310 404 292 404 L48 404 C30 404 16 392 16 374 Z"
        fill="url(#storyCream)"
        stroke="#c8924d"
        strokeWidth="2"
      />
      <path
        d="M25 94 C25 50 82 26 170 24 C258 26 315 50 315 94 L315 370 C315 384 303 394 289 394 L51 394 C37 394 25 384 25 370 Z"
        fill="none"
        stroke="#a9591f"
        strokeWidth="0.9"
        opacity="0.5"
      />
      {/* Top lotus crest */}
      <g transform="translate(170, 52)">
        <path d="M-76 18 L-24 18 M24 18 L76 18" stroke="#c8924d" strokeWidth="1.2" opacity="0.8" />
        <path d="M0 -18 C9 -6 9 6 0 14 C-9 6 -9 -6 0 -18 Z" fill="#d9875c" stroke="#8f4220" strokeWidth="1" />
        <path d="M0 14 C-14 7 -18 -6 -11 -13 C-6 -7 -2 3 0 14 Z" fill="#ecc098" stroke="#8f4220" strokeWidth="0.9" />
        <path d="M0 14 C14 7 18 -6 11 -13 C6 -7 2 3 0 14 Z" fill="#ecc098" stroke="#8f4220" strokeWidth="0.9" />
      </g>
      {/* Bottom sunburst divider */}
      <g transform="translate(170, 344)">
        <line x1="-112" y1="0" x2="112" y2="0" stroke="#c8924d" strokeWidth="1.1" opacity="0.7" />
        {[-36, -24, -12, 0, 12, 24, 36].map((deg) => (
          <line
            key={deg}
            x1="0"
            y1="20"
            x2={Math.sin((deg * Math.PI) / 180) * 26}
            y2={20 - Math.cos((deg * Math.PI) / 180) * 20}
            stroke="#d49b57"
            strokeWidth="1.2"
            opacity="0.7"
          />
        ))}
        <circle cx="0" cy="22" r="8" fill="#f0c888" stroke="#a9591f" strokeWidth="1" />
      </g>
    </svg>
  );
}

/** Scalloped temple ornament strip used above and below RSVP form */
export function RsvpBorderOrnament({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 380 48"
      className="w-full h-auto block"
      style={{ transform: flip ? 'scaleY(-1)' : undefined }}
      aria-hidden="true"
    >
      <path d="M12 24 L152 24 M228 24 L368 24" stroke="#c99352" strokeWidth="1.3" />
      <path
        d="M24 30 Q58 8 92 30 Q126 8 160 30 M220 30 Q254 8 288 30 Q322 8 356 30"
        fill="none"
        stroke="#a9591f"
        strokeWidth="1"
        opacity="0.5"
      />
      <g transform="translate(190, 24)">
        <path d="M0 -14 C7 -5 7 5 0 12 C-7 5 -7 -5 0 -14 Z" fill="#d9875c" stroke="#8f4220" strokeWidth="1" />
        <path d="M-20 0 C-14 -7 -6 -7 0 0 C-6 7 -14 7 -20 0 Z" fill="#e8b88a" stroke="#8f4220" strokeWidth="0.9" />
        <path d="M20 0 C14 -7 6 -7 0 0 C6 7 14 7 20 0 Z" fill="#e8b88a" stroke="#8f4220" strokeWidth="0.9" />
        <circle r="3" fill="#fff0d2" />
      </g>
    </svg>
  );
}

/** Ornate carved scalloped gold arch overlay framing the couple portrait */
export function PortraitArchFrame() {
  return (
    <svg
      viewBox="0 0 864 592"
      preserveAspectRatio="none"
      className="w-full h-full block"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="frameGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d9ad6b" />
          <stop offset="50%" stopColor="#b07336" />
          <stop offset="100%" stopColor="#e6c99b" />
        </linearGradient>
      </defs>
      {/* Cream outer border cutout framing the portrait inside an arched temple window */}
      <path
        fillRule="evenodd"
        fill="#fff0e1"
        d="M0 0 H864 V592 H0 Z M44 556 L44 210 C44 102 206 38 432 34 C658 38 820 102 820 210 L820 556 Z"
      />
      <path
        d="M44 556 L44 210 C44 102 206 38 432 34 C658 38 820 102 820 210 L820 556 Z"
        fill="none"
        stroke="url(#frameGold)"
        strokeWidth="12"
      />
      <path
        d="M58 544 L58 216 C58 118 212 56 432 52 C652 56 806 118 806 216 L806 544 Z"
        fill="none"
        stroke="#7a4526"
        strokeWidth="2.5"
        opacity="0.7"
      />
      {/* Top ornamental crest */}
      <g transform="translate(432, 34)">
        <circle r="18" fill="#fff0e1" stroke="#b07336" strokeWidth="3" />
        <path d="M0 -12 C6 -4 6 4 0 10 C-6 4 -6 -4 0 -12 Z" fill="#a9591f" />
      </g>
    </svg>
  );
}

/** 5 Bespoke Heirloom Watercolor-Style Wedding Moment Cards for the Gallery Wheel & Lightbox */
export function GalleryArtworkCard({
  photo,
  large = false,
}: {
  photo: GalleryPhoto;
  large?: boolean;
}) {
  const { skyTop, skyBottom, accent, deep } = photo.palette;

  return (
    <div
      className="w-full h-full relative flex flex-col items-center justify-between overflow-hidden select-none"
      style={{
        background: `linear-gradient(180deg, ${skyTop} 0%, ${skyBottom} 100%)`,
        color: deep,
        padding: large ? '28px 22px 24px' : '12px 8px 10px',
      }}
    >
      <svg
        viewBox="0 0 160 150"
        className="w-full h-[68%] object-contain"
        aria-hidden="true"
      >
        {photo.variant === 'haldi' && (
          <g>
            <circle cx="80" cy="64" r="40" fill="#fff8de" opacity="0.6" />
            {/* Marigold garland arch */}
            <path d="M12 24 Q80 62 148 24" fill="none" stroke="#e5921d" strokeWidth="10" strokeDasharray="1 12" strokeLinecap="round" />
            {/* Brass urli bowl with turmeric & petals */}
            <ellipse cx="80" cy="108" rx="46" ry="12" fill="#9c611a" />
            <path d="M36 108 C38 134 122 134 124 108 Z" fill="#d9a148" stroke="#6e3704" strokeWidth="2" />
            <ellipse cx="80" cy="106" rx="40" ry="8" fill="#f7ca44" />
            {[-22, -10, 2, 14, 24].map((dx) => (
              <circle key={dx} cx={80 + dx} cy={104 + (Math.abs(dx) % 4)} r="5" fill="#e56a25" />
            ))}
          </g>
        )}
        {photo.variant === 'mehendi' && (
          <g>
            <circle cx="80" cy="76" r="48" fill="none" stroke="#5d7c4c" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="80" cy="76" r="34" fill="#fffaf0" fillOpacity="0.6" stroke="#5d7c4c" strokeWidth="1.5" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <path
                key={deg}
                transform={`rotate(${deg} 80 76)`}
                d="M80 28 C88 44 88 58 80 72 C72 58 72 44 80 28 Z"
                fill="#73945d"
                fillOpacity="0.72"
                stroke="#3e5430"
                strokeWidth="1"
              />
            ))}
            <circle cx="80" cy="76" r="10" fill="#a9591f" />
            <circle cx="80" cy="76" r="4" fill="#fff0d2" />
          </g>
        )}
        {photo.variant === 'sangeet' && (
          <g>
            {/* Hanging festival lanterns under night sky */}
            <circle cx="34" cy="24" r="2" fill="#ffe9a8" />
            <circle cx="122" cy="18" r="1.8" fill="#ffe9a8" />
            <circle cx="96" cy="28" r="1.5" fill="#ffe9a8" />
            <path d="M10 14 Q80 56 150 14" fill="none" stroke="#f0b857" strokeWidth="1.5" />
            {[42, 80, 118].map((x, idx) => (
              <g key={x} transform={`translate(${x}, ${idx === 1 ? 58 : 44})`}>
                <line x1="0" y1="-20" x2="0" y2="0" stroke="#f0b857" strokeWidth="1.2" />
                <ellipse cx="0" cy="18" rx="14" ry="20" fill={idx === 1 ? '#f5b841' : '#e08444'} opacity="0.92" />
                <ellipse cx="0" cy="18" rx="7" ry="18" fill="#fff2c2" opacity="0.45" />
                <rect x="-6" y="-2" width="12" height="5" fill="#6d3a1a" />
                <rect x="-6" y="36" width="12" height="5" fill="#6d3a1a" />
              </g>
            ))}
          </g>
        )}
        {photo.variant === 'varmala' && (
          <g>
            {/* Twin intersecting rose & jasmine garlands */}
            <ellipse cx="64" cy="76" rx="34" ry="44" fill="none" stroke="#fff9ef" strokeWidth="8" strokeDasharray="3 8" strokeLinecap="round" />
            <ellipse cx="64" cy="76" rx="34" ry="44" fill="none" stroke="#c84c35" strokeWidth="5" strokeDasharray="1 16" strokeLinecap="round" />
            <ellipse cx="96" cy="76" rx="34" ry="44" fill="none" stroke="#fff9ef" strokeWidth="8" strokeDasharray="3 8" strokeLinecap="round" />
            <ellipse cx="96" cy="76" rx="34" ry="44" fill="none" stroke="#d9704a" strokeWidth="5" strokeDasharray="1 16" strokeLinecap="round" />
          </g>
        )}
        {photo.variant === 'phere' && (
          <g>
            {/* Sacred fire kund & golden lotus flame */}
            <polygon points="34,118 126,118 114,96 46,96" fill="#9c4c24" stroke="#5f250f" strokeWidth="2" />
            <path d="M80 28 C102 58 106 82 80 96 C54 82 58 58 80 28 Z" fill="#e56722" />
            <path d="M80 46 C94 64 95 82 80 94 C65 82 66 64 80 46 Z" fill="#f7b742" />
            <path d="M80 62 C87 72 88 84 80 92 C72 84 73 72 80 62 Z" fill="#fff5cc" />
          </g>
        )}
      </svg>

      <div className="text-center leading-tight">
        <p
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: large ? '22px' : '11.5px',
            fontWeight: 600,
            color: deep,
          }}
        >
          {photo.title}
        </p>
        <p
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: large ? '14px' : '8.5px',
            fontWeight: 500,
            color: accent,
            marginTop: large ? '4px' : '2px',
          }}
        >
          {photo.subtitle}
        </p>
      </div>
    </div>
  );
}
