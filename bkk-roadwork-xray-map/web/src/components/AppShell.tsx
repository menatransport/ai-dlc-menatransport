"use client";

import { useEffect } from "react";
import { MapClient } from "@/components/map/MapClient";
import { CityIntro } from "@/components/map/CityIntro";
import { Navbar } from "@/components/panels/Navbar";
import { Toolbar } from "@/components/panels/Toolbar";
import { DrawPanel } from "@/components/panels/DrawPanel";
import { DetailCard } from "@/components/panels/DetailCard";
import { CaseStrip } from "@/components/panels/CaseStrip";
import { Attribution, Switcher, ZoomControls } from "@/components/panels/MapControls";
import { FilterDialog } from "@/components/dialogs/FilterDialog";
import { DashboardDialog } from "@/components/dialogs/DashboardDialog";
import { UploadDialog } from "@/components/dialogs/UploadDialog";
import { useApp, useT, useView } from "@/lib/store";

export function AppShell() {
  const t = useT();
  const fs = useApp((s) => s.fs);
  const lang = useApp((s) => s.lang);
  const drawOpen = useApp((s) => s.drawOpen);
  const { selCase, showPop } = useView();

  // the text-size switch scales the whole UI: every size and space is rem-based
  useEffect(() => {
    document.documentElement.style.fontSize = `${fs}px`;
  }, [fs]);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <div
      className="flex min-h-dvh flex-col bg-ground text-ink desk:h-dvh desk:overflow-hidden"
      style={{ ["--lcol-w" as string]: "28rem" }}
    >
      <Navbar />

      <main className="relative flex-1 mob:flex mob:flex-col desk:min-h-[600px] desk:overflow-hidden">
        <div id="map-stage" className="overflow-hidden bg-stage desk:absolute desk:inset-0 mob:relative mob:h-[420px]">
          <MapClient />
          <CityIntro />
          <Switcher />
          <ZoomControls />
          <Attribution />
        </div>

        <section
          id="lcol"
          aria-label={t.panel}
          className="pointer-events-none z-[3] flex flex-col gap-3 *:pointer-events-auto desk:absolute desk:top-4 desk:bottom-4 desk:left-4 desk:w-(--lcol-w) mob:order-3 mob:mx-4 mob:mt-3 mob:mb-6"
        >
          <Toolbar />
          {drawOpen && <DrawPanel />}
          {showPop && selCase && <DetailCard key={selCase.id} c={selCase} />}
        </section>

        <CaseStrip />
      </main>

      <FilterDialog />
      <DashboardDialog />
      <UploadDialog />
    </div>
  );
}
