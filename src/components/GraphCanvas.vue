<script setup>
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useCourseStore } from "@/stores/courses";
import { useUserStore } from "@/stores/user";
import { useUiStore } from "@/stores/ui";
import { buildCurriculumGraph } from "@/services/courses";
import { computeCurriculumLayout } from "@/services/graphLayout";
import { PLAN_STATUS_META } from "@/data/plan";

const emit = defineEmits(["open"]);

const courseStore = useCourseStore();
const user = useUserStore();
const ui = useUiStore();
const wrapperRef = ref(null);
const hoveredId = ref(null);

const graph = computed(() => buildCurriculumGraph(courseStore.courses, user.major, courseStore.planStatus));
const layout = computed(() => computeCurriculumLayout(graph.value));

const statusStyle = {
  mastered: { fill: "#10b981", stroke: "#059669", icon: "✓", iconColor: "#ffffff" },
  in_progress: { fill: "#3b82f6", stroke: "#1d4ed8", icon: "学", iconColor: "#ffffff" },
  failed: { fill: "#ef4444", stroke: "#b91c1c", icon: "!", iconColor: "#ffffff" },
  pending: { fill: "#ffffff", stroke: "#cbd5e1", icon: "", iconColor: "#94a3b8" }
};

const edgeMap = computed(() => {
  const incoming = {};
  const outgoing = {};
  graph.value.edges.forEach((edge) => {
    (incoming[edge.to] ||= []).push(edge.from);
    (outgoing[edge.from] ||= []).push(edge.to);
  });
  return { incoming, outgoing };
});

const relatedIds = computed(() => {
  const ids = new Set();
  const id = hoveredId.value;
  if (!id) return ids;
  ids.add(id);
  (edgeMap.value.incoming[id] || []).forEach((from) => ids.add(from));
  (edgeMap.value.outgoing[id] || []).forEach((to) => ids.add(to));
  return ids;
});

const hoveredNode = computed(() => graph.value.items.find((item) => item.id === hoveredId.value) || null);

const tooltip = computed(() => {
  const node = hoveredNode.value;
  if (!node) return null;
  const pre = (edgeMap.value.incoming[node.id] || [])
    .map((id) => graph.value.items.find((item) => item.id === id)?.shortName)
    .filter(Boolean)
    .join("、");
  const next = (edgeMap.value.outgoing[node.id] || [])
    .map((id) => graph.value.items.find((item) => item.id === id)?.shortName)
    .filter(Boolean)
    .join("、");
  return { node, pre: pre || "无", next: next || "无" };
});

const nodes = computed(() => {
  const q = ui.query.trim().toLowerCase();
  return graph.value.items
    .map((item) => {
      const point = layout.value.positions[item.id];
      if (!point) return null;
      const style = statusStyle[item.status] || statusStyle.pending;
      const match = !q || item.name.toLowerCase().includes(q) || item.code.toLowerCase().includes(q);
      const dimByHover = hoveredId.value && !relatedIds.value.has(item.id);
      return {
        ...item,
        x: point.x,
        y: point.y,
        isGeneral: item.path === "general",
        radius: item.path === "general" ? 15 : 18,
        fill: style.fill,
        stroke: style.stroke,
        icon: style.icon,
        iconColor: style.iconColor,
        opacity: !match && !hoveredId.value ? 0.24 : dimByHover ? 0.24 : 1,
        located: ui.locatedNodeId === item.id
      };
    })
    .filter(Boolean);
});

const edges = computed(() => {
  const result = [];
  graph.value.edges.forEach((edge) => {
    const from = layout.value.positions[edge.from];
    const to = layout.value.positions[edge.to];
    if (!from || !to) return;
    const x1 = from.x;
    const y1 = from.y;
    const x2 = to.x;
    const y2 = to.y;
    let d;
    if (Math.abs(x2 - x1) < 1) {
      d = `M ${x1} ${y1 + 20} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2 - 22}`;
    } else {
      const dx = x2 - x1;
      d = `M ${x1 + 20} ${y1} C ${x1 + 20 + dx * 0.4} ${y1}, ${x2 - 22 - dx * 0.4} ${y2}, ${x2 - 24} ${y2}`;
    }
    const active = hoveredId.value && (edge.from === hoveredId.value || edge.to === hoveredId.value);
    result.push({
      key: `${edge.from}->${edge.to}`,
      d,
      stroke: active ? "#2563eb" : "#94a3b8",
      marker: active ? "arrow-blue" : "arrow-normal",
      width: active ? 2.6 : 1.5,
      opacity: hoveredId.value && !active ? 0.16 : 0.9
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

async function centerOn(nodeId) {
  await nextTick();
  const point = layout.value.positions[nodeId];
  const rect = wrapperRef.value?.getBoundingClientRect();
  if (!point || !rect) return;
  ui.graphPan = { x: rect.width / 2 - point.x * ui.graphZoom, y: rect.height / 2 - point.y * ui.graphZoom };
}

watch(
  () => ui.locatedNodeId,
  (id) => {
    if (id) centerOn(id);
  }
);

onMounted(() => {
  if (ui.locatedNodeId) centerOn(ui.locatedNodeId);
});

function resetView() {
  ui.graphZoom = 1;
  ui.graphPan = { x: 10, y: 6 };
  ui.locatedNodeId = null;
}

defineExpose({ resetView });
</script>

<template>
  <div
    ref="wrapperRef"
    class="relative bg-slate-50/40 overflow-hidden"
    :style="{ height: `${layout.height}px` }"
  >
    <svg
      class="w-full h-full graph-canvas"
      role="img"
      aria-label="按学期展示的课程知识图谱"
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
          v-for="(x, index) in layout.colX"
          :key="`semester-${index}`"
          :x="x"
          y="26"
          text-anchor="middle"
          fill="#64748b"
          font-size="12"
          font-weight="700"
        >
          第{{ index + 1 }}学期
        </text>

        <line
          :x1="40"
          :y1="layout.bandTop"
          :x2="layout.width - 40"
          :y2="layout.bandTop"
          stroke="#e2e8f0"
          stroke-dasharray="5 5"
        />
        <text :x="46" :y="layout.bandTop + 22" fill="#94a3b8" font-size="11" font-weight="600">
          通识与思政课程路径（无先修关系，按开课学期排列）
        </text>

        <path
          v-for="edge in edges"
          :key="edge.key"
          :d="edge.d"
          fill="none"
          :stroke="edge.stroke"
          :stroke-width="edge.width"
          :marker-end="`url(#${edge.marker})`"
          :opacity="edge.opacity"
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
          @click.stop="emit('open', node)"
          @keydown.enter.prevent="emit('open', node)"
          @keydown.space.prevent="emit('open', node)"
          @mouseenter="hoveredId = node.id"
          @mouseleave="hoveredId = null"
          @focus="hoveredId = node.id"
          @blur="hoveredId = null"
        >
          <circle
            v-if="node.located"
            :r="node.radius + 10"
            fill="none"
            stroke="#2563eb"
            class="locate-ripple"
          />
          <circle
            :r="node.radius"
            :fill="node.fill"
            :stroke="node.stroke"
            :stroke-width="node.isGeneral ? 1.6 : 2"
            :stroke-dasharray="node.isGeneral ? '4 3' : ''"
          />
          <text
            y="5"
            text-anchor="middle"
            :fill="node.iconColor"
            :font-size="node.isGeneral ? 12 : 14"
            font-weight="700"
          >
            {{ node.icon }}
          </text>
          <text
            :y="node.radius + 16"
            text-anchor="middle"
            fill="#0f172a"
            :font-size="node.isGeneral ? 10.5 : 11.5"
            font-weight="700"
          >
            {{ node.shortName }}
          </text>
          <text :y="node.radius + 29" text-anchor="middle" fill="#94a3b8" font-size="9.5">
            {{ node.required ? "必修" : "选修" }} · {{ PLAN_STATUS_META[node.status].label }}
          </text>
        </g>
      </g>
    </svg>

    <div
      v-if="tooltip"
      class="pointer-events-none absolute bottom-3 left-3 bg-white/95 backdrop-blur border border-slate-200 shadow-md rounded-xl px-3.5 py-2 text-xs text-slate-700 max-w-[520px]"
    >
      <span class="font-bold text-slate-900">{{ tooltip.node.name }}</span>
      · {{ tooltip.node.credits }} 学分 · {{ PLAN_STATUS_META[tooltip.node.status].label }}
      <template v-if="tooltip.node.path === 'major'">
        ｜ 先修：{{ tooltip.pre }} ｜ 后续：{{ tooltip.next }}
      </template>
    </div>
  </div>
</template>
