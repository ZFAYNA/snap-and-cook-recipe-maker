import { useState } from "react";
import { Check, Clock, Wrench } from "lucide-react";
import { EquipmentItem, PrepTask, PrepTimelineItem } from "../types/recipe";

interface PrepStationProps {
  equipment?: EquipmentItem[];
  prepTasks?: PrepTask[];
  prepTimeline?: PrepTimelineItem[];
}

const TECHNIQUE_EXPLANATIONS: Record<string, string> = {
  brunoise: "Fine precision dice measuring approximately 2mm × 2mm.",
  julienne: "Fine matchstick strips measuring roughly 2mm × 2mm × 5cm.",
  mince: "Finely chopped into tiny, uniform fragments.",
  soak: "Immersed in liquid to soften or rehydrate prior to cooking.",
  marinate: "Steeped in seasoned oil, acid, or aromatics to infuse flavor.",
  blanch: "Briefly plunged into boiling water then iced to halt cooking and set color.",
  dice: "Cut into neat cubes of uniform size.",
  slice: "Cut into flat, even portions.",
  chiffonade: "Rolled leafy greens sliced into delicate ribbons.",
  zest: "Grated outer aromatic citrus peel avoiding bitter pith.",
};

export function PrepStation({
  equipment = [],
  prepTasks = [],
  prepTimeline = [],
}: PrepStationProps) {
  const [checkedPrep, setCheckedPrep] = useState<Record<number, boolean>>({});
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  if ((!equipment || equipment.length === 0) && (!prepTasks || prepTasks.length === 0)) {
    return null; // Hide if absent
  }

  const togglePrep = (idx: number) => {
    setCheckedPrep((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const totalPrepTime = prepTasks.reduce((acc, t) => acc + (t.durationMin || 5), 0);
  const checkedCount = Object.values(checkedPrep).filter(Boolean).length;

  return (
    <div className="print-break-avoid rounded-3xl border border-[#E7DEC8] dark:border-[#382E27] bg-[#FCF9F4] dark:bg-[#171310] p-6 sm:p-8 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A4A06] dark:text-[#F59E0B]">
            Mise en Place
          </span>
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1F1A15] dark:text-[#F5EFE6] mt-1">
            Prep Station &amp; Equipment
          </h3>
        </div>
        <div className="flex items-center gap-3 text-xs font-medium text-[#7C6D5F] dark:text-[#A39689]">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-[#B45309]" />
            Est. {totalPrepTime} mins prep
          </span>
          <span>·</span>
          <span>
            {checkedCount} / {prepTasks.length} tasks ready
          </span>
        </div>
      </div>

      {/* Equipment Chips */}
      {equipment && equipment.length > 0 && (
        <div className="mb-6 pb-6 border-b border-[#EFE6D8] dark:border-[#2E251F]">
          <p className="text-xs font-semibold text-[#6B5E52] dark:text-[#B8ACA0] mb-2.5 flex items-center gap-1.5">
            <Wrench className="h-3.5 w-3.5 text-[#B45309]" />
            Required Equipment
          </p>
          <div className="flex flex-wrap gap-2">
            {equipment.map((eq, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5D9C5] dark:border-[#3C3129] bg-white dark:bg-[#201A16] px-3 py-1.5 text-xs font-medium text-[#3A3026] dark:text-[#EAE0D5] shadow-xs"
              >
                <span>{eq.name}</span>
                {eq.note && <span className="text-[#8C7B6B] dark:text-[#9D9084]">({eq.note})</span>}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Prep Tasks Grid */}
      {prepTasks && prepTasks.length > 0 && (
        <div className="mb-8">
          <p className="text-xs font-semibold text-[#6B5E52] dark:text-[#B8ACA0] mb-3">
            Prep Checklist &amp; Techniques
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {prepTasks.map((task, idx) => {
              const isDone = !!checkedPrep[idx];
              const techKey = task.technique?.toLowerCase();
              const explanation =
                TECHNIQUE_EXPLANATIONS[techKey] ||
                `Culinary technique: ${task.technique}.`;

              return (
                <div
                  key={idx}
                  onClick={() => togglePrep(idx)}
                  className={`group relative flex items-start gap-3 rounded-2xl border p-4 transition-all cursor-pointer ${
                    isDone
                      ? "border-[#E5D9C5]/60 dark:border-[#2E261F] bg-[#FAF6EE]/50 dark:bg-[#1C1714]/50 opacity-60 line-through"
                      : "border-[#E7DEC8] dark:border-[#382E27] bg-white dark:bg-[#1E1916] hover:border-[#D97706]/70 shadow-xs"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      isDone
                        ? "border-[#B45309] bg-[#B45309] text-white"
                        : "border-[#CFC1AA] dark:border-[#4A3E35] bg-white dark:bg-[#231D18]"
                    }`}
                  >
                    {isDone && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                  </span>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="font-semibold text-sm text-[#1F1A15] dark:text-[#F5EFE6]">
                        {task.task}
                      </span>
                      <span className="text-[11px] font-medium tabular-nums text-[#9A4A06] dark:text-[#F59E0B]">
                        {task.durationMin}m
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-[#6B5E52] dark:text-[#B8ACA0]">
                      <strong className="text-[#3A3026] dark:text-[#EAE0D5]">{task.ingredient}</strong>
                      {task.sizeDetail ? ` · ${task.sizeDetail}` : ""}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      {/* Technique Badge with Tooltip */}
                      {task.technique && (
                        <div className="relative">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveTooltip(activeTooltip === `tech-${idx}` ? null : `tech-${idx}`);
                            }}
                            className="rounded-lg border border-[#E5D9C5] dark:border-[#42362E] bg-[#FAF4E8] dark:bg-[#271F19] px-2 py-0.5 text-[11px] font-medium text-[#9A4A06] dark:text-[#FBBF24] hover:border-[#D97706] cursor-pointer"
                          >
                            {task.technique}
                          </button>

                          {activeTooltip === `tech-${idx}` && (
                            <div className="absolute bottom-full left-0 mb-2 z-20 w-52 rounded-xl bg-[#1F1A15] text-[#F5EFE6] dark:bg-[#EAE0D5] dark:text-[#1F1A15] p-2.5 text-xs shadow-xl">
                              <p className="font-semibold mb-0.5 capitalize">{task.technique}</p>
                              <p className="opacity-90 leading-snug">{explanation}</p>
                            </div>
                          )}
                        </div>
                      )}

                      {task.canMakeAhead && (
                        <span className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                          Make Ahead
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Gantt-style Prep Timeline Bar */}
      {prepTimeline && prepTimeline.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-[#6B5E52] dark:text-[#B8ACA0] mb-2.5">
            Chronological Prep &amp; Cook Timeline
          </p>
          <div className="rounded-2xl border border-[#E5D9C5] dark:border-[#382E27] bg-white dark:bg-[#1E1916] p-4 sm:p-5">
            <div className="space-y-3">
              {prepTimeline.map((item, i) => {
                const maxTime = Math.max(...prepTimeline.map((p) => p.startMin + p.durationMin), 30);
                const leftPercent = (item.startMin / maxTime) * 100;
                const widthPercent = Math.max((item.durationMin / maxTime) * 100, 6);

                const barColor =
                  item.type === "prep"
                    ? "bg-[#D97706]"
                    : item.type === "passive"
                      ? "bg-amber-500/40 border border-dashed border-amber-600"
                      : "bg-[#9A4A06]";

                return (
                  <div key={i} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs">
                    <div className="sm:w-44 font-medium text-[#3A3026] dark:text-[#EAE0D5] truncate">
                      {item.label}
                    </div>
                    <div className="flex-1 relative h-6 rounded-lg bg-[#F5EFE6] dark:bg-[#14110F] overflow-hidden">
                      <div
                        className={`absolute top-0 bottom-0 rounded-md transition-all ${barColor} flex items-center px-2 text-[10px] font-semibold text-white truncate shadow-xs`}
                        style={{ left: `${leftPercent}%`, width: `${widthPercent}%` }}
                      >
                        {item.durationMin}m ({item.type})
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-[#7C6D5F] dark:text-[#9D9084] pt-3 border-t border-[#F2ECE1] dark:border-[#2A221C]">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" /> Active Prep
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500/50 border border-dashed border-amber-600" /> Passive / Soaking
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#9A4A06]" /> Cooking
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
