"use client";

import dynamic from "next/dynamic";

// MapLibre touches window/WebGL on import, so it only ever loads in the browser
const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-[#FAFAF7]" aria-hidden />,
});

export function MapClient() {
  return <MapView />;
}
