'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import GlobeImpl, { GlobeMethods, type Polygon } from 'react-globe.gl';
import * as THREE from 'three';
import type { GlobeStyle } from './globe-cta';

export type PolygonFeature = Polygon & {
  properties?: Record<string, any>;
  fillColor?: string;
  altitude?: number;
};

const globeStyles: Record<Exclude<GlobeStyle, 'light'>, string> = {
  day: '//unpkg.com/three-globe/example/img/earth-day.jpg',
  dark: '//unpkg.com/three-globe/example/img/earth-dark.jpg',
  satellite: '//unpkg.com/three-globe/example/img/earth-blue-marble.jpg',
};

export function Globe({
  onClick,
  polygons = [],
  globeStyle = 'dark',
  autoRotate = true,
}: {
  onClick?: (feature: PolygonFeature, event: MouseEvent) => void;
  polygons?: PolygonFeature[];
  globeStyle?: GlobeStyle;
  autoRotate?: boolean;
}) {
  const globeRef = useRef<GlobeMethods | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!globeRef.current) return;
    const g = globeRef.current;
    g.controls().enableZoom = true;
    g.pointOfView({ lat: 20, lng: 78, altitude: 2 }, 0);
  }, []);

  useEffect(() => {
    if (globeRef.current) {
      globeRef.current.controls().autoRotate = autoRotate;
      globeRef.current.controls().autoRotateSpeed = 0.35;
    }
  }, [autoRotate]);

  const stroke = () => '#1A4D2E';
  const fill = (f: PolygonFeature) => f.fillColor ?? 'rgba(26,77,46,0.25)';
  const alt = (f: PolygonFeature) => f.altitude ?? 0.005;

  const atmosphereColor = useMemo(() => {
    switch (globeStyle) {
      case 'dark':
        return '#8B8C65';
      default:
        return '#4682B4';
    }
  }, [globeStyle]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-y-0 left-1/2 h-full w-[150vw] -translate-x-1/2 md:w-[1000px] aspect-square"
    >
      <GlobeImpl
        ref={globeRef}
        width={dimensions?.width}
        height={dimensions?.height}
        backgroundColor="rgba(0,0,0,0)"
        globeImageUrl={globeStyles[globeStyle as Exclude<GlobeStyle, 'light'>]}
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        showAtmosphere
        atmosphereColor={atmosphereColor}
        atmosphereAltitude={0.25}

        onPolygonClick={onClick}

        polygonsData={polygons}
        polygonStrokeColor={stroke}
        polygonCapColor={fill}
        polygonSideColor={() => 'rgba(0,0,0,0)'}
        polygonAltitude={alt}
        polygonsTransitionDuration={300}
      />
    </div>
  );
}
