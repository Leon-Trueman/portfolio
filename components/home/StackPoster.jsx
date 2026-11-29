"use client";
import { trainings } from "@/data";
import { format } from "@/lib/i18n";
import { useLang } from "../LangProvider";
import Poster from "../layout/Poster";
import ServerRack, { rackModuleCount } from "../stack/ServerRack";

// Poster 03 (cream): the Architecture Server Rack.
export default function StackPoster() {
  const { t } = useLang();
  const chapter = t.chapters.find((c) => c.id === "stack");
  const specs = [
    { label: t.spec.modules, value: String(rackModuleCount) },
    { label: t.spec.training, value: format(t.timeline.coursesCount, { n: trainings.length }) },
  ];
  return (
    <Poster id={chapter.id} number={chapter.number} title={chapter.title} theme="cream" specs={specs}>
      <p className="mt-6 max-w-[38rem] text-muted">{t.stack.note}</p>
      <div className="mt-12 lg:mt-16">
        <ServerRack />
      </div>
    </Poster>
  );
}
