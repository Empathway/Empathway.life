import { Polaroid } from '@/components/paper/Polaroid'
import { Tape } from '@/components/paper/Tape'
import { words } from './content'
import { Drawing } from './Drawings'

/**
 * The dotted hand (DESIGN.md 12.1). It has not yet been shown to five people:
 * if anyone finds it unsettling, set this to false. Nothing else needs to change.
 */
export const SHOW_HAND = true

const OUTLINE =
  'M108 0 L192 0 C194 110 196 220 200 330 C212 345 222 362 226 382 C230 400 232 420 228 438 C226 462 222 488 214 506 C211 514 202 513 203 504 C206 486 207 468 205 452 C204 478 200 508 192 532 C189 541 180 540 181 531 C185 510 187 486 186 466 C185 494 180 528 170 556 C167 565 158 564 159 555 C163 530 166 500 166 476 C163 504 158 536 150 568 C147 578 138 576 140 567 C144 548 146 520 146 496 C138 498 128 494 120 486 C118 510 124 540 134 562 C136 570 128 574 124 568 C110 548 100 520 98 494 C96 470 98 440 104 412 C106 380 106 350 106 330 C106 220 106 110 108 0Z'

/** The arm fades at the top as a printed halftone does: its dots get smaller. No gradient. */
const BANDS = [
  { y: 0, height: 60, r: 0.45 },
  { y: 60, height: 60, r: 0.8 },
  { y: 120, height: 60, r: 1.15 },
  { y: 180, height: 60, r: 1.45 },
  { y: 240, height: 360, r: 1.7 },
]

/**
 * Decoration only, in the story's stage. styles/home.css shows it on wide screens
 * while the story runs, so never with reduced motion or without JavaScript.
 * StoryMotion moves it with the scroll. It cannot be focused or clicked.
 */
export function DottedHand() {
  if (!SHOW_HAND) return null
  return (
    <div className="story-hand" aria-hidden="true">
      <div className="hand-arm">
        <svg focusable="false" viewBox="0 0 300 600" width={240} height={480}>
          <defs>
            {BANDS.map((band) => (
              <pattern key={band.y} id={`hand-dots-${band.y}`} width="6" height="6" patternUnits="userSpaceOnUse">
                <circle cx="3" cy="3" r={band.r} fill="currentColor" />
              </pattern>
            ))}
            {/* Finer dots between, where the light falls on the knuckles. */}
            <pattern id="hand-light" width="4" height="4" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="currentColor" />
            </pattern>
            <clipPath id="hand-outline">
              <path d={OUTLINE} />
            </clipPath>
            <filter id="hand-edge">
              <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="7" />
              <feDisplacementMap in="SourceGraphic" scale="3" />
            </filter>
          </defs>
          <g filter="url(#hand-edge)">
            <g clipPath="url(#hand-outline)">
              {BANDS.map((band) => (
                <rect key={band.y} y={band.y} width="300" height={band.height} fill={`url(#hand-dots-${band.y})`} />
              ))}
              <ellipse cx="140" cy="452" rx="48" ry="66" fill="url(#hand-light)" opacity=".45" />
            </g>
          </g>
        </svg>
      </div>
      <div className="hand-memory">
        <Polaroid id="home-memory" tilt={false} caption={words.pieces.polaroids.memory} tape={<Tape kind="kraft" position="top" width={64} />}>
          <Drawing name="memory" />
        </Polaroid>
      </div>
    </div>
  )
}
