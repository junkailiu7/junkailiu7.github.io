export function ImageStack() {
  return <svg viewBox="0 0 88 80" aria-hidden="true" fill="none" strokeLinejoin="round">
    <defs>
      <linearGradient id="image-sky" x2="0.9" y2="1">
        <stop stopColor="#f6fbff" /><stop offset="1" stopColor="#badcff" />
      </linearGradient>
      <linearGradient id="image-ridge" x2="1" y2=".35">
        <stop stopColor="#599fff" /><stop offset="1" stopColor="#3556c9" />
      </linearGradient>
    </defs>
    <g transform="rotate(-8 44 40)" strokeWidth="1.6">
      <rect x="24" y="12" width="54" height="42" rx="7" fill="#d4e7ff" stroke="#a2c4f6" />
      <rect x="16" y="19" width="54" height="42" rx="7" fill="#e8f3ff" stroke="#7eaaf1" />
      <rect x="8" y="26" width="54" height="42" rx="7" fill="url(#image-sky)" stroke="#487cde" />
      <circle cx="23" cy="39" r="4.7" fill="#699cef" />
      <path d="M9 57 20 48Q22 46 25 48L44 64H15Q9 64 9 60Z" fill="#8abbff" />
      <path d="M12 66 38 42Q41 39 44 42L61 57V61Q61 67 55 67H15Z" fill="url(#image-ridge)" />
      <path d="M33 48 39 42Q41 40 43 42L50 49 43 47 40 50 38 47Z" fill="#e2f2ff" />
    </g>
    <path d="M65 4Q66 15 77 17 66 18 65 30 63 18 52 17 63 15 65 4Z" fill="#4377e1" stroke="#f3f8ff" strokeWidth="2.5" />
    <path d="M79 25V33M75 29H83" stroke="#6d9aee" strokeWidth="2" strokeLinecap="round" />
  </svg>;
}

export function VideoFrames() {
  return <svg viewBox="0 0 88 80" aria-hidden="true" fill="none" strokeLinejoin="round">
    <defs>
      <linearGradient id="video-frame" x2=".85" y2="1">
        <stop stopColor="#4ad2bb" /><stop offset="1" stopColor="#07817e" />
      </linearGradient>
    </defs>
    <g transform="rotate(7 44 40)" strokeWidth="1.6">
      <rect x="23" y="12" width="54" height="40" rx="7" fill="#cdf2e9" stroke="#87d5c6" />
      <rect x="17" y="20" width="56" height="41" rx="7" fill="#e3faf5" stroke="#45b6a7" />
      <rect x="11" y="28" width="58" height="42" rx="7" fill="url(#video-frame)" stroke="#108f88" />
      <path d="M18 33H63M18 65H63" stroke="#bdf9ed" strokeWidth="2.5" strokeDasharray="4 4" />
      <path d="M35 41Q35 39 37 40L50 48Q52 49 50 50L37 58Q35 59 35 57Z" fill="white" />
    </g>
    <path d="M4 39H17M7 46H21M3 53H13" stroke="#effbf8" strokeWidth="5" strokeLinecap="round" />
    <path d="M4 39H17M7 46H21M3 53H13" stroke="#39b2a2" strokeWidth="2" strokeLinecap="round" />
  </svg>;
}

export function FeatureCube() {
  return <svg viewBox="0 0 88 80" aria-hidden="true" fill="none" strokeLinejoin="round">
    <defs>
      <linearGradient id="feature-plane" x2="1" y2="1">
        <stop stopColor="#e1d9ff" /><stop offset="1" stopColor="#ae91ec" />
      </linearGradient>
    </defs>
    <path d="M44 8 73 24V56L44 72 15 56V24Z" fill="#f6f2ff" stroke="#9375df" strokeWidth="1.8" />
    <path d="M15 24 44 40 73 24V56L44 72 15 56Z" fill="url(#feature-plane)" opacity=".7" />
    <path d="M44 40 73 24V56L44 72Z" fill="#9674de" opacity=".27" />
    <path d="M15 40 44 24 73 40 44 56Z" fill="url(#feature-plane)" fillOpacity=".75" stroke="#a488e8" strokeWidth="1.5" />
    <path d="M15 24 44 40 73 24M44 40V72M29.5 16 58.5 32V64M58.5 16 29.5 32V64" stroke="#8866d6" strokeWidth="1.6" />
    <path d="M15 56 44 40 73 56M44 8V40" stroke="#8a62db" strokeWidth="1.4" strokeDasharray="3 3" />
    {[[44,8],[15,24],[73,24],[15,56],[73,56],[44,72],[29.5,32],[58.5,32],[44,56]].map(([x,y]) =>
      <circle key={x + '-' + y} cx={x} cy={y} r="3.6" fill="#7954c9" stroke="white" strokeWidth="1.4" />)}
    <circle cx="44" cy="40" r="6" fill="#7141cc" stroke="white" strokeWidth="2" />
  </svg>;
}
