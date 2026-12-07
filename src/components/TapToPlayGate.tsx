import { useState } from 'react';
import type { AvatarId, Language } from '../types/kinffun';
import { UI_COPY } from '../i18n/translations';
import { AssetArtwork } from './AssetArtwork';

interface TapToPlayGateProps {
  language: Language;
  profileName: string;
  avatarId: AvatarId;
  onChangeLanguage: (lang: Language) => void;
  onUpdateProfile: (patch: { name?: string; avatarId?: AvatarId }) => void;
  onStart: () => void;
}

const AVATAR_CHOICES: Array<{ id: AvatarId; labelEn: string; labelId: string; ringBg: string }> = [
  { id: 'explorer_avatar', labelEn: 'Boy Explorer', labelId: 'Anak Laki-laki', ringBg: '#FEF3C7' },
  { id: 'avatar_girl', labelEn: 'Girl Explorer', labelId: 'Anak Perempuan', ringBg: '#FCE7F3' },
  { id: 'avatar_bunny', labelEn: 'Bunny', labelId: 'Kelinci', ringBg: '#FFE4E6' },
  { id: 'avatar_elephant', labelEn: 'Elephant', labelId: 'Gajah', ringBg: '#DBEAFE' },
  { id: 'dog', labelEn: 'Puppy', labelId: 'Anjing', ringBg: '#FFEDD5' },
  { id: 'cat', labelEn: 'Kitty', labelId: 'Kucing', ringBg: '#EDE9FE' },
  { id: 'star', labelEn: 'Star', labelId: 'Bintang', ringBg: '#FEF9C3' },
];

export function TapToPlayGate({
  language,
  profileName,
  avatarId,
  onChangeLanguage,
  onUpdateProfile,
  onStart,
}: TapToPlayGateProps) {
  const copy = UI_COPY[language];
  const [draftName, setDraftName] = useState(profileName);

  const handleStart = () => {
    const trimmed = draftName.trim();
    onUpdateProfile({ name: trimmed });
    onStart();
  };

  return (
    <div className="min-h-[100dvh] w-full screen3-bg relative overflow-hidden flex items-center justify-center p-4 sm:p-6">
      {/* Soft blurred 3D Island Map tint + Screen 3 Meadow Footer */}
      <img
        src={`${(import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/')}assets/island-map.jpg`}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover scale-105 opacity-20 blur-[3px] pointer-events-none"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 600 180"
        preserveAspectRatio="none"
        className="pointer-events-none fixed bottom-0 inset-x-0 w-full h-36 sm:h-44 z-0"
      >
        <path d="M 0 70 Q 160 30 330 66 T 600 48 L 600 180 L 0 180 Z" fill="#E8C958" opacity="0.6" />
        <path d="M 0 104 Q 200 70 400 104 T 600 88 L 600 180 L 0 180 Z" fill="#E2A938" />
        <ellipse cx="110" cy="122" rx="34" ry="18" fill="#A8C840" />
        <ellipse cx="496" cy="118" rx="38" ry="20" fill="#A8C840" />
      </svg>

      {/* Top-Right Quick Language Switch (EN Default / ID) */}
      <div className="absolute top-4 right-4 z-20 screen3-pill flex p-1 rounded-full text-xs font-extrabold">
        <button
          type="button"
          onClick={() => onChangeLanguage('en')}
          className={`px-3.5 py-1.5 rounded-full transition ${
            language === 'en' ? 'bg-[#4A3AFF] text-white shadow-sm' : 'text-[#5A3E0A]'
          }`}
        >
          EN
        </button>
        <button
          type="button"
          onClick={() => onChangeLanguage('id')}
          className={`px-3.5 py-1.5 rounded-full transition ${
            language === 'id' ? 'bg-[#4A3AFF] text-white shadow-sm' : 'text-[#5A3E0A]'
          }`}
        >
          ID
        </button>
      </div>

      {/* Screen 3 Warm-Cream Floating Welcome Card */}
      <div className="relative z-10 screen3-card rounded-[34px] p-6 sm:p-8 max-w-md w-full text-center flex flex-col items-center gap-4 anim-pop">
        {/* Big Bouncing Selected Avatar Preview */}
        <div
          key={avatarId}
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1.5 bg-white shadow-[0_12px_24px_rgba(160,115,15,0.22)] ring-4 ring-[#FFE066] overflow-hidden anim-pop"
        >
          <AssetArtwork
            assetKey={avatarId}
            alt={draftName || 'Little Explorer'}
            className="w-full h-full rounded-full object-cover"
          />
        </div>

        <div className="space-y-1">
          <div className="inline-block px-3.5 py-1 rounded-full bg-[#FFF3C4] text-[#8D430C] text-[11px] font-extrabold tracking-wide uppercase">
            {copy.gateBadge}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2430] tracking-tight">
            {copy.gateTitle}
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-[#6E6256]">
            {copy.gateSubtitle}
          </p>
        </div>

        {/* Child Name Input Pill */}
        <div className="w-full text-left space-y-1.5">
          <label
            htmlFor="child-name-input"
            className="block text-xs font-extrabold uppercase tracking-wide text-[#8D430C] pl-2"
          >
            {copy.gateNameLabel}
          </label>
          <input
            id="child-name-input"
            type="text"
            value={draftName}
            maxLength={24}
            autoComplete="off"
            placeholder={copy.gateNamePlaceholder}
            onChange={(e) => {
              const next = e.target.value;
              setDraftName(next);
              onUpdateProfile({ name: next });
            }}
            className="w-full min-h-[48px] px-4 rounded-2xl bg-white border-2 border-[#EED9A4] text-base font-extrabold text-[#1E2430] placeholder:text-[#A39582] shadow-inner focus:outline-none focus:border-[#4A3AFF] focus:ring-2 focus:ring-[#4A3AFF]/20"
          />
        </div>

        {/* 7 Playful Avatar Picker Buttons (Boy, Girl, & Animal Buddies) */}
        <div className="w-full text-left space-y-1.5">
          <div className="text-xs font-extrabold uppercase tracking-wide text-[#8D430C] pl-2">
            {copy.gateAvatarLabel}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {AVATAR_CHOICES.map((choice) => {
              const selected = avatarId === choice.id;
              const label = language === 'id' ? choice.labelId : choice.labelEn;
              return (
                <button
                  key={choice.id}
                  type="button"
                  data-testid={`avatar-choice-${choice.id}`}
                  aria-label={label}
                  aria-pressed={selected}
                  onClick={() => onUpdateProfile({ avatarId: choice.id })}
                  style={{ background: choice.ringBg }}
                  className={`w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full p-1 transition-all duration-150 flex items-center justify-center focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
                    selected
                      ? 'ring-[3.5px] ring-[#4A3AFF] scale-110 shadow-md'
                      : 'opacity-85 hover:opacity-100 hover:scale-105'
                  }`}
                >
                  <AssetArtwork
                    assetKey={choice.id}
                    alt={label}
                    className="w-full h-full rounded-full object-cover pointer-events-none"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Chunky Candy-3D Green Start Button */}
        <button
          type="button"
          onClick={handleStart}
          className="candy-tile candy-green w-full min-h-[60px] mt-1 rounded-[22px] text-lg sm:text-xl font-extrabold text-white tracking-tight flex items-center justify-center gap-3"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="6 4 20 12 6 20 6 4" />
          </svg>
          <span>{copy.gateCta}</span>
        </button>
      </div>
    </div>
  );
}
