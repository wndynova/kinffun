import { useId } from 'react';

export interface StorySceneIllustrationProps {
  sceneKey: string;
  title: string;
  solved?: boolean;
}

/**
 * Rich, animated widescreen storybook diorama scenes for Wonder Woods
 * so young children (ages 3–6) can visually imagine every feelings & empathy story
 * without needing to read text. Zero OS emojis.
 */
export function StorySceneIllustration({
  sceneKey,
  title,
  solved = false,
}: StorySceneIllustrationProps) {
  const uid = useId();

  const renderSceneContent = () => {
    switch (sceneKey) {
      case 'world.feel.sad_icecream':
      case 'world.empathy.sad_friend':
        return (
          <>
            {/* Sunny Park Sky & Sidewalk */}
            <rect width="420" height="210" fill={`url(#skyWarm-${uid})`} />
            <circle cx="366" cy="40" r="22" fill="#FFE066" />
            <g className="anim-cloud" fill="#FFFFFF" opacity="0.92">
              <ellipse cx="88" cy="40" rx="34" ry="13" />
              <circle cx="76" cy="31" r="14" />
              <circle cx="98" cy="29" r="16" />
            </g>
            {/* Park Bush & Rolling Lawn */}
            <path d="M0 128 Q120 96 250 124 T420 112 L420 165 L0 165 Z" fill="#82D46A" />
            {/* Park Sidewalk Pavement */}
            <rect x="0" y="152" width="420" height="58" fill="#E8DCC8" />
            <line x1="0" y1="152" x2="420" y2="152" stroke="#D1C0A5" strokeWidth="3" />
            {/* Park Bench */}
            <rect x="26" y="102" width="96" height="10" rx="4" fill="#B87333" />
            <rect x="26" y="116" width="96" height="10" rx="4" fill="#C9833E" />
            <rect x="38" y="126" width="8" height="30" fill="#7C4516" />
            <rect x="102" y="126" width="8" height="30" fill="#7C4516" />

            {/* Maya (Little Girl with Pigtails) holding empty waffle cone */}
            <g transform="translate(132, 48)">
              {/* Pigtails */}
              <circle cx="24" cy="30" r="13" fill="#4A2B18" />
              <circle cx="76" cy="30" r="13" fill="#4A2B18" />
              <circle cx="32" cy="26" r="4" fill="#FB7185" />
              <circle cx="68" cy="26" r="4" fill="#FB7185" />
              {/* Dress */}
              <path d="M32 76 L68 76 L78 124 L22 124 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="2" />
              {/* Head */}
              <circle cx="50" cy="46" r="26" fill="#FFD9B8" />
              <path d="M24 44 Q50 14 76 44 Q64 27 50 27 Q36 27 24 44 Z" fill="#4A2B18" />
              {/* Sad eyes or Happy eyes if solved */}
              {solved ? (
                <>
                  <path d="M37 46 Q42 40 47 46" fill="none" stroke="#2D1B10" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M53 46 Q58 40 63 46" fill="none" stroke="#2D1B10" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M41 56 Q50 65 59 56" fill="#FB7185" stroke="#2D1B10" strokeWidth="2.4" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <circle cx="41" cy="46" r="3.6" fill="#2D1B10" />
                  <circle cx="59" cy="46" r="3.6" fill="#2D1B10" />
                  <path d="M35 39 L45 42" stroke="#4A2B18" strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M65 39 L55 42" stroke="#4A2B18" strokeWidth="2.2" strokeLinecap="round" />
                  {/* Little Teardrop */}
                  <path d="M37 52 Q34 58 37 61 Q40 58 37 52 Z" fill="#60A5FA" className="anim-bubble" />
                  {/* Sad Mouth */}
                  <path d="M42 60 Q50 53 58 60" fill="none" stroke="#2D1B10" strokeWidth="2.8" strokeLinecap="round" />
                </>
              )}
              {/* Arm holding empty tilted cone */}
              <path d="M68 86 Q88 90 96 102" fill="none" stroke="#FFD9B8" strokeWidth="10" strokeLinecap="round" />
              <g transform="translate(96, 94) rotate(28)">
                <polygon points="0,0 18,0 9,26" fill="#E6A954" stroke="#B47625" strokeWidth="2" />
                <line x1="4" y1="7" x2="14" y2="7" stroke="#C68734" strokeWidth="1.5" />
                <line x1="6" y1="14" x2="12" y2="14" stroke="#C68734" strokeWidth="1.5" />
              </g>
            </g>

            {/* Dropped Melting Pink & Cream Ice Cream Scoop on the Sidewalk! */}
            <g transform="translate(268, 162)">
              {/* Melting puddle */}
              <ellipse cx="26" cy="22" rx="34" ry="10" fill="#F9A8D4" opacity="0.85" />
              <ellipse cx="44" cy="25" rx="16" ry="6" fill="#FEF3C7" opacity="0.9" />
              {/* Splat strawberry scoop */}
              <path d="M4 18 C4 0, 44 -2, 46 18 C40 24, 10 24, 4 18 Z" fill="#FB7185" />
              <circle cx="16" cy="8" r="5" fill="#FDA4AF" opacity="0.7" />
              {/* Cherry on the ground */}
              <circle cx="52" cy="18" r="6" fill="#E11D48" />
              <path d="M52 12 Q57 4 62 7" fill="none" stroke="#15803D" strokeWidth="2" strokeLinecap="round" />
            </g>
          </>
        );

      case 'world.feel.happy_gift':
        return (
          <>
            {/* Bright Birthday Party Backdrop */}
            <rect width="420" height="210" fill={`url(#partyBg-${uid})`} />
            {/* Party Bunting Flags */}
            <path d="M0 18 Q210 50 420 18" fill="none" stroke="#F59E0B" strokeWidth="2.5" />
            <polygon points="40,24 66,28 52,50" fill="#F43F5E" />
            <polygon points="105,32 131,34 118,56" fill="#3B82F6" />
            <polygon points="175,36 201,36 188,58" fill="#10B981" />
            <polygon points="245,35 271,33 258,56" fill="#A855F7" />
            <polygon points="315,29 341,25 328,48" fill="#F59E0B" />
            {/* Confetti dots */}
            <circle cx="84" cy="72" r="4" fill="#F43F5E" className="anim-twinkle" />
            <circle cx="332" cy="68" r="4.5" fill="#3B82F6" className="anim-twinkle" style={{ animationDelay: '0.4s' }} />
            <circle cx="290" cy="48" r="3.5" fill="#10B981" className="anim-twinkle" style={{ animationDelay: '0.8s' }} />
            <rect x="0" y="156" width="420" height="54" fill="#FDE68A" />

            {/* Joyful Leo with Raised Arms */}
            <g transform="translate(82, 60)">
              <rect x="30" y="68" width="40" height="46" rx="14" fill="#3B82F6" />
              {/* Arms cheering up */}
              <path d="M32 76 Q10 58 14 40" fill="none" stroke="#FFDBB5" strokeWidth="10" strokeLinecap="round" />
              <path d="M68 76 Q90 58 86 40" fill="none" stroke="#FFDBB5" strokeWidth="10" strokeLinecap="round" />
              {/* Head */}
              <circle cx="50" cy="44" r="26" fill="#FFDBB5" />
              <path d="M24 38 Q50 10 76 38 Q60 24 50 26 Q40 24 24 38 Z" fill="#5C3A21" />
              {/* Beaming eyes & big smile */}
              <path d="M37 44 Q42 37 47 44" fill="none" stroke="#2D1B10" strokeWidth="3" strokeLinecap="round" />
              <path d="M53 44 Q58 37 63 44" fill="none" stroke="#2D1B10" strokeWidth="3" strokeLinecap="round" />
              <ellipse cx="33" cy="52" rx="5" ry="3" fill="#FB7185" opacity="0.5" />
              <ellipse cx="67" cy="52" rx="5" ry="3" fill="#FB7185" opacity="0.5" />
              <path d="M39 53 Q50 66 61 53 Z" fill="#FB7185" stroke="#2D1B10" strokeWidth="2.2" />
            </g>

            {/* Popped Open Gift Box */}
            <g transform="translate(226, 118)">
              <rect x="0" y="14" width="84" height="54" rx="8" fill="#EC4899" stroke="#BE185D" strokeWidth="2.5" />
              <rect x="35" y="14" width="14" height="54" fill="#FDE047" />
              {/* Popped Lid Tilted */}
              <g transform="translate(64, -4) rotate(22)">
                <rect x="0" y="0" width="52" height="14" rx="5" fill="#F472B6" stroke="#BE185D" strokeWidth="2" />
              </g>
            </g>

            {/* Bouncing Shiny Striped Play Ball Popping Out! */}
            <g transform="translate(238, 58)" className="anim-hop">
              <circle cx="32" cy="32" r="28" fill="#38BDF8" stroke="#0284C7" strokeWidth="2.5" />
              <path d="M12 14 Q32 32 12 50" fill="none" stroke="#FDE047" strokeWidth="9" />
              <path d="M52 14 Q32 32 52 50" fill="none" stroke="#F43F5E" strokeWidth="9" />
              <ellipse cx="22" cy="18" rx="8" ry="4" fill="#FFFFFF" opacity="0.6" transform="rotate(-25 22 18)" />
            </g>
          </>
        );

      case 'world.feel.angry_tower':
      case 'world.empathy.angry_breath':
        return (
          <>
            {/* Playroom Wall & Cozy Rug */}
            <rect width="420" height="150" fill="#FFF7ED" />
            <rect y="148" width="420" height="62" fill="#FED7AA" />
            <ellipse cx="220" cy="176" rx="165" ry="26" fill="#FDBA74" opacity="0.65" />

            {/* Sam Feeling Frustrated with Steam Puffs */}
            <g transform="translate(56, 54)">
              <rect x="30" y="68" width="40" height="48" rx="14" fill="#EF4444" />
              <circle cx="50" cy="44" r="26" fill="#FFD6B0" />
              <path d="M25 36 Q38 14 54 18 Q68 14 75 36 Z" fill="#3B2314" />
              {solved ? (
                <>
                  <path d="M37 45 Q42 39 47 45" fill="none" stroke="#2D1B10" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M53 45 Q58 39 63 45" fill="none" stroke="#2D1B10" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M41 56 Q50 64 59 56" fill="none" stroke="#2D1B10" strokeWidth="2.8" strokeLinecap="round" />
                </>
              ) : (
                <>
                  {/* Furrowed angry brows */}
                  <path d="M34 38 L46 43" stroke="#3B2314" strokeWidth="3.2" strokeLinecap="round" />
                  <path d="M66 38 L54 43" stroke="#3B2314" strokeWidth="3.2" strokeLinecap="round" />
                  <circle cx="41" cy="47" r="3.6" fill="#2D1B10" />
                  <circle cx="59" cy="47" r="3.6" fill="#2D1B10" />
                  <ellipse cx="33" cy="54" rx="5.5" ry="3.2" fill="#F87171" opacity="0.65" />
                  <ellipse cx="67" cy="54" rx="5.5" ry="3.2" fill="#F87171" opacity="0.65" />
                  <path d="M40 60 Q50 54 60 60" fill="none" stroke="#2D1B10" strokeWidth="3" strokeLinecap="round" />
                  {/* Cartoon Frustration Steam Puffs */}
                  <g className="anim-bubble" stroke="#EF4444" strokeWidth="3" fill="none" strokeLinecap="round">
                    <path d="M16 20 Q8 12 18 6" />
                    <path d="M84 20 Q92 12 82 6" />
                  </g>
                </>
              )}
            </g>

            {/* Toppled Wooden Block Tower Tumbling Across the Rug */}
            <g transform="translate(185, 116)">
              {/* Standing base blocks */}
              <rect x="0" y="34" width="32" height="32" rx="6" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2.5" />
              <text x="16" y="56" textAnchor="middle" fill="#FFF" fontSize="18" fontWeight="800">A</text>
              <rect x="34" y="34" width="32" height="32" rx="6" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
              <text x="50" y="56" textAnchor="middle" fill="#FFF" fontSize="18" fontWeight="800">B</text>

              {/* Toppling & scattered blocks! */}
              <g transform="translate(76, 18) rotate(28)">
                <rect x="0" y="0" width="32" height="32" rx="6" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" />
                <text x="16" y="22" textAnchor="middle" fill="#713F12" fontSize="18" fontWeight="800">C</text>
              </g>
              <g transform="translate(116, 40) rotate(52)">
                <rect x="0" y="0" width="32" height="32" rx="6" fill="#F43F5E" stroke="#BE123C" strokeWidth="2.5" />
                <text x="16" y="22" textAnchor="middle" fill="#FFF" fontSize="18" fontWeight="800">1</text>
              </g>
              <g transform="translate(148, 22) rotate(-32)">
                <polygon points="16,0 32,28 0,28" fill="#A855F7" stroke="#7E22CE" strokeWidth="2.5" />
              </g>
              {/* Dust Impact Clouds */}
              <circle cx="98" cy="64" r="10" fill="#FFFFFF" opacity="0.85" />
              <circle cx="112" cy="68" r="8" fill="#FFFFFF" opacity="0.85" />
              <circle cx="164" cy="64" r="9" fill="#FFFFFF" opacity="0.85" />
            </g>
          </>
        );

      case 'world.feel.calm_bedtime':
      case 'world.empathy.calm_story':
        return (
          <>
            {/* Deep Starry Bedtime Night Sky Window */}
            <rect width="420" height="210" fill="#1E1B4B" />
            {/* Twinkling Stars */}
            <circle cx="52" cy="36" r="3" fill="#FEF08A" className="anim-twinkle" />
            <circle cx="122" cy="54" r="2.5" fill="#FFFFFF" className="anim-twinkle" style={{ animationDelay: '0.5s' }} />
            <circle cx="295" cy="34" r="3.2" fill="#FEF08A" className="anim-twinkle" style={{ animationDelay: '0.9s' }} />
            <circle cx="372" cy="56" r="2.6" fill="#FFFFFF" className="anim-twinkle" style={{ animationDelay: '1.3s' }} />
            <circle cx="242" cy="62" r="2.2" fill="#FDE68A" className="anim-twinkle" style={{ animationDelay: '0.2s' }} />
            {/* Glowing Crescent Moon */}
            <circle cx="332" cy="52" r="26" fill="#FEF08A" opacity="0.18" className="anim-breathe" />
            <path
              d="M342 26 C322 26 308 40 308 56 C308 72 322 82 340 80 C349 79 356 74 360 68 C347 71 334 62 332 49 C331 39 336 31 342 26 Z"
              fill="#FDE047"
            />
            {/* Soft Bedroom Hill / Blanket */}
            <path d="M0 154 Q210 124 420 154 L420 210 L0 210 Z" fill="#4338CA" />
            <path d="M40 162 Q210 138 380 162 L380 210 L40 210 Z" fill="#6366F1" />

            {/* Gentle Expanding & Contracting Calm Breathing Glow Ring */}
            <circle cx="210" cy="116" r="56" fill="#A5B4FC" opacity="0.22" className="anim-breathe" />
            <circle cx="210" cy="116" r="40" fill="#FDE68A" opacity="0.2" className="anim-breathe" />

            {/* Peaceful Child Taking a Slow Deep Breath Under Stars */}
            <g transform="translate(160, 68)">
              <circle cx="50" cy="48" r="28" fill="#FFD9B8" />
              <path d="M22 44 Q50 14 78 44 Q64 26 50 26 Q36 26 22 44 Z" fill="#4A2B18" />
              {/* Closed peaceful smiling eyes */}
              <path d="M35 48 Q41 53 47 48" fill="none" stroke="#3B2314" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M53 48 Q59 53 65 48" fill="none" stroke="#3B2314" strokeWidth="2.8" strokeLinecap="round" />
              <ellipse cx="34" cy="56" rx="5" ry="3" fill="#FDA4AF" opacity="0.55" />
              <ellipse cx="66" cy="56" rx="5" ry="3" fill="#FDA4AF" opacity="0.55" />
              <path d="M43 60 Q50 66 57 60" fill="none" stroke="#3B2314" strokeWidth="2.6" strokeLinecap="round" />
              {/* Cozy Teddy Bear Beside Pillow */}
              <circle cx="94" cy="64" r="14" fill="#B47625" />
              <circle cx="84" cy="52" r="5" fill="#B47625" />
              <circle cx="104" cy="52" r="5" fill="#B47625" />
              <ellipse cx="94" cy="68" rx="6" ry="4.5" fill="#FDE68A" />
              <circle cx="94" cy="66" r="2" fill="#3B2314" />
            </g>
          </>
        );

      case 'world.feel.happy_puppy':
        return (
          <>
            {/* Sunny Blooming Meadow */}
            <rect width="420" height="210" fill={`url(#skyWarm-${uid})`} />
            <circle cx="66" cy="40" r="22" fill="#FFE066" />
            <path d="M0 132 Q180 100 420 128 L420 210 L0 210 Z" fill="#7BD666" />
            <path d="M0 158 Q210 138 420 158 L420 210 L0 210 Z" fill="#5CBF4B" />
            {/* Daisies */}
            <circle cx="62" cy="176" r="6" fill="#FFFFFF" />
            <circle cx="62" cy="176" r="2.5" fill="#FACC15" />
            <circle cx="352" cy="174" r="6" fill="#FFFFFF" />
            <circle cx="352" cy="174" r="2.5" fill="#FACC15" />

            {/* Floating Love Hearts */}
            <g className="anim-bubble">
              <path d="M210 46 C210 38, 198 38, 198 46 C198 54, 210 60, 210 64 C210 60, 222 54, 222 46 C222 38, 210 38, 210 46 Z" fill="#FB7185" />
            </g>
            <g className="anim-bubble" style={{ animationDelay: '0.7s' }}>
              <path d="M250 62 C250 56, 241 56, 241 62 C241 68, 250 72, 250 75 C250 72, 259 68, 259 62 C259 56, 250 56, 250 62 Z" fill="#F43F5E" />
            </g>

            {/* Mia Hugging Her Friendly Golden Puppy */}
            <g transform="translate(116, 62)">
              {/* Mia */}
              <path d="M26 74 L68 74 L76 118 L18 118 Z" fill="#A855F7" />
              <circle cx="48" cy="46" r="25" fill="#FFD9B8" />
              <path d="M22 42 Q48 14 74 42 Q62 26 48 26 Q34 26 22 42 Z" fill="#5C3A21" />
              <path d="M36 45 Q41 39 46 45" fill="none" stroke="#2D1B10" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M51 45 Q56 39 61 45" fill="none" stroke="#2D1B10" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M39 54 Q48 63 57 54" fill="#FB7185" stroke="#2D1B10" strokeWidth="2.2" />
              {/* Hugging Arm */}
              <path d="M62 84 Q90 88 106 80" fill="none" stroke="#FFD9B8" strokeWidth="10" strokeLinecap="round" />
            </g>
            {/* Friendly Puppy with Wagging Tail */}
            <g transform="translate(216, 86)">
              {/* Wagging Tail */}
              <path d="M64 60 Q86 44 82 28" fill="none" stroke="#D99B43" strokeWidth="9" strokeLinecap="round" className="anim-ear" />
              <ellipse cx="40" cy="64" rx="28" ry="22" fill="#E6A954" />
              {/* Puppy Floppy Ears & Head */}
              <ellipse cx="14" cy="36" rx="9" ry="18" fill="#A6611E" transform="rotate(14 14 36)" />
              <ellipse cx="58" cy="36" rx="9" ry="18" fill="#A6611E" transform="rotate(-14 58 36)" />
              <circle cx="36" cy="34" r="22" fill="#F0B762" />
              <ellipse cx="36" cy="41" rx="12" ry="8" fill="#FFF7E6" />
              <circle cx="28" cy="31" r="3.5" fill="#1E293B" />
              <circle cx="44" cy="31" r="3.5" fill="#1E293B" />
              <ellipse cx="36" cy="38" rx="4" ry="3" fill="#3B2314" />
              <path d="M30 44 Q36 50 42 44" fill="#FB7185" stroke="#3B2314" strokeWidth="2" />
            </g>
          </>
        );

      case 'world.feel.sad_rain':
        return (
          <>
            {/* Rainy Storm Sky Outside Playground Window */}
            <rect width="420" height="210" fill="#94A3B8" />
            <rect y="142" width="420" height="68" fill="#64748B" />
            {/* Rainy Outdoor Slide & Wet Ball in Puddle */}
            <path d="M250 96 L282 96 L332 156 L316 156 L274 106 L250 106 Z" fill="#F59E0B" />
            <rect x="252" y="106" width="8" height="52" fill="#D97706" />
            <ellipse cx="348" cy="176" rx="42" ry="10" fill="#38BDF8" opacity="0.65" />
            <circle cx="344" cy="164" r="14" fill="#EF4444" />
            {/* Dark Rain Clouds */}
            <g fill="#64748B">
              <ellipse cx="130" cy="42" rx="56" ry="20" />
              <circle cx="105" cy="30" r="22" />
              <circle cx="145" cy="28" r="24" />
              <ellipse cx="315" cy="46" rx="52" ry="18" />
              <circle cx="295" cy="34" r="20" />
              <circle cx="332" cy="34" r="22" />
            </g>
            {/* Animated Falling Raindrops! */}
            <g stroke="#BAE6FD" strokeWidth="3" strokeLinecap="round" className="anim-rain">
              <line x1="92" y1="68" x2="84" y2="86" />
              <line x1="142" y1="74" x2="134" y2="92" />
              <line x1="204" y1="64" x2="196" y2="82" />
              <line x1="268" y1="76" x2="260" y2="94" />
              <line x1="330" y1="66" x2="322" y2="84" />
              <line x1="118" y1="112" x2="110" y2="130" />
              <line x1="238" y1="116" x2="230" y2="134" />
              <line x1="358" y1="108" x2="350" y2="126" />
            </g>
            {/* Cozy Wooden Window Frame with Noah Looking Out Sadly */}
            <rect x="0" y="0" width="420" height="210" fill="none" stroke="#92400E" strokeWidth="18" />
            <line x1="210" y1="0" x2="210" y2="210" stroke="#92400E" strokeWidth="8" />
            {/* Noah Peeking at Window Sill */}
            <g transform="translate(76, 114)">
              <circle cx="50" cy="42" r="25" fill="#FFD9B8" />
              <path d="M25 36 Q50 12 75 36 Z" fill="#3B2314" />
              <circle cx="42" cy="42" r="3.4" fill="#1E293B" />
              <circle cx="58" cy="42" r="3.4" fill="#1E293B" />
              {solved ? (
                <path d="M41 53 Q50 61 59 53" fill="none" stroke="#2D1B10" strokeWidth="2.8" strokeLinecap="round" />
              ) : (
                <path d="M42 56 Q50 50 58 56" fill="none" stroke="#2D1B10" strokeWidth="2.8" strokeLinecap="round" />
              )}
              <circle cx="34" cy="70" r="8" fill="#FFD9B8" />
              <circle cx="66" cy="70" r="8" fill="#FFD9B8" />
            </g>
          </>
        );

      case 'world.empathy.lonely_play':
        return (
          <>
            {/* Park Bench & Distant Playground */}
            <rect width="420" height="210" fill={`url(#skyWarm-${uid})`} />
            <path d="M0 132 Q210 106 420 132 L420 210 L0 210 Z" fill="#82D46A" />
            {/* Wooden Bench */}
            <rect x="86" y="120" width="136" height="12" rx="4" fill="#B47625" />
            <rect x="86" y="138" width="136" height="12" rx="4" fill="#C98A32" />
            <rect x="102" y="150" width="10" height="32" fill="#7C4516" />
            <rect x="196" y="150" width="10" height="32" fill="#7C4516" />
            {/* Mia Sitting Alone on the Bench */}
            <g transform="translate(106, 62)">
              <path d="M32 68 L68 68 L72 108 L28 108 Z" fill="#EC4899" />
              <circle cx="50" cy="44" r="24" fill="#FFD9B8" />
              <path d="M26 42 Q50 14 74 42 Z" fill="#4A2B18" />
              <circle cx="42" cy="45" r="3.2" fill="#1E293B" />
              <circle cx="58" cy="45" r="3.2" fill="#1E293B" />
              {solved ? (
                <path d="M41 55 Q50 63 59 55" fill="#FB7185" stroke="#2D1B10" strokeWidth="2.2" />
              ) : (
                <path d="M43 57 Q50 52 57 57" fill="none" stroke="#2D1B10" strokeWidth="2.6" strokeLinecap="round" />
              )}
            </g>
            {/* Friendly Ball Waiting on the Grass */}
            <g transform="translate(298, 144)" className="anim-bubble">
              <circle cx="22" cy="22" r="20" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
              <path d="M8 10 Q22 22 8 34" fill="none" stroke="#FDE047" strokeWidth="6" />
            </g>
          </>
        );

      case 'world.empathy.share_ball':
        return (
          <>
            {/* Park Lawn with Leo Holding 2 Balls & Friend with Empty Hands */}
            <rect width="420" height="210" fill={`url(#skyWarm-${uid})`} />
            <path d="M0 136 Q210 112 420 136 L420 210 L0 210 Z" fill="#7BD666" />
            {/* Leo with 2 Play Balls */}
            <g transform="translate(68, 66)">
              <rect x="28" y="66" width="40" height="46" rx="12" fill="#3B82F6" />
              <circle cx="48" cy="42" r="24" fill="#FFD9B8" />
              <path d="M24 36 Q48 12 72 36 Z" fill="#4A2B18" />
              <circle cx="40" cy="42" r="3.2" fill="#1E293B" />
              <circle cx="56" cy="42" r="3.2" fill="#1E293B" />
              <path d="M40 52 Q48 59 56 52" fill="none" stroke="#2D1B10" strokeWidth="2.6" strokeLinecap="round" />
              {/* Ball 1 & Ball 2 */}
              <circle cx="14" cy="86" r="16" fill="#F43F5E" stroke="#BE123C" strokeWidth="2" />
              <circle cx="84" cy="86" r="16" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
            </g>
            {/* Friend Looking Hopefully with Empty Hands */}
            <g transform="translate(254, 66)">
              <rect x="28" y="66" width="40" height="46" rx="12" fill="#22C55E" />
              <circle cx="48" cy="42" r="24" fill="#F5C79C" />
              <path d="M24 36 Q48 12 72 36 Z" fill="#2D1B10" />
              <circle cx="40" cy="42" r="3.2" fill="#1E293B" />
              <circle cx="56" cy="42" r="3.2" fill="#1E293B" />
              {solved ? (
                <path d="M40 51 Q48 59 56 51" fill="none" stroke="#2D1B10" strokeWidth="2.6" strokeLinecap="round" />
              ) : (
                <path d="M42 54 Q48 51 54 54" fill="none" stroke="#2D1B10" strokeWidth="2.4" strokeLinecap="round" />
              )}
            </g>
          </>
        );

      case 'world.empathy.happy_cheer':
      default:
        return (
          <>
            {/* River & Proudly Completed Colorful Wooden Bridge */}
            <rect width="420" height="210" fill={`url(#skyWarm-${uid})`} />
            <rect y="130" width="420" height="80" fill="#38BDF8" />
            <path d="M0 108 Q80 96 116 144 L0 160 Z" fill="#63C756" />
            <path d="M420 108 Q340 96 304 144 L420 160 Z" fill="#63C756" />
            {/* Rainbow Wooden Bridge */}
            <path d="M88 142 Q210 86 332 142" fill="none" stroke="#B47625" strokeWidth="18" strokeLinecap="round" />
            <path d="M88 142 Q210 86 332 142" fill="none" stroke="#FDE047" strokeWidth="6" strokeDasharray="14 10" />
            {/* Celebration Stars */}
            <circle cx="164" cy="56" r="5" fill="#FACC15" className="anim-twinkle" />
            <circle cx="256" cy="50" r="6" fill="#FACC15" className="anim-twinkle" style={{ animationDelay: '0.4s' }} />
            <circle cx="210" cy="36" r="5.5" fill="#FB7185" className="anim-twinkle" style={{ animationDelay: '0.8s' }} />
            {/* Proud Friend Smiling Next to Bridge */}
            <g transform="translate(18, 62)">
              <rect x="20" y="64" width="36" height="42" rx="12" fill="#F59E0B" />
              <circle cx="38" cy="42" r="22" fill="#FFD9B8" />
              <path d="M16 38 Q38 14 60 38 Z" fill="#4A2B18" />
              <path d="M29 42 Q33 37 37 42" fill="none" stroke="#2D1B10" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M41 42 Q45 37 49 42" fill="none" stroke="#2D1B10" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M31 50 Q38 58 45 50" fill="#FB7185" stroke="#2D1B10" strokeWidth="2" />
            </g>
          </>
        );
    }
  };

  return (
    <div
      data-testid="story-scene"
      data-scene-key={sceneKey}
      data-solved={solved ? 'true' : 'false'}
      className={`relative w-full rounded-[24px] overflow-hidden border-[3px] shadow-md transition-all duration-300 ${
        solved ? 'border-emerald-400 ring-4 ring-emerald-200/80 scale-[1.01]' : 'border-[#F3D58D]'
      }`}
    >
      <svg
        viewBox="0 0 420 210"
        role="img"
        aria-label={title}
        className="w-full h-40 sm:h-48 block object-cover"
      >
        <defs>
          <linearGradient id={`skyWarm-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8FD8FF" />
            <stop offset="100%" stopColor="#E4F6FF" />
          </linearGradient>
          <linearGradient id={`partyBg-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF0F6" />
            <stop offset="100%" stopColor="#FEF3C7" />
          </linearGradient>
        </defs>
        {renderSceneContent()}
      </svg>

      {/* Subtle Interactive Audio Badge in Corner */}
      <div className="pointer-events-none absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-white/90 text-[11px] font-extrabold text-[#6E4D12] shadow-sm">
        {solved ? '★' : '♪'}
      </div>
    </div>
  );
}
