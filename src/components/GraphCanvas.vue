<script setup>
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useCourseStore } from "@/stores/courses";
import { useUiStore } from "@/stores/ui";
import { getCourse, getFollowUps, getGraphCourses } from "@/services/courses";
import { computeGraphPositions } from "@/services/graphLayout";
import { STATUS_META } from "@/data/courses";

const emit = defineEmits(["open"]);

const courseStore = useCourseStore();
const ui = useUiStore();
const wrapperRef = ref(null);
const hoveredId = ref(null);

const courses = computed(() =>
  getGraphCourses(courseStore.courses, { major: ui.graphMajor, showPE: ui.showPE })
);
const positions = computed(() => computeGraphPositions(courses.value));
const visibleIds = computed(() => new Set(courses.value.map((c) => c.id)));
const hoveredCourse = computed(() =>
  hoveredId.value ? getCourse(courseStore.courses, hoveredId.value) : null
);

const relatedIds = computed(() => {
  const ids = new Set();
  const id = hoveredId.value;
  if (!id) return ids;
  ids.add(id);
  const course = getCourse(courseStore.courses, id);
  course?.prereqs.forEach((pid) => ids.add(pid));
  courses.value.forEach((c) => {
    if (c.prereqs.includes(id)) ids.add(c.id);
  });
  return ids;
});

const layerLabels = ["基础入门", "学科基石", "专业核心", "方向进阶", "前沿专题"];
const layerXs = [85, 270, 470, 670, 865];

const tooltip = computed(() => {
  const course = hoveredCourse.value;
  if (!course) return null;
  const preNames =
    course.prereqs
      .map((pid) => getCourse(courseStore.courses, pid)?.shortName)
      .filter(Boolean)
      .join("、") || "无";
  const nextNames =
    getFollowUps(courseStore.courses, course.id)
      .map((nc) => nc.shortName)
      .join("、") || "无";
  return { course, preNames, nextNames };
});

const nodes = computed(() =>
  courses.value
    .filter((c) => positions.value[c.id])
    .map((c) => {
      const p = positions.value[c.id];
      const q = ui.query.trim().toLowerCase();
      const matchSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.shortName.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.teacher.toLowerCase().includes(q);
      const dimByHover = hoveredId.value && !relatedIds.value.has(c.id);
      const opacity = (!matchSearch && !hoveredId.value) || dimByHover ? 0.24 : 1;

      let fill = "#ffffff";
      let stroke = "#475569";
      let strokeWidth = 2;
      let icon = "";
      let iconColor = "#334155";
      let pulseClass = "";
      let tag = null;

      if (ui.enhancedVisual) {
        if (c.status === "mastered") {
          fill = "#10b981";
          stroke = "#059669";
          icon = "✓";
          iconColor = "#ffffff";
        } else if (c.status === "in_progress") {
          fill = "#3b82f6";
          stroke = "#1d4ed8";
          icon = "学";
          iconColor = "#ffffff";
        } else if (c.status === "available") {
          fill = "#ffffff";
          stroke = "#3b82f6";
          strokeWidth = 2.8;
          icon = "选";
          iconColor = "#2563eb";
        } else if (c.status === "locked") {
          fill = "#e2e8f0";
          stroke = "#94a3b8";
          icon = "🔒";
          iconColor = "#475569";
        } else if (c.status === "recommended") {
          fill = "#f59e0b";
          stroke = "#d97706";
          icon = "★";
          iconColor = "#ffffff";
          pulseClass = "node-pulse-recommended";
          tag = {
            text: "推荐",
            x: 18,
            y: -28,
            width: 32,
            fill: "#fef3c7",
            stroke: "#f59e0b",
            color: "#b45309"
          };
        } else if (c.status === "failed") {
          fill = "#ef4444";
          stroke = "#b91c1c";
          icon = "!";
          iconColor = "#ffffff";
          pulseClass = "node-pulse-failed";
          tag = {
            text: "需巩固",
            x: 20,
            y: -28,
            width: 38,
            fill: "#fee2e2",
            stroke: "#ef4444",
            color: "#b91c1c"
          };
        }
      } else {
        stroke = "#475569";
        icon = c.status === "mastered" ? "✓" : "";
        iconColor = "#334155";
      }

      return {
        id: c.id,
        x: p.x,
        y: p.y,
        opacity,
        located: ui.locatedCourseId === c.id,
        fill,
        stroke,
        strokeWidth,
        icon,
        iconColor,
        pulseClass,
        tag,
        name: c.name,
        shortName: c.shortName,
        nature: c.isPE ? "体育" : c.category === "required" ? "必修" : "选修",
        statusShort: STATUS_META[c.status].short
      };
    })
);

const edges = computed(() => {
  const result = [];
  courses.value.forEach((target) => {
    const tp = positions.value[target.id];
    if (!tp) return;
    target.prereqs.forEach((srcId) => {
      if (!visibleIds.value.has(srcId)) return;
      const sp = positions.value[srcId];
      if (!sp) return;
      const dx = tp.x - sp.x;
      const x1 = sp.x + 28;
      const y1 = sp.y;
      const x2 = tp.x - 31;
      const y2 = tp.y;
      const c1x = x1 + dx * 0.36;
      const c2x = x2 - dx * 0.36;

      const isHoverEdge = hoveredId.value && (srcId === hoveredId.value || target.id === hoveredId.value);

      let stroke = "#94a3b8";
      let marker = "arrow-normal";
      let width = 1.6;
      let animated = false;

      if (isHoverEdge) {
        stroke = "#2563eb";
        marker = "arrow-blue";
        width = 2.6;
      } else if (ui.enhancedVisual && target.status === "recommended") {
        stroke = "#f59e0b";
        marker = "arrow-amber";
        width = 2.4;
        animated = true;
      } else if (ui.enhancedVisual && target.status === "failed") {
        stroke = "#ef4444";
        marker = "arrow-red";
        width = 2.4;
        animated = true;
      }

      result.push({
        key: `${srcId}-${target.id}`,
        srcId,
        targetId: target.id,
        d: `M ${x1} ${y1} C ${c1x} ${y1}, ${c2x} ${y2}, ${x2} ${y2}`,
        stroke,
        marker,
        width,
        animated,
        opacity: hoveredId.value && !isHoverEdge ? 0.16 : 0.9
      });
    });
  });
  return result;
});

const dragging = ref(false);
let startX = 0;
let startY = 0;

function onPointerDown(event) {
  if (event.target.closest?.(".graph-node")) return;
  if (event.button !== 0) return;
  dragging.value = true;
  startX = event.clientX - ui.graphPan.x;
  startY = event.clientY - ui.graphPan.y;
  event.currentTarget.setPointerCapture?.(event.pointerId);
}
function onPointerMove(event) {
  if (!dragging.value) return;
  ui.graphPan = { x: event.clientX - startX, y: event.clientY - startY };
}
function stopDrag() {
  dragging.value = false;
}

async function centerOn(courseId) {
  await nextTick();
  const point = positions.value[courseId];
  const rect = wrapperRef.value?.getBoundingClientRect();
  if (!point || !rect) return;
  ui.graphPan = { x: rect.width / 2 - point.x * ui.graphZoom, y: rect.height / 2 - point.y * ui.graphZoom };
}

watch(
  () => ui.locatedCourseId,
  (id) => {
    if (id) centerOn(id);
  }
);

onMounted(() => {
  if (ui.locatedCourseId) centerOn(ui.locatedCourseId);
});

function resetView() {
  const rect = wrapperRef.value?.getBoundingClientRect();
  const width = rect?.width || 960;
  ui.graphZoom = Math.min(1, Math.max(0.55, (width - 32) / 920));
  ui.graphPan = { x: 16, y: 10 };
  ui.locatedCourseId = null;
}

defineExpose({ resetView });
</script>

<template>
  <div ref="wrapperRef" class="relative h-[680px] bg-slate-50/40 overflow-hidden">
    <svg
      class="w-full h-full graph-canvas"
      role="img"
      aria-label="课程知识图谱"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="stopDrag"
      @pointercancel="stopDrag"
      @lostpointercapture="stopDrag"
    >
      <defs>
        <marker
          id="arrow-normal"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8" />
        </marker>
        <marker
          id="arrow-amber"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
        </marker>
        <marker
          id="arrow-red"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
        </marker>
        <marker
          id="arrow-blue"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563eb" />
        </marker>
      </defs>

      <g :transform="`translate(${ui.graphPan.x},${ui.graphPan.y}) scale(${ui.graphZoom})`">
        <text
          v-for="(label, index) in layerLabels"
          :key="label"
          :x="layerXs[index]"
          y="28"
          text-anchor="middle"
          fill="#94a3b8"
          font-size="11"
          font-weight="600"
        >
          {{ label }}
        </text>

        <template v-if="ui.showPE">
          <line x1="35" y1="542" x2="920" y2="542" stroke="#e2e8f0" stroke-dasharray="5 5" />
          <text x="45" y="560" fill="#94a3b8" font-size="10.5" font-weight="600">体育课程路径</text>
        </template>

        <path
          v-for="edge in edges"
          :key="edge.key"
          :d="edge.d"
          fill="none"
          :stroke="edge.stroke"
          :stroke-width="edge.width"
          :marker-end="`url(#${edge.marker})`"
          :opacity="edge.opacity"
          :class="{ 'edge-animated': edge.animated }"
        />

        <g
          v-for="node in nodes"
          :key="node.id"
          class="graph-node cursor-pointer"
          role="button"
          tabindex="0"
          :aria-label="node.name"
          :transform="`translate(${node.x},${node.y})`"
          :opacity="node.opacity"
          @click.stop="emit('open', node.id)"
          @keydown.enter.prevent="emit('open', node.id)"
          @keydown.space.prevent="emit('open', node.id)"
          @mouseenter="hoveredId = node.id"
          @mouseleave="hoveredId = null"
          @focus="hoveredId = node.id"
          @blur="hoveredId = null"
        >
          <circle v-if="node.located" r="34" fill="none" stroke="#2563eb" class="locate-ripple" />
          <circle
            r="24"
            :fill="node.fill"
            :stroke="node.stroke"
            :stroke-width="node.strokeWidth"
            :class="node.pulseClass"
          />
          <text y="5" text-anchor="middle" :fill="node.iconColor" font-size="14" font-weight="700">
            {{ node.icon }}
          </text>
          <g v-if="node.tag" :transform="`translate(${node.tag.x},${node.tag.y})`">
            <rect
              :x="-node.tag.width / 2"
              y="-9"
              :width="node.tag.width"
              height="16"
              rx="8"
              :fill="node.tag.fill"
              :stroke="node.tag.stroke"
              stroke-width="1"
            ></rect>
            <text x="1" y="2" text-anchor="middle" :fill="node.tag.color" font-size="9.5" font-weight="700">
              {{ node.tag.text }}
            </text>
          </g>
          <text y="40" text-anchor="middle" fill="#0f172a" font-size="12" font-weight="700">
            {{ node.shortName }}
          </text>
          <text y="54" text-anchor="middle" fill="#64748b" font-size="10">
            {{ node.nature }} · {{ node.statusShort }}
          </text>
        </g>
      </g>
    </svg>

    <div
      v-if="tooltip"
      class="pointer-events-none absolute bottom-3 left-3 bg-white/95 backdrop-blur border border-slate-200 shadow-md rounded-xl px-3.5 py-2 text-xs text-slate-700"
    >
      <span class="font-bold text-slate-900">{{ tooltip.course.name }}</span> ·
      {{ STATUS_META[tooltip.course.status].label }} ｜ 先修：{{ tooltip.preNames }} ｜ 后续：{{
        tooltip.nextNames
      }}
    </div>
  </div>
</template>
