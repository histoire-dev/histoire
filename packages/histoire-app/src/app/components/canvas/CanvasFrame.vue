<script setup lang="ts">
import type { HistoireCatalogVariant } from '@histoire/sdk'
import type { CanvasRect } from './pan/usePanZoom.js'
import { BuiltinIcon, HstButton, HstPulsatingDisc, useLoadingDelay } from '@histoire/controls/vue'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useCanvasFrameBackground, useCanvasFrames, useCanvasStore } from '../../composables/canvas-settings.js'
import { useContextMenu } from '../../composables/context-menu.js'
import { getBackgroundStyle } from '../../util/background.js'
import { useFrameActions } from '../../util/frame-actions.js'
import PixelGrid from '../base/PixelGrid.vue'
import { useWorkbenchTestsModel } from '../panes/tests/model.js'
import { getActiveCanvasTool } from './active-tool.js'

import CanvasLoadingIndicator from './CanvasLoadingIndicator.vue'
import CanvasReplicaPreview from './CanvasReplicaPreview.vue'
import { useFrameBadges } from './frame-badges.js'
import { CANVAS_FRAME_LABEL_HEIGHT, type CanvasFrameLayout } from './frame-layout.js'
import { isFrameMenuShortcut, openFrameMenu } from './frame-menu.js'
import FramePaddingAligners from './FramePaddingAligners.vue'
import { useFrameSnapshot } from './snapshots/useFrameSnapshot.js'

const props = defineProps<{
  /** Complete canvas target and logical bounds. */
  frame: CanvasFrameLayout
  /** Single uses a scaled native document without camera positioning or frame labels. */
  presentation?: 'frame' | 'single'
  /** Complete chrome and preview geometry at selection's candidate zoom. */
  fitBounds?: (zoom: number) => CanvasRect
  /** Collected variant display metadata. */
  variant: HistoireCatalogVariant
  /** Live-budget admission; placeholders preserve target and layout. */
  live: boolean
  /** Canonical selection changes chrome and inspector, never runtime ownership. */
  selected: boolean
  /** Absolute configured source base. */
  previewBase: string
  /** Preview logical dimensions before canvas scaling. */
  width: number
  height: number
  /** Story-declared gutter around the variant, in logical pixels. */
  padding?: number
  /** Story declares the variant size, so the document gets it instead of viewport settings. */
  fixedSize?: boolean
  /** Known collection failure keeps existing preview visible but inactive. */
  stale?: boolean
  /** Exact search match highlight. */
  highlighted?: boolean
  /** Active-query nonmatches dim without disabling native frame interaction. */
  dimmed?: boolean
  /** Suspend native frame input while its resize grip owns the pointer. */
  dragging?: boolean
}>()
const emit = defineEmits<{ select: [variantId: string], contextmenu: [event: MouseEvent | KeyboardEvent, frame: CanvasFrameLayout] }>()
const canvas = useCanvasStore()
const registry = useCanvasFrames()
const menu = useContextMenu()
const tests = useWorkbenchTestsModel()
const frameActions = useFrameActions()
const test = computed(() => tests?.rows.value.find(row => row.target.storyId === props.frame.storyId && row.target.variantId === props.frame.variantId))
/** Plugin badges of this frame's header. */
const badges = useFrameBadges(() => ({ key: props.frame.id, target: { storyId: props.frame.storyId, variantId: props.frame.variantId } }))
const replica = ref<InstanceType<typeof CanvasReplicaPreview>>()
const status = ref<'loading' | 'ready' | 'error'>('loading')
const loadingVisible = useLoadingDelay(() => props.live && status.value === 'loading', () => props.frame.id)
const testRunningVisible = useLoadingDelay(() => !!test.value?.running, () => props.frame.id)
const error = ref<unknown>()
const single = computed(() => props.presentation === 'single')
// Visible frames own the snapshot across admission, so panning never starts a runtime.
const snapshotDocument = useFrameSnapshot({
  canvas,
  target: () => props.frame,
  single,
  previewBase: () => props.previewBase,
  container: () => replica.value?.container,
  ready: computed(() => props.live && status.value === 'ready'),
})
watch(() => props.live, (live) => {
  if (!live) {
    updateStatus('loading')
  }
})
/** Snapshots need the title row to tell they aren't live yet; Single has none. */
const showSnapshot = computed(() => !!snapshotDocument.value && !single.value)
/** Keep the visible indicator and the frame button's description in sync. */
const indicator = computed(() => {
  const row = test.value
  if (status.value === 'error') {
    return { icon: 'error-filled', color: 'htw:text-danger', label: 'Variant failed to load' }
  }
  if (testRunningVisible.value || (showSnapshot.value && loadingVisible.value)) {
    return { icon: null, color: 'htw:text-muted', label: row?.running ? 'Running tests' : 'Loading variant' }
  }
  if (row?.failed || row?.error) {
    return { icon: 'error-filled', color: 'htw:text-danger', label: row.error ? 'Test run failed. See Tests for details.' : 'Tests failed. See Tests for details.' }
  }
  if (row?.stale) {
    return { icon: 'warning-alt-filled', color: 'htw:text-warn', label: 'Test results outdated. Run tests again.' }
  }
  if (row?.summary) {
    const { passed, skipped } = row.summary
    if (!passed && !skipped) {
      return null
    }
    return { icon: 'checkmark-filled', color: 'htw:text-accent', label: `Tests completed. ${passed} passed, ${skipped} skipped.` }
  }
  return props.variant.hasTests ? { icon: 'subtract', color: 'htw:text-muted', label: 'Tests not run' } : null
})
const scale = computed(() => canvas.effectiveZoom)
const padding = computed(() => props.padding ?? 0)
const position = computed(() => ({
  'left': single.value ? undefined : `${props.frame.x * canvas.effectiveZoom + canvas.panOffset.x}px`,
  'top': single.value ? undefined : `${props.frame.y * canvas.effectiveZoom + canvas.panOffset.y}px`,
  'width': `${(single.value ? props.width + padding.value * 2 : props.frame.width) * scale.value}px`,
  '--histoire-frame-label-height': `${CANVAS_FRAME_LABEL_HEIGHT}px`,
}))
const previewStyle = computed(() => ({ width: `${props.width}px`, height: `${props.height}px`, transform: `translate(${padding.value * scale.value}px, ${padding.value * scale.value}px) scale(${scale.value})` }))
const background = useCanvasFrameBackground(() => props.frame.id)
/** Grid can extend the card beyond the intrinsic sandbox. */
const bodyStyle = computed(() => ({ height: `${(props.frame.bodyHeight ?? (props.height + padding.value * 2)) * scale.value}px`, ...getBackgroundStyle(background.value) }))
const canSelect = computed(() => !props.stale)
let unregister = () => {}

/** Returns logical preview coordinates beneath frame title chrome. */
function previewRect() {
  return {
    x: props.frame.x + padding.value,
    y: props.frame.y + padding.value + (single.value ? 0 : CANVAS_FRAME_LABEL_HEIGHT / scale.value),
    width: props.width,
    height: props.height,
  }
}

/** Register placeholder geometry before passive document readiness. */
function register() {
  unregister()
  unregister = registry.registerFrame({ id: props.frame.id, storyId: props.frame.storyId, variantId: props.frame.variantId, fitBounds: props.fitBounds ? zoom => props.fitBounds?.(zoom) ?? props.frame : undefined, rect: previewRect() })
}
onMounted(register)
watch(() => props.frame.id, () => {
  // A retained Single document changes logical ownership before child selection.
  status.value = 'loading'
  error.value = undefined
  register()
}, { flush: 'sync' })
watch(() => [props.frame, props.width, props.height, padding.value, canvas.effectiveZoom], () => {
  const existing = registry.getFrame(props.frame.id)
  if (existing) existing.rect = previewRect()
})
watch(() => props.stale, (stale) => {
  const frame = registry.getFrame(props.frame.id)
  if (stale && frame) {
    frame.documentId = null
    frame.session = undefined
  }
})
onBeforeUnmount(() => unregister())

/** Frame failures keep retry local; passive errors never fail canonical controls. */
function updateStatus(value: typeof status.value, detail?: unknown) {
  status.value = value
  error.value = detail
}

/** All frame states use canonical selection while their admitted runtime stays mounted. */
function select() {
  if (canSelect.value) emit('select', props.variant.id)
}

/** Pan tool keeps frame bodies as drag surfaces; only the label selects on plain click. */
function selectFromBody() {
  if (getActiveCanvasTool(canvas) !== 'pan') select()
}

/** Native menu key opens same chrome menu as pointer context menu. */
function onKeyDown(event: KeyboardEvent) {
  if (isFrameMenuShortcut(event)) {
    openMenu(event)
  }
}

/** Frame action keeps label chrome, menu and shortcut on one remount path. */
const remountAction = computed(() => frameActions?.entries.get('remount'))
/** Label reserves room for Remount on every live frame, so badges never shift when it appears. */
const remountSlot = computed(() => props.live && !props.stale && !!remountAction.value)
const canRemount = computed(() => remountSlot.value && status.value === 'ready')
/** Each remount turns the icon once counterclockwise, following its arrows, from the button, menu or shortcut alike. */
const remounts = computed(() => registry.getFrame(props.frame.id)?.remounts ?? 0)
/** Keeps the button visible while it turns, e.g. after Remount all. */
const remounting = ref(false)
let remountingTimer: ReturnType<typeof setTimeout> | undefined
watch(remounts, () => {
  remounting.value = true
  clearTimeout(remountingTimer)
  remountingTimer = setTimeout(() => remounting.value = false, 600)
})
onBeforeUnmount(() => clearTimeout(remountingTimer))

/** Replay the variant's mount lifecycle, e.g. to watch an enter animation again. */
function remount() {
  if (remountAction.value) void frameActions?.run(remountAction.value, { storyId: props.frame.storyId, variantId: props.frame.variantId, frameKey: props.frame.id })
}

/** Captured menu target does not mutate URL variant selection. */
function openMenu(event: MouseEvent | KeyboardEvent) {
  if (props.stale) return
  openFrameMenu(menu, event, { storyId: props.frame.storyId, variantId: props.frame.variantId, frameKey: props.frame.id })
  emit('contextmenu', event, props.frame)
}
</script>

<template>
  <!-- Unscaled frame chrome owns selection; group state never restarts its runtime. -->
  <section class="histoire-canvas-frame htw:group/frame htw:absolute htw:min-w-0 htw:pointer-events-auto htw:data-[single=true]:relative htw:data-[single=true]:overflow-hidden htw:data-[single=true]:rounded-[7px] htw:data-[dimmed=true]:data-[selected=false]:opacity-35" :class="{ 'is-selected': selected }" :data-single="single" :data-selected="selected" :data-highlighted="highlighted ?? false" :data-dimmed="dimmed ?? false" :data-stale="stale ?? false" :style="position" :data-frame-id="frame.id" @contextmenu="openMenu">
    <button v-if="!single" type="button" class="histoire-frame-label htw:group/label htw:relative htw:box-border htw:w-full htw:min-w-0 htw:data-[remount=true]:pe-6 htw:h-(--histoire-frame-label-height) htw:flex htw:items-center htw:justify-between htw:gap-2 htw:m-0 htw:pt-0 htw:px-0 htw:pb-2 htw:border-0 htw:bg-transparent htw:text-muted htw:[font-family:inherit] htw:text-[13px] htw:leading-5 htw:text-left htw:cursor-pointer htw:group-data-[selected=false]/frame:group-data-[highlighted=false]/frame:enabled:hover:text-text htw:focus-visible:outline-2 htw:focus-visible:outline-solid htw:focus-visible:outline-accent htw:focus-visible:outline-offset-2 htw:disabled:opacity-45 htw:disabled:cursor-default htw:group-data-[selected=true]/frame:text-accent htw:group-data-[selected=true]/frame:font-bold htw:group-data-[highlighted=true]/frame:text-accent" data-canvas-overlay-occluder :data-remount="remountSlot" :aria-pressed="selected" :aria-description="indicator?.label" :disabled="!canSelect" @click="select" @keydown="onKeyDown">
      <span class="histoire-frame-title htw:flex-1 htw:min-w-0 htw:overflow-hidden htw:text-ellipsis htw:whitespace-nowrap" :title="variant.title">{{ variant.title }}</span><span v-for="badge in badges" :key="badge.id" class="histoire-frame-badge htw:flex-none htw:min-w-[18px] htw:h-[18px] htw:px-[5px] htw:box-border htw:inline-flex htw:items-center htw:justify-center htw:rounded-full htw:text-[11px] htw:font-semibold htw:leading-none htw:tabular-nums htw:data-[tone=neutral]:bg-chip htw:data-[tone=neutral]:text-muted htw:data-[tone=accent]:bg-accent-soft htw:data-[tone=accent]:text-accent-text htw:data-[tone=warning]:bg-warn/20 htw:data-[tone=warning]:text-warn htw:data-[tone=danger]:bg-danger-soft htw:data-[tone=danger]:text-danger-text" :data-tone="badge.tone" :title="badge.label"><span :aria-hidden="badge.label ? 'true' : undefined">{{ badge.text }}</span><span v-if="badge.label" class="htw:sr-only">{{ badge.label }}</span></span>
      <span v-if="indicator" aria-hidden="true" class="htw:flex htw:flex-none" :class="indicator.color" :title="indicator.label">
        <BuiltinIcon v-if="indicator.icon" :icon="indicator.icon" :size="16" />
        <HstPulsatingDisc v-else immediate :size="14" class="htw:mx-px" />
        <span class="htw:hidden htw:group-focus-visible/label:block htw:absolute htw:end-0 htw:top-full htw:z-10 htw:rounded-md htw:bg-surface htw:px-2 htw:py-1 htw:text-body htw:text-xs htw:font-normal htw:shadow-md htw:pointer-events-none">{{ indicator.label }}</span>
      </span>
    </button>
    <!-- Wrapped so the label stays the frame's only direct button child. -->
    <span v-if="!single && canRemount" class="htw:absolute htw:top-0 htw:end-0 htw:flex" data-canvas-overlay-occluder>
      <button type="button" class="histoire-frame-remount htw:flex-none htw:box-border htw:h-(--histoire-frame-label-height) htw:flex htw:items-center htw:m-0 htw:pt-0 htw:px-0.5 htw:pb-2 htw:border-0 htw:bg-transparent htw:text-muted htw:cursor-pointer htw:opacity-0 htw:group-hover/frame:opacity-100 htw:group-data-[selected=true]/frame:opacity-100 htw:focus-visible:opacity-100 htw:data-[remounting=true]:opacity-100 htw:data-[remounting=true]:text-accent htw:hover:text-accent htw:focus-visible:outline-2 htw:focus-visible:outline-solid htw:focus-visible:outline-accent htw:focus-visible:outline-offset-2" :aria-label="`Remount ${variant.title}`" title="Remount" :data-remounting="remounting" @click="remount">
        <BuiltinIcon icon="renew" :size="14" class="htw:transition-transform htw:duration-500 htw:ease-out htw:motion-reduce:transition-none" :style="{ transform: `rotate(${remounts * -360}deg)` }" />
      </button>
    </span>
    <div class="htw:relative htw:w-full htw:overflow-hidden htw:border htw:border-solid htw:border-border htw:rounded-[7px] htw:bg-white htw:group-data-[single=true]/frame:border-0 htw:group-data-[selected=true]/frame:border-accent htw:group-data-[highlighted=true]/frame:border-accent htw:group-data-[selected=true]/frame:after:content-[''] htw:after:hidden htw:group-data-[selected=true]/frame:after:block htw:after:absolute htw:after:inset-0 htw:after:rounded-[inherit] htw:after:pointer-events-none htw:after:z-[3] htw:after:shadow-[inset_0_0_0_1px_var(--histoire-accent)] htw:group-data-[single=true]/frame:after:shadow-[inset_0_0_0_1px_var(--histoire-border)]" data-test-id="responsive-preview-bg" :style="bodyStyle" @click="selectFromBody">
      <div class="histoire-frame-content htw:origin-top-left htw:group-data-[dimmed=true]/frame:group-data-[selected=true]/frame:opacity-35 htw:group-data-[stale=true]/frame:opacity-40 htw:group-data-[stale=true]/frame:pointer-events-none" :style="previewStyle" :aria-busy="status !== 'ready'" :inert="status !== 'ready' || stale ? true : undefined">
        <CanvasReplicaPreview v-if="live" ref="replica" :interactive="!dragging" :frame-id="frame.id" :story-id="frame.storyId" :variant-id="frame.variantId" :preview-base="previewBase" :viewport="single ? { width, height } : undefined" :declared-size="fixedSize ? { width, height } : undefined" @status="updateStatus" />
        <!-- Script-less copy of the last rendering; same origin only so fonts and assets load. -->
        <iframe v-if="snapshotDocument" class="htw:absolute htw:inset-0 htw:w-full htw:h-full htw:border-0 htw:[color-scheme:normal] htw:pointer-events-none" :srcdoc="snapshotDocument" sandbox="allow-same-origin" tabindex="-1" aria-hidden="true" />
      </div>
      <PixelGrid v-if="status === 'ready' || showSnapshot" :zoom="scale" :bounds="{ width, height }" :padding="padding" />
      <FramePaddingAligners v-if="padding > 0" :width="width * scale" :height="height * scale" :padding="padding * scale" :background="background" />
      <div v-if="!live && !showSnapshot" class="htw:absolute htw:inset-0 htw:flex htw:flex-col htw:items-center htw:justify-center htw:gap-3 htw:p-4 htw:text-[12px] htw:text-center htw:text-muted htw:bg-input">
        {{ variant.title }}
      </div>
      <div v-else-if="loadingVisible && !showSnapshot" class="htw:absolute htw:inset-0 htw:flex htw:flex-col htw:items-center htw:justify-center htw:gap-3 htw:p-4 htw:text-[12px] htw:text-center htw:text-muted htw:bg-input" role="status" aria-label="Loading variant">
        <CanvasLoadingIndicator />
      </div>
      <div v-else-if="status === 'error'" class="htw:absolute htw:inset-0 htw:flex htw:flex-col htw:items-center htw:justify-center htw:gap-3 htw:p-4 htw:text-[12px] htw:text-center htw:z-[2] htw:text-danger htw:bg-danger-soft" role="alert">
        <span>{{ error instanceof Error ? error.message : 'Variant unavailable' }}</span><HstButton class="htw:py-1 htw:px-2.5 htw:text-inherit" color="default" @click.stop="replica?.retry()">
          Retry
        </HstButton>
      </div>
      <!-- Ready replicas keep direct pointer input; paused cards still activate canonical selection. -->
      <div v-if="!selected && (!live || status !== 'ready') && canSelect" class="histoire-frame-select htw:absolute htw:inset-0 htw:cursor-pointer" aria-hidden="true" />
    </div>
  </section>
</template>
