import React, { useState, useRef, useEffect } from 'react';
import { Users, Phone, Mail, Globe, Download, Link2 } from 'lucide-react';
import { FaGithub, FaLinkedin, FaInstagram, FaTwitter, FaFacebook } from 'react-icons/fa';
import { getServerUrl } from '../services/api';
import { usePortalAuth } from '../context/PortalAuthContext';
import GlareHover from '../../components/animations/GlareHover';

const PLATFORMS = [
  { id: 'github', label: 'GITHUB', icon: FaGithub },
  { id: 'linkedin', label: 'LINKEDIN', icon: FaLinkedin },
  { id: 'instagram', label: 'INSTAGRAM', icon: FaInstagram },
  { id: 'twitter', label: 'TWITTER', icon: FaTwitter },
  { id: 'facebook', label: 'FACEBOOK', icon: FaFacebook },
  { id: 'website', label: 'WEBSITE', icon: Globe },
  { id: 'other', label: 'LINK', icon: Link2 }
];

const getPlatformIcon = (id) => {
  const plat = PLATFORMS.find(p => p.id === id);
  return plat ? plat.icon : Link2;
};

const getPlatformLabel = (id) => {
  const plat = PLATFORMS.find(p => p.id === id);
  return plat ? plat.label : 'LINK';
};

const formatSocialDisplay = (platform, url) => {
  if (!url) return '/';
  try {
    let clean = url.trim();
    if (platform === 'instagram') {
      clean = clean.replace(/^https?:\/\/(www\.)?instagram\.com\//i, '/').replace(/\/$/, '/');
      return clean.startsWith('@') ? clean : `@${clean}`;
    }
    if (platform === 'linkedin') {
      clean = clean.replace(/^https?:\/\/(www\.)?linkedin\.com\//i, '/').replace(/\/$/, '/');
      return clean;
    }
    if (platform === 'github') {
      clean = clean.replace(/^https?:\/\/(www\.)?github\.com\//i, '/').replace(/\/$/, '/');
      return clean.startsWith('@') ? clean : `@${clean}`;
    }
    if (platform === 'twitter') {
      clean = clean.replace(/^https?:\/\/(www\.)?(twitter|x)\.com\//i, '/').replace(/\/$/, '/');
      return clean.startsWith('@') ? clean : `@${clean}`;
    }
    if (platform === 'website') {
      return clean.replace(/^https?:\/\/(www\.)?/i, '/').replace(/\/$/, '/');
    }
    return clean.replace(/^https?:\/\/(www\.)?/i, '/').replace(/\/$/, '/');
  } catch {
    return url;
  }
};

const usePortalTheme = () => {
  let contextTheme = null;
  try {
    const auth = usePortalAuth();
    contextTheme = auth?.theme;
  } catch {
    // Outside PortalAuthProvider
  }

  const [domTheme, setDomTheme] = useState(() => {
    const cl = document.documentElement.classList;
    if (cl.contains('theme-monochrome')) return 'monochrome';
    if (cl.contains('theme-negative')) return 'negative';
    if (cl.contains('theme-light')) return 'light';
    if (cl.contains('dark')) return 'dark';
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    const update = () => {
      if (root.classList.contains('theme-monochrome')) setDomTheme('monochrome');
      else if (root.classList.contains('theme-negative')) setDomTheme('negative');
      else if (root.classList.contains('theme-light')) setDomTheme('light');
      else if (root.classList.contains('dark')) setDomTheme('dark');
      else setDomTheme('dark');
    };
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return contextTheme || domTheme;
};

const CardLogoWatermark = ({ isDark, isNegative }) => {
  const isDarkSurface = isDark || isNegative;
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-0 overflow-hidden select-none">
      <img
        src="/Logo-removebg-preview.png"
        alt="Watermark"
        className="w-64 h-64 sm:w-80 sm:h-80 object-contain select-none"
        style={{
          opacity: isDarkSurface ? 0.12 : 0.09,
          transform: 'scale(1.2)',
        }}
      />
    </div>
  );
};

const GoogleWalletButton = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex-1 inline-flex justify-center items-center gap-1.5 px-2 py-1.5 sm:py-2 rounded-full bg-[#111111] border border-white/10 text-white hover:bg-black active:scale-95 transition-all shadow-lg min-w-0"
  >
    <svg className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" viewBox="0 0 24 24" fill="none">
      <rect x="2" y="4" width="20" height="12" rx="4" fill="#34A853" />
      <rect x="2" y="6" width="20" height="12" rx="4" fill="#FBBC04" />
      <rect x="2" y="8" width="20" height="12" rx="4" fill="#EA4335" />
      <path d="M2 14C2 11.79 3.79 10 6 10H18C20.21 10 22 11.79 22 14V16C22 18.21 20.21 20 18 20H6C3.79 20 2 18.21 2 16V14Z" fill="#4285F4" />
    </svg>
    <span className="text-[10.5px] sm:text-[11.5px] font-semibold tracking-tight truncate pr-0.5" style={{ fontFamily: "'Google Sans', Roboto, sans-serif" }}>
      Add to Google Wallet
    </span>
  </button>
);

const FrontCardContent = ({
  front, photoUrl, visibleSocials,
  isDark, isNegative, isMono,
  frameGradientClass, frameBorderClass, cardBgClass,
  logoRingClass, photoRingClass, cornerBorderClass, dividerBorderClass,
  goldAccentClass, rowIconClass, rowLabelClass, rowValueClass,
  headerTitleClass, headerSubClass, nameClass, idLabelClass
}) => (
  <GlareHover
    glareColor="#ffffff"
    glareOpacity={0.4}
    glareAngle={-45}
    glareSize={250}
    transitionDuration={600}
    playOnce={false}
    className={`id-card-bypass relative w-full max-w-[300px] sm:max-w-[340px] rounded-[22px] p-[2px] bg-gradient-to-b ${frameGradientClass} ${frameBorderClass} overflow-hidden`}
    style={{ border: 'none' }}
  >
    <div className={`relative w-full rounded-[20px] overflow-hidden ${cardBgClass} p-3 sm:p-4 flex flex-col justify-between gap-1.5 min-h-[420px] sm:min-h-[480px]`}>
      <CardLogoWatermark isDark={isDark} isNegative={isNegative} />
      
      {/* Specular highlight overlays positioned at z-0 behind content */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-60"
        style={{ background: 'linear-gradient(125deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.04) 35%, transparent 55%)' }}
      />
      <div
        className="pointer-events-none absolute top-0 inset-x-0 h-24 z-0"
        style={{ background: 'linear-gradient(to bottom, rgba(255,255,255,0.12), transparent)' }}
      />
      <div className={`pointer-events-none absolute -top-6 -right-6 w-24 h-24 border-r-2 border-t-2 ${cornerBorderClass} rounded-tr-3xl rotate-12 z-0`} />
      <div className={`pointer-events-none absolute -bottom-8 -left-8 w-28 h-28 border-l-2 border-b-2 ${cornerBorderClass} rounded-bl-3xl -rotate-12 z-0`} />

      {/* Header */}
      <div className={`relative z-10 flex items-start justify-center text-center border-b ${dividerBorderClass} pb-2.5 pt-0.5`}>
        <div className="flex flex-col items-center gap-2 min-w-0">
          <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full p-[2.5px] bg-gradient-to-br shadow-lg shrink-0 ${logoRingClass}`}>
            <img src="/logo.jpg" alt="E-Cell" className="w-full h-full rounded-full object-cover bg-slate-900" />
          </div>
          <div className="min-w-0">
            <h3 className={headerTitleClass}>
              RKMVCC E-CELL
            </h3>
            <p className={headerSubClass}>
              Ramakrishna Mission Vivekananda Centenary College
            </p>
          </div>
        </div>
      </div>

      {/* Photo + Name + ID */}
      <div className="relative z-10 flex flex-col items-center gap-1.5 my-0.5">
        <div className={`p-[3px] rounded-xl bg-gradient-to-br shadow-lg ${photoRingClass}`}>
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-[10px] sm:rounded-[12px] overflow-hidden bg-slate-900 border border-black/20">
            <img src={photoUrl} alt={front.name} className="w-full h-full object-cover" />
          </div>
        </div>
        <h2 className={nameClass}>{front.name}</h2>
        <div className="flex items-center gap-1">
          <span className={idLabelClass}>ID:</span>
          <span className={`text-[10px] sm:text-[11px] font-mono font-bold tracking-wider ${goldAccentClass}`}>{front.ecellId}</span>
        </div>
      </div>

      {/* Metadata */}
      <div className={`relative z-10 border-t ${dividerBorderClass} pt-2 flex flex-col gap-1.5 sm:gap-2`}>
        <div className="flex items-center gap-2 sm:gap-2.5">
          <Users className={rowIconClass} />
          <span className={rowLabelClass}>TEAM</span>
          <span className={rowValueClass}>{front.team || 'Executive Core'}</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-2.5">
          <Phone className={rowIconClass} />
          <span className={rowLabelClass}>CONTACT</span>
          <span className={`${rowValueClass} font-mono`}>{front.contactNo || 'Not provided'}</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-2.5">
          <Mail className={rowIconClass} />
          <span className={rowLabelClass}>EMAIL</span>
          <span className={`${rowValueClass} font-mono`}>{front.email}</span>
        </div>
        
        {visibleSocials.length > 0 && (
          <>
            {visibleSocials.map((handle, idx) => {
              const Icon = getPlatformIcon(handle.platform);
              const label = getPlatformLabel(handle.platform);
              return (
                <div key={idx} className="flex items-center gap-2 sm:gap-2.5">
                  <Icon className={rowIconClass} />
                  <span className={rowLabelClass}>{label}</span>
                  <span className={`${rowValueClass} font-mono truncate max-w-[140px] sm:max-w-[160px]`}>
                    {formatSocialDisplay(handle.platform, handle.url)}
                  </span>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* Motto */}
      <div className={`relative z-10 border-t ${dividerBorderClass} pt-2 flex items-center justify-center`}>
        <span className={`text-[8.5px] sm:text-[9.5px] tracking-[0.15em] font-black uppercase ${goldAccentClass} leading-tight`}>
          IDEATE &bull; INNOVATE &bull; IMPACT
        </span>
      </div>
    </div>
  </GlareHover>
);

const BackCardContent = ({
  back, isDark, isNegative, isMono,
  frameGradientClass, frameBorderClass, cardBgClass,
  goldAccentClass, cornerBorderClass, dividerBorderClass,
  qrContainerClass, passCodeClass
}) => (
  <GlareHover
    glareColor="#ffffff"
    glareOpacity={0.4}
    glareAngle={-45}
    glareSize={250}
    transitionDuration={600}
    playOnce={false}
    className={`id-card-bypass relative w-full max-w-[300px] sm:max-w-[340px] rounded-[22px] p-[2px] bg-gradient-to-b ${frameGradientClass} ${frameBorderClass} overflow-hidden`}
    style={{ border: 'none' }}
  >
    <div className={`relative w-full h-full rounded-[20px] overflow-hidden ${cardBgClass} p-3 sm:p-4 flex flex-col justify-between min-h-[420px] sm:min-h-[480px]`}>
      <CardLogoWatermark isDark={isDark} isNegative={isNegative} />
      
      {/* Specular highlight overlays positioned at z-0 behind content */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-60"
        style={{ background: 'linear-gradient(125deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.04) 35%, transparent 55%)' }}
      />
      <div className={`pointer-events-none absolute -top-6 -right-6 w-24 h-24 border-r-2 border-t-2 ${cornerBorderClass} rounded-tr-3xl rotate-12 z-0`} />
      <div className={`pointer-events-none absolute -bottom-8 -left-8 w-28 h-28 border-l-2 border-b-2 ${cornerBorderClass} rounded-bl-3xl -rotate-12 z-0`} />

      {/* Security title */}
      <div className={`relative z-10 text-center border-b ${dividerBorderClass} pb-2`}>
        <h4 className={`text-[11px] sm:text-[13px] font-black uppercase tracking-[0.2em] ${goldAccentClass}`}>SECURITY VERIFICATION</h4>
        <p className={`text-[9px] font-mono font-bold tracking-widest mt-0.5 ${passCodeClass}`}>RKMVCC-SEC-PASS</p>
      </div>

      {/* QR Code - Prominent and Centered */}
      <div className="relative z-10 flex flex-col items-center justify-center flex-1 py-6 my-auto">
        <div className={`p-3.5 sm:p-4 rounded-2xl border-2 shadow-xl ${qrContainerClass}`}>
          {back.qrCodeDataUrl
            ? <img src={back.qrCodeDataUrl} alt="QR" className="w-36 h-36 sm:w-40 sm:h-40 object-contain" />
            : <div className="w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center text-slate-800 text-xs font-semibold">QR Code</div>
          }
        </div>
      </div>

      {/* Bottom motto bar */}
      <div className={`relative z-10 border-t ${dividerBorderClass} pt-2 flex items-center justify-center`}>
        <span className={`text-[8.5px] sm:text-[9.5px] tracking-[0.15em] font-black uppercase ${goldAccentClass} leading-tight`}>
          IDEATE &bull; INNOVATE &bull; IMPACT
        </span>
      </div>
    </div>
  </GlareHover>
);

export const DigitalIdCard = ({ cardData, hideActions = false }) => {
  const theme = usePortalTheme();
  const [isFlipped, setIsFlipped] = useState(false);
  const printRef = useRef(null);

  const handlePrint = () => {
    const printWindow = window.open('/', '_blank', 'width=850,height=680');
    if (!printWindow) return;
    
    const cardHtml = printRef.current?.innerHTML || '';
    
    printWindow.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>E-Cell ID Card</title>
      <style>
        * { margin:0; padding:0; box-sizing:border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { background: white; display: flex; align-items: center; justify-content: center; min-height: 100vh; font-family: system-ui, sans-serif; }
        .print-layout { display: flex !important; flex-direction: row !important; gap: 2.5rem !important; align-items: center; justify-content: center; transform: scale(0.95); }
        .print-divider { width: 1px; border-left: 2px dashed #ccc; height: 400px; }
        @media print { button, .print-hide { display: none !important; } }
      </style>
      <link rel="stylesheet" href="/src/index.css"/></head><body onload="setTimeout(() => { window.print(); window.close(); }, 500);"><div class="print-layout">${cardHtml}</div></body></html>`);
    printWindow.document.close();
  };

  const handleAddToWallet = () => {
    alert('Google Wallet integration coming soon. Your E-Cell pass will be generated automatically.');
  };

  if (!cardData || !cardData.front) {
    return (
      <div className="text-center p-8 bg-card rounded-xl border border-border text-muted-foreground text-xs">
        ID Card information is unavailable or pending verification.
      </div>
    );
  }

  const { front, back } = cardData;
  const isDark = theme === 'dark';
  const isNegative = theme === 'negative';
  const isMono = theme === 'monochrome';
  const isLight = theme === 'light';
  
  let socialsList = (front.socialHandles || []).filter(h => !h.isHidden);
  if (socialsList.length === 0) {
    if (front.linkedin) {
      socialsList.push({
        platform: 'linkedin',
        url: front.linkedin
      });
    }
    if (front.instagram) {
      socialsList.push({
        platform: 'instagram',
        url: front.instagram
      });
    }
  }
  const visibleSocials = socialsList.slice(0, 3);
  const serverUrl = getServerUrl();
  const photoUrl = front.pic?.startsWith('http') ? front.pic
    : front.pic?.startsWith('/uploads') ? `${serverUrl}${front.pic}`
    : front.pic || '/logo.jpg';

  const frameGradientClass = isDark
    ? 'from-[#f5c767] via-[#926c1e] to-[#e4b245]'
    : isNegative
    ? 'from-zinc-100 via-zinc-400 to-zinc-600'
    : isMono
    ? 'from-neutral-300 via-neutral-500 to-neutral-400'
    : 'from-[#e0ba5c] via-[#b88c28] to-[#e0ba5c]';

  const frameBorderClass = isDark
    ? 'border-[#d4af37]/60 shadow-[0_20px_50px_rgba(0,0,0,0.9),0_0_35px_rgba(212,175,55,0.3)]'
    : isNegative
    ? 'border-white/40 shadow-[0_20px_50px_rgba(0,0,0,0.95),0_0_25px_rgba(255,255,255,0.15)]'
    : isMono
    ? 'border-neutral-400 shadow-[0_16px_40px_rgba(0,0,0,0.12)]'
    : 'border-[#c59b27]/60 shadow-[0_20px_50px_rgba(197,155,39,0.22),0_8px_24px_rgba(0,0,0,0.08)]';

  const cardBgClass = isDark
    ? 'bg-gradient-to-b from-[#0b1324] via-[#070b16] to-[#04060d]'
    : isNegative
    ? 'bg-gradient-to-b from-[#0e0e10] via-[#070707] to-[#010101]'
    : isMono
    ? 'bg-gradient-to-b from-white via-neutral-50 to-neutral-100'
    : 'bg-gradient-to-b from-[#fbfdff] via-white to-[#f4f7fc]';

  const logoRingClass = isDark
    ? 'from-[#f6d365] via-[#d4af37] to-[#fda085]'
    : isNegative
    ? 'from-white via-zinc-300 to-zinc-500'
    : isMono
    ? 'from-neutral-300 via-neutral-500 to-neutral-400'
    : 'from-[#f6d365] to-[#fda085]';

  const photoRingClass = isDark
    ? 'from-[#fce08b] via-[#c28f2c] to-[#fce08b]'
    : isNegative
    ? 'from-white via-zinc-400 to-zinc-600'
    : isMono
    ? 'from-neutral-400 via-neutral-200 to-neutral-500'
    : 'from-[#f6d365] via-[#d4af37] to-[#f6d365]';

  const cornerBorderClass = isDark || isLight
    ? 'border-[#d4af37]/30'
    : isNegative
    ? 'border-white/25'
    : 'border-neutral-300';

  const dividerBorderClass = isDark || isLight
    ? 'border-[#d4af37]/25'
    : isNegative
    ? 'border-white/20'
    : 'border-neutral-300/80';

  const goldAccentClass = isDark
    ? 'text-[#d4af37]'
    : isNegative
    ? 'text-white'
    : isMono
    ? 'text-neutral-900 font-bold'
    : 'text-[#b88c28]';

  const rowIconClass = `w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${goldAccentClass}`;
  const rowLabelClass = `font-bold uppercase tracking-wider text-[8px] sm:text-[8.5px] w-14 sm:w-16 shrink-0 ${
    isDark ? 'text-slate-400' : isNegative ? 'text-zinc-400' : isMono ? 'text-neutral-500' : 'text-slate-400'
  }`;
  const rowValueClass = `font-semibold truncate text-[9px] sm:text-[10px] ${
    isDark ? 'text-slate-200' : isNegative ? 'text-zinc-100' : isMono ? 'text-neutral-900' : 'text-slate-800'
  }`;

  const headerTitleClass = `text-[15px] sm:text-[17px] font-black tracking-wider uppercase leading-tight ${
    isDark ? 'text-white' : isNegative ? 'text-white' : isMono ? 'text-neutral-950' : 'text-slate-950'
  }`;
  const headerSubClass = `text-[8.5px] sm:text-[9.5px] leading-tight font-medium mt-0.5 ${
    isDark ? 'text-slate-300/80' : isNegative ? 'text-zinc-400' : isMono ? 'text-neutral-600' : 'text-slate-600'
  }`;
  const nameClass = `text-[15px] sm:text-lg font-black tracking-tight text-center leading-tight mt-0.5 ${
    isDark
      ? 'text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]'
      : isNegative
      ? 'text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]'
      : isMono
      ? 'text-neutral-950'
      : 'text-slate-950'
  }`;
  const idLabelClass = `text-[8.5px] font-mono ${
    isDark ? 'text-slate-400' : isNegative ? 'text-zinc-400' : isMono ? 'text-neutral-500' : 'text-slate-400'
  }`;

  const qrContainerClass = isDark
    ? 'border-[#f6d365]/70 shadow-[0_0_35px_rgba(212,175,55,0.2)] bg-white'
    : isNegative
    ? 'border-zinc-400 shadow-[0_0_25px_rgba(255,255,255,0.15)] bg-white'
    : isMono
    ? 'border-neutral-300 shadow-md bg-white'
    : 'border-[#d4af37]/70 shadow-md bg-white';

  const passCodeClass = isDark
    ? 'text-emerald-400'
    : isNegative
    ? 'text-zinc-300'
    : isMono
    ? 'text-neutral-600'
    : 'text-slate-600';

  const cardProps = {
    front, back, photoUrl, visibleSocials,
    isDark, isNegative, isMono, isLight,
    frameGradientClass, frameBorderClass, cardBgClass,
    logoRingClass, photoRingClass, cornerBorderClass, dividerBorderClass,
    goldAccentClass, rowIconClass, rowLabelClass, rowValueClass,
    headerTitleClass, headerSubClass, nameClass, idLabelClass,
    qrContainerClass, passCodeClass
  };

  return (
    <div className="id-card-bypass flex flex-col items-center select-none gap-4 sm:gap-6">
      
      {/* ── Screen View: Flipping Card ── */}
      <div 
        className="relative w-full max-w-[300px] sm:max-w-[340px] perspective-[1500px] cursor-pointer group"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div 
          className="relative w-full min-h-[420px] sm:min-h-[480px] transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]"
          style={{ transformStyle: 'preserve-3d', transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
        >
          {/* FRONT */}
          <div className="absolute inset-0 w-full h-full" style={{ backfaceVisibility: 'hidden' }}>
            <FrontCardContent {...cardProps} />
          </div>
          {/* BACK */}
          <div className="absolute inset-0 w-full h-full" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
            <BackCardContent {...cardProps} />
          </div>
        </div>
        
      </div>

      {/* ── Print View: Hidden from screen, used by handlePrint ── */}
      <div className="hidden">
        <div ref={printRef}>
          <FrontCardContent {...cardProps} />
          <div className="print-divider" />
          <BackCardContent {...cardProps} />
        </div>
      </div>

      {/* ── Action Buttons ── */}
      {!hideActions && (
        <div className="flex flex-row items-center gap-2 w-full max-w-[300px] sm:max-w-[340px] mt-4">
          <GoogleWalletButton onClick={handleAddToWallet} />
          
          <button
            type="button" onClick={handlePrint}
            className={`flex-1 inline-flex justify-center items-center gap-1.5 px-2 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-[12px] font-semibold border transition-all active:scale-95 shadow-lg min-w-0 ${
              isDark
                ? 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                : isNegative
                ? 'bg-white text-black border-white hover:bg-zinc-200'
                : isMono
                ? 'bg-black text-white border-black hover:bg-neutral-800'
                : 'bg-slate-900 text-white border-black/90 hover:bg-black'
            }`}
          >
            <Download className="w-4 h-4 shrink-0" />
            <span className="truncate">Download</span>
          </button>
        </div>
      )}
    </div>
  );
};

