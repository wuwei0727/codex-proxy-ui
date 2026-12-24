<template>
  <svg class="hero-scene" viewBox="0 0 1600 600" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stop-color="var(--sky)" stop-opacity="0" />
        <stop offset=".55" stop-color="var(--sky)" />
        <stop offset=".95" stop-color="var(--haze)" />
      </linearGradient>
      <radialGradient id="light">
        <stop stop-color="var(--sun)" />
        <stop offset=".46" stop-color="var(--sun)" stop-opacity=".48" />
        <stop offset="1" stop-color="var(--sun)" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="ocean" x1="0" y1="0" x2=".9" y2=".35">
        <stop stop-color="var(--vp-c-bg)" />
        <stop offset=".44" stop-color="var(--shallow)" />
        <stop offset=".8" stop-color="var(--water)" />
        <stop offset="1" stop-color="var(--deep)" />
      </linearGradient>
      <linearGradient id="wave">
        <stop stop-color="var(--vp-c-bg)" />
        <stop offset=".57" stop-color="var(--foam)" />
        <stop offset="1" stop-color="var(--water)" />
      </linearGradient>
      <linearGradient id="royal" x1=".92" y1="1" x2=".4" y2=".15">
        <stop stop-color="#1737a6" />
        <stop offset=".46" stop-color="#3465ee" />
        <stop offset="1" stop-color="#77baff" />
      </linearGradient>
      <linearGradient id="linen" x1=".16" y1=".08" x2=".84" y2=".92">
        <stop stop-color="#ffd99b" />
        <stop offset=".3" stop-color="#fff" />
        <stop offset=".64" stop-color="#f4f9ff" />
        <stop offset="1" stop-color="#a7caff" />
      </linearGradient>
      <path id="star" d="M0 -12Q1 -1 11 0 1 1 0 12 -1 1 -11 0 -1 -1 0 -12" />
      <path id="gull" d="M-19 -5Q-7 -5 0 2Q4 -6 16 -10Q4 -4 1 6Q-8 -3 -19 -5" />
      <path id="swell" d="M0 0Q22 -4 39 -2L79 0 52 1Z" />
    </defs>

    <!-- 大幅背景向两侧延伸，窄屏裁掉留白，船帆和日月始终保持比例。 -->
    <path d="M-900 0H2500V480H-900Z" fill="url(#sky)" />
    <circle cx="1256" cy="231" r="235" fill="url(#light)" />
    <circle cx="1256" cy="231" r="105" fill="var(--sun)" />
    <g fill="var(--cloud)">
      <path d="M601 212q42-2 79-9 26-25 55-9 39-51 96-11 25-6 56 12l82 7z" opacity=".72" />
      <path d="M1332 200q72-3 110-16 34-22 52-17 59-76 135-15 36-13 93 10l145 15z" />
      <path d="M1184 271l133-15 72 6zM113 349l153-12 54 6zM672 257l131-14 58 6z" />
    </g>
    <g stroke="var(--star)" stroke-linecap="round">
      <path d="M749 382C800 101 1209 -19 1461 150" stroke-dasharray="2 9" opacity=".66" />
      <path d="m733 109 54-38 79 37 78-49 60 19m300 45 98-64 115 36 103-62" opacity=".44" />
    </g>
    <g class="constellation" fill="var(--star)">
      <use href="#star" x="866" y="108" style="animation-delay: -0.8s" />
      <use href="#star" x="1402" y="59" style="animation-delay: -2.4s" />
      <use href="#star" x="651" y="259" style="animation-delay: -4s" />
      <circle cx="733" cy="109" r="3" />
      <circle cx="787" cy="71" r="4" />
      <circle cx="944" cy="59" r="3" />
      <circle cx="1004" cy="78" r="2" />
      <circle cx="1304" cy="123" r="3" />
      <circle cx="1517" cy="95" r="4" />
      <circle cx="390" cy="62" r="2" />
      <circle cx="89" cy="286" r="2" />
    </g>
    <g class="flock" fill="var(--bird)">
      <use href="#gull" transform="translate(885 245) rotate(-10) scale(1.2)" />
      <use href="#gull" transform="translate(837 267) rotate(13) scale(.68)" style="animation-delay: -0.9s" />
      <use href="#gull" transform="translate(871 290) rotate(-9) scale(.52)" style="animation-delay: -2.1s" />
    </g>
    <use class="distant-gull" href="#gull" transform="translate(1326 124) rotate(14) scale(.7)" fill="var(--bird)" />

    <g fill="var(--ridge)">
      <path d="M-900 332 28 392 93 370 198 414 336 394 433 428 580 411 644 387 671 390 799 330 851 345 917 308 942 315 980 283 1056 361 1174 341 1283 366 1381 295 1417 309 1497 275 1556 322 1702 252 1896 354 2054 296 2500 409V481H-900Z" opacity=".25" />
      <path d="M-900 413 0 385 188 430 355 420 488 439 612 415 757 366 811 378 898 350 978 387 1128 369 1241 382 1295 353 1364 330 1412 347 1512 321 1617 291 1732 321 1803 303 1958 376 2500 265V478H-900Z" opacity=".4" />
      <path d="M435 448 633 420 718 394 761 399 837 384 937 417 1096 413 1254 395 1420 349 1446 357 1521 323 1594 352 1687 327 1793 359 1941 320 2500 385V478H435Z" opacity=".64" />
    </g>
    <g transform="translate(1456 309)">
      <path d="M-143 91l86-24 27-17 52-2 61-37 24 3 172-40 145 47V99Z" fill="var(--headland)" />
      <path d="m-55 71 26-20 49-2-30 9-23 19 10-15zM20 49 85 11l24 3-23 6-17 19z" fill="#8fbeff" opacity=".56" />
      <path d="M-11 49 -6-9H6L11 49Z" fill="#fff" />
      <path d="M-8 9H8L9 23H-9Z" fill="#f3754b" />
      <path d="M0-10H6L11 49H0Z" fill="#405faa" opacity=".32" />
      <path d="M-7-27H7V-8H-7Z" fill="#ffdb82" />
      <path d="M-12-24 0-35 12-24ZM-11-12H11V-7H-11ZM-4 48V37Q0 32 4 37V48" fill="#273f77" />
    </g>

    <path d="M-900 442C-116 380 82 470 580 428S1091 394 1259 392Q1443 392 1710 383L2500 383V600H-900Z" fill="url(#ocean)" />
    <g fill="var(--sun)">
      <path d="M1190 392h161l-107 4 82 3-169 4 137 3-73 4 137 2-158 5 66 2-163 5 151-18z" opacity=".78" />
      <use href="#swell" x="1226" y="434" />
      <use href="#swell" x="1197" y="446" />
      <use href="#star" x="1324" y="417" />
    </g>
    <path d="M-900 522Q-456 365 168 463T1062 446Q1370 412 1800 482T2500 479V600H-900Z" fill="url(#wave)" opacity=".62" />
    <path d="M-900 465C-133 347 68 637 847 473Q1189 426 1536 489T2500 414V600H-900Z" fill="url(#ocean)" opacity=".75" />

    <!-- 星津夜航的主帆沿风向弯曲，斜切圆环沿用组件库的品牌标记。 -->
    <g class="sailboat" transform="translate(1108 415)">
      <path d="M-26-317Q-116-214-200-34Q-115-60-35-35Q-59-152-26-317Z" fill="url(#linen)" />
      <path d="M-26-317Q-114-190-200-34Q-139-81-52-60Q-64-154-26-317Z" fill="white" opacity=".52" />
      <path d="M-200-34Q-117-78-48-63L-35-35Q-122-58-200-34Z" fill="#8daffb" opacity=".64" />
      <path d="M-14-341Q173-199 170-44Q100-81-16-24Q-57-176-14-341Z" fill="url(#royal)" />
      <path d="M-14-341Q101-206 126-58L170-44Q171-200-14-341Z" fill="#88d6ff" opacity=".43" />
      <path d="M-14-341Q-36-196-3-59 86-86 170-44Q87-80-16-24Q-57-176-14-341Z" fill="#1734b0" opacity=".76" />
      <path d="M-23-266Q39-224 104-204M-32-159Q30-142 155-129M-136-164Q-85-174-49-159M-180-78Q-85-106-45-85" stroke="white" opacity=".28" />
      <g transform="translate(44 -155) rotate(-8) scale(.27 .3) translate(-256 -256)" fill="white" stroke="white" stroke-linecap="round">
        <path d="M156 307A112 112 0 0 1 307 156M356 205A112 112 0 0 1 205 356" stroke-width="36" fill="none" />
        <path d="m407 105-119 153-183 149 124-157Z" />
      </g>
      <path d="M-15-349Q13-342 46-331Q30-331-15-328Z" fill="#ff9663" />
      <path d="M-16-29 62-26 116-5H-61Z" fill="#a2c0ff" />
      <path d="m-14-26 70 3 23 10-115-3z" fill="#28488f" />
      <path d="M-212-24Q-78-9 169-16L137 15-157 27Z" fill="#fff" />
      <path d="M-208-20Q-128 0 160-5L122 23-159 29Z" fill="#193678" />
      <path d="M-208-20Q-166 3 80 10L-164 25Z" fill="#4872df" />
    </g>
    <path class="wake" d="M645 493Q779 471 899 410L881 432 937 419 920 435Q985 423 1064 434T1259 423L1367 425Q1018 513 645 493Z" fill="var(--foam)" />
    <path d="M-900 452C-268 398 370 594 953 439C1051 416 1137 484 1493 419T2500 443V600H-900Z" fill="url(#ocean)" />
    <path d="M548 545Q960 426 1158 460T1772 446L1865 515Z" fill="url(#wave)" opacity=".6" />
    <path d="M-900 570 0 517Q267 435 554 494T1118 514Q1482 453 1800 508T2500 421V600H-900Z" fill="url(#wave)" />
    <g fill="var(--foam)">
      <path d="M660 446Q828 440 925 424L814 452Z M1075 445 1340 435 1184 448Z M1226 471 1546 439 1446 462Z" opacity=".82" />
      <use href="#swell" x="865" y="473" />
      <use href="#swell" x="1001" y="493" />
      <use href="#swell" x="1478" y="494" />
      <use href="#star" x="792" y="465" style="animation-delay: -0.9s" />
      <use href="#star" x="1205" y="488" style="animation-delay: -1.8s" />
      <use href="#star" x="1436" y="439" style="animation-delay: -2.7s" />
    </g>
    <path d="M-900 531Q-183 590 191 508T861 539T1536 510T2500 495V600H-900Z" fill="var(--vp-c-bg-soft)" />
  </svg>
</template>

<style scoped>
svg {
  position: absolute;
  bottom: 0;
  left: 50%;
  width: auto;
  max-width: none;
  height: 100%;
  overflow: visible;
  transform: translateX(-50%);
  pointer-events: none;
  --sky: #dbedff;
  --haze: #ffefdc;
  --sun: #ffda94;
  --cloud: #fffbf0;
  --star: #759ff5;
  --bird: #517fc7;
  --ridge: #548bea;
  --headland: #2c56ab;
  --shallow: #a9d9ff;
  --water: #598bfa;
  --deep: #3259da;
  --foam: #f2faff;
}

:global(.dark .hero-scene) {
  --sky: #192e61;
  --haze: #715886;
  --sun: #fff1c9;
  --cloud: #3a477b;
  --star: #d3e8ff;
  --bird: #ebf2ff;
  --ridge: #203e80;
  --headland: #0c2150;
  --shallow: #284676;
  --water: #234bac;
  --deep: #101f64;
  --foam: #8db5f1;
}

@media (prefers-reduced-motion: no-preference) {
  .flock {
    animation: glide 8s ease-in-out -3s infinite alternate;
  }

  .flock use {
    animation: lift 3.6s ease-in-out infinite alternate;
  }

  .distant-gull {
    --travel: -7px;
    animation: glide 10s ease-in-out -4s infinite alternate;
  }

  .sailboat {
    /* 以船身水线为支点，起伏和倾斜略微错开。 */
    transform-origin: 1108px 415px;
    animation:
      bob 3s ease-in-out infinite alternate,
      rock 3s ease-in-out -1s infinite alternate;
  }

  .wake {
    animation: drift 3s ease-in-out -0.5s infinite alternate;
  }

  .constellation {
    --twinkle-period: 4.8s;
  }

  use[href='#star'] {
    animation: twinkle var(--twinkle-period, 3.6s) ease-in-out infinite;
  }
}

@keyframes glide {
  to {
    translate: var(--travel, 16px) -4px;
  }
}

@keyframes lift {
  from {
    translate: 0 3px;
  }
  to {
    translate: 0 -3px;
  }
}

@keyframes bob {
  from {
    translate: 0 2px;
  }
  to {
    translate: 0 -4px;
  }
}

@keyframes rock {
  from {
    rotate: -0.5deg;
  }
  to {
    rotate: 0.5deg;
  }
}

@keyframes drift {
  to {
    translate: -8px -2px;
  }
}

@keyframes twinkle {
  0%,
  100% {
    opacity: 0.55;
  }
  36% {
    opacity: 1;
  }
  65% {
    opacity: 0.7;
  }
}

@media (max-width: 760px) {
  svg {
    height: clamp(254px, 71vw, 366px);
    transform: translateX(-69%);
  }
}
</style>
