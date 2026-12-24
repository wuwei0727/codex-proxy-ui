interface Pose {
  x: number
  y: number
  rotation: number
  scale: number
}

type Ease = (t: number) => number
interface Cue {
  at: number
  duration: number
  to: Partial<Pose>
  ease: Ease
}

interface Motion {
  root: Cue[]
  glyph: Cue[]
}

export interface Reaction {
  enter: Motion
  leave: Motion
}

export const rest: Pose = { x: 0, y: 0, rotation: 0, scale: 1 }

const cubicIn = (t: number) => t ** 3
const cubicOut = (t: number) => 1 - (1 - t) ** 3
const quartOut = (t: number) => 1 - (1 - t) ** 4
function cubicInOut(t: number) {
  return t < 0.5
    ? 4 * t ** 3
    : 1 - 4 * (1 - t) ** 3
}
function quadInOut(t: number) {
  return t < 0.5
    ? 2 * t ** 2
    : 1 - 2 * (1 - t) ** 2
}
const back = (overshoot: number): Ease => t => 1 + (overshoot + 1) * (t - 1) ** 3 + overshoot * (t - 1) ** 2

function cue(at: number, duration: number, to: Partial<Pose>, ease = cubicOut): Cue {
  return { at, duration, to, ease }
}

// 以毫秒记录外层和图形各自的起点。品牌图标的回弹会在下压结束前接手。
export const brand: Reaction = {
  enter: {
    root: [
      cue(0, 90, { scale: 0.965 }, cubicIn),
      cue(90, 180, { scale: 1 }, back(2.4)),
    ],
    glyph: [
      cue(0, 90, { y: 1, scale: 0.92 }, cubicIn),
      cue(80, 220, { y: -1.5, rotation: -5, scale: 1.28 }, back(3)),
      cue(300, 130, { x: 1, rotation: 4, scale: 1.2 }, quadInOut),
      cue(430, 110, { x: -0.5, rotation: -2, scale: 1.24 }, quadInOut),
    ],
  },
  leave: {
    root: [
      cue(0, 140, { scale: 0.985 }, cubicIn),
      cue(120, 200, rest, back(1.7)),
    ],
    glyph: [
      cue(0, 140, {
        x: 0.35,
        y: -0.5,
        rotation: 1,
        scale: 1.08,
      }, cubicIn),
      cue(120, 200, rest, back(1.8)),
    ],
  },
}

const settle = {
  root: [
    cue(20, 220, rest, quartOut),
  ],
  glyph: [
    cue(0, 240, rest, back(1.7)),
  ],
}

export const reactions: Reaction[] = [
  {
    enter: {
      root: [
        cue(0, 220, { y: -3, scale: 1.055 }),
      ],
      glyph: [
        cue(20, 260, { y: -0.5, rotation: -4, scale: 1.13 }, back(2.1)),
      ],
    },
    leave: {
      ...settle,
      glyph: [
        cue(0, 240, rest, back(1.6)),
      ],
    },
  },
  {
    enter: {
      root: [
        cue(0, 200, { y: -1, scale: 1.025 }),
      ],
      glyph: [
        cue(0, 130, { x: -2.5, rotation: -7 }),
        cue(130, 170, { x: 2.5, rotation: 7 }, cubicInOut),
        cue(300, 160, { x: 1, rotation: 3, scale: 1.06 }, back(1.7)),
      ],
    },
    leave: settle,
  },
  {
    enter: {
      root: [
        cue(0, 90, { y: 1, scale: 0.965 }, cubicIn),
        cue(90, 170, { y: -3, scale: 1.055 }, back(2.2)),
      ],
      glyph: [
        cue(0, 90, { y: 1.5, scale: 0.92 }, cubicIn),
        cue(90, 190, { y: -2, scale: 1.12 }, back(2.4)),
      ],
    },
    leave: {
      root: [
        cue(0, 100, { y: 0.5, scale: 0.985 }, cubicIn),
        cue(100, 170, rest, back(1.8)),
      ],
      glyph: [
        cue(0, 100, { y: 0.75, scale: 0.97 }, cubicIn),
        cue(100, 180, rest, back(1.9)),
      ],
    },
  },
  {
    enter: {
      root: [
        cue(0, 140, {
          x: -1.5,
          y: -1.5,
          rotation: -4,
          scale: 1.035,
        }),
        cue(140, 150, { x: 1, y: -1, rotation: 2 }, cubicInOut),
      ],
      glyph: [
        cue(0, 140, { x: 2, rotation: 8 }),
        cue(140, 150, { x: -1, rotation: -5 }, cubicInOut),
      ],
    },
    leave: {
      root: [
        cue(0, 230, rest, back(1.6)),
      ],
      glyph: [
        cue(20, 210, rest, back(1.8)),
      ],
    },
  },
  {
    enter: {
      root: [
        cue(0, 180, { y: -1.5, scale: 1.025 }),
      ],
      glyph: [
        cue(0, 130, { x: 2.5, y: -2, rotation: 5 }),
        cue(130, 150, { x: -2, y: -0.5, rotation: -5 }),
        cue(280, 180, {
          x: 0.75,
          y: -1,
          rotation: 2,
          scale: 1.08,
        }, back(1.8)),
      ],
    },
    leave: settle,
  },
]

export function createTrack(cues: Cue[], initial: Pose) {
  let index = 0
  let from = initial
  let pose = initial
  return (elapsed: number) => {
    // 同一帧内先算出前一段的实际位置，再用它作为下一段的起点，兼顾重叠和掉帧。
    while (index < cues.length) {
      const { at, duration, to, ease } = cues[index]!
      if (elapsed < at)
        break
      const progress = ease(Math.min(1, (elapsed - at) / duration))
      const mix = (start: number, end = start) => Math.round((start + (end - start) * progress) * 10000) / 10000
      pose = {
        x: mix(from.x, to.x),
        y: mix(from.y, to.y),
        rotation: mix(from.rotation, to.rotation),
        scale: mix(from.scale, to.scale),
      }
      if (elapsed < at + duration && (!cues[index + 1] || elapsed < cues[index + 1]!.at))
        break
      from = pose
      index++
    }
    return { pose, done: index === cues.length }
  }
}
