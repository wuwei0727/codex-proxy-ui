<script setup lang="ts">
import type { ThemeColorPresetId } from '@codex-proxy/ui/theme'
import { zhHans } from '@codex-proxy/ui/locale'
import { themeColorPresets } from '@codex-proxy/ui/theme'
import { Check } from '@lucide/vue'

const color = defineModel<ThemeColorPresetId>({ required: true })
</script>

<template>
  <fieldset class="scenes">
    <legend class="sr-only">
      预览配色
    </legend>
    <label v-for="{ id, seed } in themeColorPresets" :key="id" :for="`preview-${id}`" class="scene" :style="{ '--accent': seed }">
      <input :id="`preview-${id}`" v-model="color" type="radio" :value="id" name="preview-color" class="sr-only">
      <span class="landscape">
        <span class="swatch" :class="id">
          <svg viewBox="0 0 300 130" fill="none" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false">
            <g v-if="id === 'relay-blue'">
              <circle cx="228" cy="59" r="29" fill="#fff0c2" />
              <path d="m130 38 28-18 22 10 19-13" stroke="#7795d7" />
              <path d="M0 100 72 88 145 95 232 79 258 86 300 62V130H0Z" fill="#3758ab" />
              <path d="M0 96Q66 112 174 93T300 93V130H0Z" fill="#406ff0" />
              <path d="M207 32Q197 70 204 88Q188 82 168 89ZM161 91H244L229 99H179Z" fill="#fff" />
              <path d="M211 29Q235 54 238 84Q226 81 207 88Q200 69 211 29Z" fill="#74b5ff" />
              <path d="M0 100Q58 87 175 100T300 99V130H0Z" fill="#203d89" />
              <path d="M0 110Q92 134 221 113L300 105V130H0Z" fill="#162c63" />
              <path d="m113 105 61-2-25 4zM176 111l45-3-29 5zM180 23l1.5 5.5L187 30l-5.5 1.5L180 37l-1.5-5.5L173 30l5.5-1.5z" fill="#fff" />
              <g fill="#effbff">
                <circle cx="130" cy="38" r="1.5" />
                <circle cx="158" cy="20" r="2" />
                <circle cx="273" cy="30" r="1.5" />
                <circle cx="199" cy="17" r="1.5" />
              </g>
            </g>
            <g v-else-if="id === 'deep-teal'">
              <circle cx="177" cy="45" r="19" fill="#d99474" />
              <path fill="#c6d3ce" d="m0 87 64-27 38 9 31-14 14 2 24-9 31 13 31-27 25 12 42-30v86H0Z" />
              <path fill="#94aaa6" d="M6 88 100 75 135 61 160 77 195 69 242 29 273 68 300 36V92Z" />
              <path fill="#5e7975" d="m115 93 53-7 34-12 17 9 16-13 9-1 43-42 13 24v46Z" />
              <path fill="#354e4c" d="m181 97 33-9 13 2 30-16 17 2 26-31v60zM0 93l46 9 14 7 60 8-48 1-72 12Z" />
              <path d="m99 97 52 1m45 8 79-3m-107 7 51-1m43 5 33-1" stroke="#98b1ac" />
              <path fill="#213731" d="M118 100q18 4 39 0l-7 5h-25z" />
              <path d="m145 100-3-5-5 5m5-3 10 10M32 104l-7-39m5 24L15 76m12 2 10-12m6 39 6-27m-5 20-6-12" stroke="#253934" stroke-width="2" stroke-linecap="round" />
            </g>
            <g v-else-if="id === 'signal-violet'">
              <circle cx="217" cy="42" r="24" fill="#ed9da8" />
              <path d="M0 117 300 68V130H0Z" fill="#eab9be" />
              <path d="M111 130V92L300 52V130Z" fill="#fff6ea" />
              <path d="M0 130V89L300 72V130Z" fill="#eac5ca" />
              <path fill="#ce8697" d="M102 130V68l38 8v54zm54 0V78l24 4v48zm35 0V85l18 3v42zm26 0V88l10 2v40z" />
              <path d="M102 130V68L0 44V130Z" fill="#ebb0bb" />
              <path d="M102 68 117 59 0 34V44Z" fill="#fdede6" />
              <path d="M102 68 117 59V130H102ZM140 76 156 69V130H140ZM180 82 191 77V130H180ZM209 88 217 84V130H209Z" fill="#915d72" />
              <path d="M300 38 232 58V130H300Z" fill="#ffefe7" />
              <path d="M242 130V94a32 32 0 0 1 64 0v36" fill="#bb748a" />
              <path d="M253 130V98a30 30 0 0 1 61 0v32" fill="#f7c7bc" />
            </g>
            <g v-else>
              <circle cx="240" cy="32" r="20" fill="#edac67" />
              <path d="M0 110 92 104 300 85V130H0Z" fill="#f0c287" />
              <path d="M122 111V75H291V111Z" fill="#953832" />
              <path d="M130 83H283V111H130Z" fill="#c9573c" />
              <path d="M148 85H178V111H148ZM191 85H222V111H191ZM235 85H265V111H235Z" fill="#7b3028" />
              <path d="M104 68Q133 76 173 32H233Q264 68 300 64V81H128Z" fill="#713d26" />
              <path d="M94 61Q133 76 171 31H235Q262 65 300 58V69Q181 85 94 61Z" fill="#cf8432" />
              <path d="M94 61Q133 75 171 31H235Q263 65 300 58M135 70Q158 67 183 32M168 74 196 32M207 75 207 32M249 74 220 32M277 71Q243 53 232 32" stroke="#f6c566" stroke-width="3" />
              <path d="M166 29H240" stroke="#954524" stroke-width="5" />
              <path d="M76 130V111H300V130Z" fill="#a2432f" />
              <path d="M57 130V122H300V130Z" fill="#7f342b" />
              <path d="M0 128 102 107H300V111H106Z" fill="#ffda84" />
            </g>
          </svg>
          <span v-if="id === color" class="check">
            <Check :size="11" :stroke-width="3" aria-hidden="true" />
          </span>
        </span>
        <span>{{ zhHans.theme[id].label }}</span>
      </span>
    </label>
  </fieldset>
</template>

<style scoped>
.scenes {
  display: flex;
  margin: 0 0 0 auto;
  padding: 0;
  min-width: 0;
  gap: 4px;
  border: 0;
}

.scene {
  cursor: pointer;
}

.landscape {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 7px 12px;
  border-radius: 12px;
  color: var(--vp-c-text-2);
  font-weight: 550;
  font-size: 14px;
  white-space: nowrap;
  transition: background-color var(--z-motion-fast) var(--z-ease-standard);
}

.swatch {
  position: relative;
  display: block;
  width: 42px;
  height: 26px;
}

.swatch > svg {
  width: 100%;
  height: 100%;
  border-radius: 7px;
  background: var(--sky);
}

.relay-blue {
  --sky: linear-gradient(165deg, #101a38, #23479e 74%, #5e93ee);
}

.deep-teal {
  --sky: linear-gradient(#e2eae5, #f6f6ee 65%);
}

.signal-violet {
  --sky: linear-gradient(150deg, #fbe6e6, #ffeedd);
}

.graphite {
  --sky: linear-gradient(150deg, #fbe5c5, #fff6dd);
}

.check {
  position: absolute;
  bottom: -3px;
  right: -3px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  width: 15px;
  height: 15px;
  background: var(--accent);
  box-shadow: 0 0 0 2px var(--vp-c-bg);
  color: white;
}

.scene:hover .landscape,
.scene input:checked + .landscape {
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
}

.scene input:focus-visible + .landscape {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}

@media (max-width: 1080px) {
  .landscape {
    gap: 7px;
    padding-inline: 7px;
    font-size: 13px;
  }

  .swatch {
    width: 34px;
    height: 23px;
  }
}

@media (max-width: 899px) {
  .scenes {
    order: 1;
    width: 100%;
    justify-content: space-between;
  }
}

@media (max-width: 540px) {
  .scene {
    flex: 1;
  }

  .landscape {
    flex-direction: column;
    padding: 7px 0;
    font-size: 12px;
    line-height: 1.4;
  }
}
</style>
