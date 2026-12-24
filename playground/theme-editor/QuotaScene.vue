<template>
  <svg
    viewBox="0 0 360 144" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"
    class="absolute inset-0 size-full text-z-primary"
  >
    <defs>
      <linearGradient id="sky" x2="1" y2=".35">
        <stop stop-color="currentColor" stop-opacity=".26" />
        <stop offset=".58" stop-color="currentColor" stop-opacity=".62" />
        <stop offset="1" stop-color="currentColor" />
      </linearGradient>
      <radialGradient id="moonlight">
        <stop stop-color="#ffefbb" stop-opacity=".55" />
        <stop offset="1" stop-color="#fff" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="sea" x2="0" y2="1">
        <stop stop-color="currentColor" />
        <stop offset="1" stop-color="#0d1e43" />
      </linearGradient>
      <linearGradient id="dusk">
        <stop stop-color="#0c1b39" stop-opacity=".9" />
        <stop offset=".72" stop-color="#0c1b39" stop-opacity="0" />
      </linearGradient>
    </defs>
    <path fill="#0d1c39" d="M0 0h360v144H0z" />
    <path fill="url(#sky)" d="M0 0h360v144H0z" />
    <circle cx="308" cy="41" r="69" fill="url(#moonlight)" />
    <circle cx="308" cy="41" r="18" fill="#ffefcb" />
    <g fill="white">
      <circle cx="181" cy="53" r="1.2" />
      <circle cx="268" cy="16" r="1" />
      <circle cx="340" cy="22" r=".9" />
      <circle cx="283" cy="61" r=".8" />
      <circle cx="212" cy="72" r=".9" />
      <path d="m207 18 1.4 4.6 4.6 1.4-4.6 1.4L207 30l-1.4-4.6L201 24l4.6-1.4z" />
      <path d="m250 31 1 3 3 1-3 1-1 3-1-3-3-1 3-1z" />
      <path d="m183 39 24-15 19 13 24-2" fill="none" stroke="white" opacity=".38" />
    </g>
    <path fill="#e3edff" opacity=".35" d="m114 94 64-12 22 3 41-14 41 15 25-5 26-13 27-4v39H114z" />
    <path fill="#253b6f" opacity=".61" d="m127 96 61-9 12 1 28-8 34 10 25 1 49-9 24-13v32H127z" />
    <path fill="#122957" d="M360 77q-13 6-25 6l-19 10-46 5h90zM99 83l63-5 28 8 45 13H99z" />
    <path fill="url(#sea)" d="M0 97q105-2 180 0t180-1v48H0z" />
    <path fill="none" stroke="#fff2c6" stroke-linecap="round" opacity=".72" d="M296 99h26m-11 3h-9m-9 3h18m-6 4h9m-20 4h11m3 5h4" />
    <path fill="none" stroke="white" stroke-linecap="round" opacity=".44" d="M215 103h17m-40 6h13m123-5h7m-98 13h22m16 4h8m-61 4h9" />
    <path fill="#0e2043" d="M233 95h52l-10 7h-33z" />
    <path fill="#fff9e9" d="M260 49v43h-24q16-16 24-43" />
    <path fill="#bad6ff" d="M263 59v33h17q-6-6-17-33" />
    <path fill="#f5b15f" d="M260 48v7l-11-3z" />
    <path fill="#102857" opacity=".7" d="M0 108q140 24 233 22t127-13v27H0z" />
    <path fill="url(#dusk)" d="M0 0h360v144H0z" />
  </svg>
</template>
