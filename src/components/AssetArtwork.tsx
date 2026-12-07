import type { AssetKey } from '../types/kinffun';

const BASE = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/');

const JPG_ASSET_MAP: Partial<Record<AssetKey, string>> = {
  island_map: `${BASE}assets/island-map.jpg`,
  explorer_avatar: `${BASE}assets/explorer-avatar.jpg`,
  pin_phonics: `${BASE}assets/pin-phonics.jpg`,
  pin_math: `${BASE}assets/pin-math.jpg`,
  pin_wonder: `${BASE}assets/pin-wonder.jpg`,
  card_phonics: `${BASE}assets/card-phonics.jpg`,
  card_math: `${BASE}assets/card-math.jpg`,
  apple: `${BASE}assets/apple.jpg`,
  ball: `${BASE}assets/ball.jpg`,
  cat: `${BASE}assets/cat.jpg`,
  carrot: `${BASE}assets/carrot.jpg`,
  emo_happy: `${BASE}assets/emo-happy.jpg`,
  emo_sad: `${BASE}assets/emo-sad.jpg`,
  emo_angry: `${BASE}assets/emo-angry.jpg`,
};

interface AssetArtworkProps {
  assetKey: AssetKey;
  alt: string;
  className?: string;
}

/**
 * Renders pre-generated Pixar 3D Toy-Clay JPG assets from `/assets/`,
 * or glossy 3D-shaded custom SVG artwork for supplemental sprites.
 * Zero OS emojis anywhere.
 */
export function AssetArtwork({ assetKey, alt, className = 'w-full h-full object-contain' }: AssetArtworkProps) {
  const src = JPG_ASSET_MAP[assetKey];
  if (src) {
    return <img src={src} alt={alt} className={className} draggable={false} />;
  }

  // Glossy 3D-shaded SVG artwork for supplemental sprites (dog, fish, sun, star, moon, emo_calm)
  return (
    <svg viewBox="0 0 120 120" role="img" aria-label={alt} className={className}>
      {assetKey === 'sun' && (
        <>
          <defs>
            <radialGradient id="sun3d" cx="38%" cy="34%" r="65%">
              <stop offset="0%" stopColor="#FFF3B0" />
              <stop offset="55%" stopColor="#FFC83D" />
              <stop offset="100%" stopColor="#EA8C16" />
            </radialGradient>
          </defs>
          <g fill="#FFB82E">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <rect
                key={deg}
                x="53"
                y="6"
                width="14"
                height="20"
                rx="7"
                transform={`rotate(${deg} 60 60)`}
              />
            ))}
          </g>
          <circle cx="60" cy="60" r="33" fill="url(#sun3d)" />
          <ellipse cx="48" cy="46" rx="9" ry="5" fill="#FFF" opacity="0.45" transform="rotate(-25 48 46)" />
          <circle cx="49" cy="57" r="4" fill="#3B2314" />
          <circle cx="71" cy="57" r="4" fill="#3B2314" />
          <circle cx="48" cy="55.5" r="1.4" fill="#FFF" />
          <circle cx="70" cy="55.5" r="1.4" fill="#FFF" />
          <ellipse cx="42" cy="64" rx="5" ry="3" fill="#FF8A65" opacity="0.55" />
          <ellipse cx="78" cy="64" rx="5" ry="3" fill="#FF8A65" opacity="0.55" />
          <path d="M51 67 Q60 75 69 67" fill="none" stroke="#3B2314" strokeWidth="3.2" strokeLinecap="round" />
        </>
      )}

      {assetKey === 'moon' && (
        <>
          <defs>
            <radialGradient id="moon3d" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFDE0" />
              <stop offset="60%" stopColor="#FDE068" />
              <stop offset="100%" stopColor="#E6A922" />
            </radialGradient>
          </defs>
          <path
            d="M74 20 C45 20 24 41 24 66 C24 91 46 106 72 104 C85 103 95 96 101 87 C82 91 63 79 61 59 C59 42 66 28 74 20 Z"
            fill="url(#moon3d)"
          />
          <path d="M44 63 Q49 68 54 63" fill="none" stroke="#5A3912" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="42" cy="70" rx="4.5" ry="2.6" fill="#F9A8D4" opacity="0.65" />
          <circle cx="88" cy="34" r="5" fill="#FFE885" />
          <circle cx="96" cy="52" r="3" fill="#FFE885" />
        </>
      )}

      {assetKey === 'star' && (
        <>
          <defs>
            <radialGradient id="star3d" cx="40%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#FFF6B8" />
              <stop offset="55%" stopColor="#FFC933" />
              <stop offset="100%" stopColor="#E08B14" />
            </radialGradient>
          </defs>
          <path
            d="M60 14 L73 41 L103 45 L81 66 L87 96 L60 82 L33 96 L39 66 L17 45 L47 41 Z"
            fill="url(#star3d)"
            stroke="#D97706"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="51" cy="56" r="3.6" fill="#3B2314" />
          <circle cx="69" cy="56" r="3.6" fill="#3B2314" />
          <circle cx="50" cy="54.8" r="1.2" fill="#FFF" />
          <circle cx="68" cy="54.8" r="1.2" fill="#FFF" />
          <ellipse cx="45" cy="63" rx="4.2" ry="2.5" fill="#FB7185" opacity="0.5" />
          <ellipse cx="75" cy="63" rx="4.2" ry="2.5" fill="#FB7185" opacity="0.5" />
          <path d="M54 65 Q60 70 66 65" fill="none" stroke="#3B2314" strokeWidth="2.8" strokeLinecap="round" />
        </>
      )}

      {assetKey === 'fish' && (
        <>
          <defs>
            <radialGradient id="fish3d" cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#FFB86B" />
              <stop offset="55%" stopColor="#FF7A2F" />
              <stop offset="100%" stopColor="#D9480F" />
            </radialGradient>
          </defs>
          <path d="M84 60 L108 40 C112 52 112 68 108 80 Z" fill="#FF8C42" />
          <ellipse cx="56" cy="60" rx="36" ry="26" fill="url(#fish3d)" />
          <path d="M52 35 Q59 60 52 85 L62 85 Q69 60 62 35 Z" fill="#FFFDF7" opacity="0.92" />
          <ellipse cx="40" cy="48" rx="9" ry="4" fill="#FFF" opacity="0.35" transform="rotate(-18 40 48)" />
          <circle cx="36" cy="56" r="6" fill="#FFF" />
          <circle cx="35" cy="56" r="3.5" fill="#1E293B" />
          <circle cx="33.8" cy="54.5" r="1.3" fill="#FFF" />
          <path d="M27 66 Q33 71 39 67" fill="none" stroke="#5A2606" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="16" cy="38" r="4" fill="#7DD3FC" opacity="0.7" />
          <circle cx="24" cy="28" r="2.6" fill="#7DD3FC" opacity="0.7" />
        </>
      )}

      {assetKey === 'dog' && (
        <>
          <defs>
            <radialGradient id="dog3d" cx="42%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#FFE1A8" />
              <stop offset="60%" stopColor="#E6A95C" />
              <stop offset="100%" stopColor="#B8762E" />
            </radialGradient>
          </defs>
          <ellipse cx="30" cy="54" rx="13" ry="24" fill="#A66524" transform="rotate(14 30 54)" />
          <ellipse cx="90" cy="54" rx="13" ry="24" fill="#A66524" transform="rotate(-14 90 54)" />
          <circle cx="60" cy="58" r="34" fill="url(#dog3d)" />
          <ellipse cx="60" cy="68" rx="19" ry="14" fill="#FFF6E5" />
          <circle cx="47" cy="53" r="4.8" fill="#2A180D" />
          <circle cx="73" cy="53" r="4.8" fill="#2A180D" />
          <circle cx="45.5" cy="51.5" r="1.6" fill="#FFF" />
          <circle cx="71.5" cy="51.5" r="1.6" fill="#FFF" />
          <ellipse cx="60" cy="63" rx="6" ry="4.5" fill="#3B2314" />
          <path d="M52 71 Q60 77 68 71" fill="none" stroke="#3B2314" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="60" cy="76" rx="4.5" ry="5" fill="#FB7185" />
        </>
      )}

      {assetKey === 'emo_calm' && (
        <>
          <defs>
            <radialGradient id="calmFace" cx="42%" cy="34%" r="66%">
              <stop offset="0%" stopColor="#FFE6CE" />
              <stop offset="65%" stopColor="#F9C9A2" />
              <stop offset="100%" stopColor="#E4A77D" />
            </radialGradient>
          </defs>
          <circle cx="30" cy="36" r="16" fill="#7C4A2D" />
          <circle cx="90" cy="36" r="16" fill="#7C4A2D" />
          <circle cx="60" cy="62" r="36" fill="url(#calmFace)" />
          <path d="M26 54 Q60 22 94 54 Q84 32 60 32 Q36 32 26 54 Z" fill="#7C4A2D" />
          <path d="M40 60 Q47 66 54 60" fill="none" stroke="#3B2314" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M66 60 Q73 66 80 60" fill="none" stroke="#3B2314" strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="40" cy="70" rx="6" ry="3.4" fill="#FDA4AF" opacity="0.65" />
          <ellipse cx="80" cy="70" rx="6" ry="3.4" fill="#FDA4AF" opacity="0.65" />
          <path d="M51 75 Q60 82 69 75" fill="none" stroke="#5A2606" strokeWidth="3" strokeLinecap="round" />
        </>
      )}

      {assetKey === 'avatar_girl' && (
        <>
          <defs>
            <radialGradient id="avGirlBg" cx="50%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#FFF1F5" />
              <stop offset="100%" stopColor="#FBCFE8" />
            </radialGradient>
            <radialGradient id="avGirlSkin" cx="42%" cy="34%" r="66%">
              <stop offset="0%" stopColor="#FFE6CE" />
              <stop offset="68%" stopColor="#F9C9A2" />
              <stop offset="100%" stopColor="#E6A97E" />
            </radialGradient>
            <radialGradient id="avGirlHair" cx="40%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#7C4A2D" />
              <stop offset="100%" stopColor="#4A2814" />
            </radialGradient>
          </defs>
          <rect width="120" height="120" rx="60" fill="url(#avGirlBg)" />
          {/* Cute Explorer Shirt / Collar */}
          <path d="M26 118 C30 92, 90 92, 94 118 Z" fill="#FB7185" />
          <path d="M46 96 L60 108 L74 96" fill="none" stroke="#FFFDF7" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Twin Pigtails + Bright Coral Ribbons */}
          <circle cx="22" cy="54" r="15" fill="url(#avGirlHair)" />
          <circle cx="98" cy="54" r="15" fill="url(#avGirlHair)" />
          <circle cx="31" cy="46" r="6" fill="#F43F5E" stroke="#FFFDF7" strokeWidth="2" />
          <circle cx="89" cy="46" r="6" fill="#F43F5E" stroke="#FFFDF7" strokeWidth="2" />
          {/* Head & Soft Bangs */}
          <circle cx="60" cy="60" r="33" fill="url(#avGirlSkin)" />
          <path d="M26 56 Q34 22 60 22 Q86 22 94 56 Q80 37 60 39 Q40 37 26 56 Z" fill="url(#avGirlHair)" />
          {/* Sunny Star Hair Clip */}
          <circle cx="76" cy="34" r="5.5" fill="#FACC15" stroke="#FFFDF7" strokeWidth="1.8" />
          {/* Expressive Sparkly Eyes */}
          <circle cx="47" cy="61" r="5.2" fill="#2A180D" />
          <circle cx="73" cy="61" r="5.2" fill="#2A180D" />
          <circle cx="45.2" cy="59" r="2" fill="#FFFFFF" />
          <circle cx="71.2" cy="59" r="2" fill="#FFFFFF" />
          {/* Rosy Cheeks & Happy Smile */}
          <ellipse cx="37" cy="70" rx="6" ry="3.5" fill="#FB7185" opacity="0.5" />
          <ellipse cx="83" cy="70" rx="6" ry="3.5" fill="#FB7185" opacity="0.5" />
          <path d="M50 74 Q60 84 70 74" fill="#FB7185" stroke="#3B2314" strokeWidth="2.6" strokeLinecap="round" />
        </>
      )}

      {assetKey === 'avatar_bunny' && (
        <>
          <defs>
            <radialGradient id="avBunnyBg" cx="50%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#FFE8F0" />
              <stop offset="100%" stopColor="#FBCFE8" />
            </radialGradient>
            <radialGradient id="avBunnyFur" cx="42%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor="#FFF7EE" />
              <stop offset="100%" stopColor="#E6D7C7" />
            </radialGradient>
          </defs>
          <rect width="120" height="120" rx="60" fill="url(#avBunnyBg)" />
          <ellipse cx="42" cy="34" rx="11" ry="26" fill="url(#avBunnyFur)" stroke="#C9B7A5" strokeWidth="2" transform="rotate(-12 42 34)" />
          <ellipse cx="42" cy="36" rx="5.5" ry="17" fill="#FDA4AF" transform="rotate(-12 42 36)" />
          <ellipse cx="78" cy="34" rx="11" ry="26" fill="url(#avBunnyFur)" stroke="#C9B7A5" strokeWidth="2" transform="rotate(12 78 34)" />
          <ellipse cx="78" cy="36" rx="5.5" ry="17" fill="#FDA4AF" transform="rotate(12 78 36)" />
          <ellipse cx="60" cy="74" rx="34" ry="30" fill="url(#avBunnyFur)" stroke="#C9B7A5" strokeWidth="2" />
          <circle cx="46" cy="70" r="5" fill="#2A180D" />
          <circle cx="74" cy="70" r="5" fill="#2A180D" />
          <circle cx="44.3" cy="68" r="1.8" fill="#FFFFFF" />
          <circle cx="72.3" cy="68" r="1.8" fill="#FFFFFF" />
          <ellipse cx="36" cy="79" rx="6" ry="3.5" fill="#FB7185" opacity="0.45" />
          <ellipse cx="84" cy="79" rx="6" ry="3.5" fill="#FB7185" opacity="0.45" />
          <ellipse cx="60" cy="78" rx="4.5" ry="3.2" fill="#FB7185" />
          <path d="M51 84 Q60 92 69 84" fill="none" stroke="#3B2314" strokeWidth="2.8" strokeLinecap="round" />
        </>
      )}

      {assetKey === 'avatar_elephant' && (
        <>
          <defs>
            <radialGradient id="avEleBg" cx="50%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#FFF7D1" />
              <stop offset="100%" stopColor="#FDE68A" />
            </radialGradient>
            <radialGradient id="avEleSkin" cx="42%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#9ED0FF" />
              <stop offset="55%" stopColor="#5DA9FF" />
              <stop offset="100%" stopColor="#357CE0" />
            </radialGradient>
          </defs>
          <rect width="120" height="120" rx="60" fill="url(#avEleBg)" />
          <ellipse cx="26" cy="62" rx="20" ry="22" fill="url(#avEleSkin)" transform="rotate(-12 26 62)" />
          <ellipse cx="27" cy="63" rx="12" ry="14" fill="#FFA3C8" transform="rotate(-12 27 63)" />
          <ellipse cx="94" cy="62" rx="20" ry="22" fill="url(#avEleSkin)" transform="rotate(12 94 62)" />
          <ellipse cx="93" cy="63" rx="12" ry="14" fill="#FFA3C8" transform="rotate(12 93 63)" />
          <ellipse cx="60" cy="64" rx="32" ry="30" fill="url(#avEleSkin)" />
          <circle cx="47" cy="60" r="5" fill="#1E293B" />
          <circle cx="73" cy="60" r="5" fill="#1E293B" />
          <circle cx="45.3" cy="58" r="1.8" fill="#FFFFFF" />
          <circle cx="71.3" cy="58" r="1.8" fill="#FFFFFF" />
          <ellipse cx="38" cy="70" rx="5.5" ry="3.2" fill="#FF8AB5" opacity="0.55" />
          <ellipse cx="82" cy="70" rx="5.5" ry="3.2" fill="#FF8AB5" opacity="0.55" />
          <path d="M55 68 C54 80, 60 88, 69 83 C72 81, 71 75, 66 75" fill="url(#avEleSkin)" stroke="#357CE0" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
