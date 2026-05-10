"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import { reorderActivities, deleteActivity } from "@/actions/activity-actions";
import { Button } from "@/components/ui/button";

type Act = {
  id: string;
  title: string;
  dayIndex: number;
  order: number;
};

function SortRow({ act, tripId }: { act: Act; tripId: string }) {
  const router = useRouter();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: act.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.7 : 1,
  };
  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 dark:bg-black/25"
    >
      <button
        type="button"
        className="cursor-grab text-muted-foreground"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <span className="flex-1 text-sm">{act.title}</span>
      <Button
        type="button"
        variant="ghost"
        className="h-8 w-8 p-0 text-red-400"
        onClick={async () => {
          await deleteActivity(act.id, tripId);
          router.refresh();
        }}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

export function ActivityBoard({
  tripId,
  activities,
}: {
  tripId: string;
  activities: Act[];
}) {
  const router = useRouter();
  const byDay = useMemo(() => {
    const m = new Map<number, Act[]>();
    for (const a of activities) {
      const arr = m.get(a.dayIndex) ?? [];
      arr.push(a);
      m.set(a.dayIndex, arr);
    }
    Array.from(m.values()).forEach((arr) => {
      arr.sort((x, y) => x.order - y.order);
    });
    return m;
  }, [activities]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  async function onDragEnd(dayIndex: number, event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const items = [...(byDay.get(dayIndex) ?? [])];
    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const next = arrayMove(items, oldIndex, newIndex);
    const orderedIds = next.map((i) => i.id);
    await reorderActivities({ tripId, orderedIds });
    router.refresh();
  }

  const days = Array.from(byDay.keys()).sort((a, b) => a - b);

  return (
    <div className="space-y-8">
      {days.map((day) => {
        const items = byDay.get(day) ?? [];
        return (
          <div key={day}>
            <h4 className="mb-2 text-sm font-semibold text-cyan-200">Day {day + 1}</h4>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={(e) => void onDragEnd(day, e)}
            >
              <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2">
                  {items.map((act) => (
                    <SortRow key={act.id} act={act} tripId={tripId} />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </div>
        );
      })}
    </div>
  );
}
