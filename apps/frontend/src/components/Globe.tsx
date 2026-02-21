import { useEffect, useRef, useState } from "react";
import * as Cesium from "cesium";
import type { Vessel } from "../types/vessel";
import "cesium/Build/Cesium/Widgets/widgets.css";

interface Props {
  vessels: Vessel[];
}

const getSpeedColor = (sog: number | undefined) => {
  if (!sog || sog <= 0.5) return Cesium.Color.GRAY;
  if (sog < 5) return Cesium.Color.GREEN;
  if (sog < 15) return Cesium.Color.YELLOW;
  return Cesium.Color.fromCssColorString("#9b5de5");
};

const Globe = ({ vessels }: Props) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<Cesium.Viewer | null>(null);

  const entityMapRef = useRef<Map<number, Cesium.Entity>>(new Map());
  const vesselSogRef = useRef<Map<number, number | undefined>>(new Map());
  const congestionEntitiesRef = useRef<Cesium.Entity[]>([]);

  const [heading, setHeading] = useState(0);
  const [collisionEnabled, setCollisionEnabled] = useState(false);
  const [congestionEnabled, setCongestionEnabled] = useState(false);

  // =============================
  // Viewer Initialization
  // =============================
  useEffect(() => {
    if (!containerRef.current) return;

    const viewer = new Cesium.Viewer(containerRef.current, {
      animation: false,
      timeline: false,
      baseLayerPicker: false,
      geocoder: false,
      homeButton: false,
      sceneModePicker: false,
      navigationHelpButton: false,
      fullscreenButton: false,
      infoBox: true,
      selectionIndicator: true,
    });

    viewer.imageryLayers.removeAll();

    const stadiaLayer = new Cesium.UrlTemplateImageryProvider({
      url: "https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}.png",
      credit: "© Stadia Maps © OpenMapTiles © OpenStreetMap contributors",
      maximumLevel: 20,
    });

    viewer.imageryLayers.addImageryProvider(stadiaLayer);

    viewer.scene.globe.enableLighting = true;
    viewer.scene.skyAtmosphere.show = false;
    viewer.scene.fog.enabled = false;
    viewer.scene.backgroundColor = Cesium.Color.BLACK;

    viewer.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(103.8, 1.3, 500000),
    });

    viewer.camera.changed.addEventListener(() => {
      setHeading(Cesium.Math.toDegrees(viewer.camera.heading));
    });

    viewerRef.current = viewer;

    return () => {
      viewer.destroy();
    };
  }, []);

  // =============================
  // Vessel Updates (with InfoBox)
  // =============================
  useEffect(() => {
    if (!viewerRef.current) return;

    const viewer = viewerRef.current;
    const entityMap = entityMapRef.current;

    vessels.forEach((v) => {
      const position = Cesium.Cartesian3.fromDegrees(v.lon, v.lat);
      vesselSogRef.current.set(v.mmsi, v.sog);

      const descriptionHtml = `
        <div style="font-family: sans-serif;">
          <h3 style="margin:0;">
            ${(v.ship_name || "").trim() || "Unknown Vessel"}
          </h3>
          <hr/>
          <b>MMSI:</b> ${v.mmsi}<br/>
          <b>Speed:</b> ${v.sog ?? 0} knots<br/>
          <b>Heading:</b> ${v.heading ?? 0}°<br/>
          <b>Latitude:</b> ${v.lat.toFixed(5)}<br/>
          <b>Longitude:</b> ${v.lon.toFixed(5)}
        </div>
      `;

      if (entityMap.has(v.mmsi)) {
        const entity = entityMap.get(v.mmsi)!;
        entity.position = position;

        if (entity.point) {
          entity.point.color = getSpeedColor(v.sog);
        }

        entity.description = descriptionHtml;
      } else {
        const entity = viewer.entities.add({
          position,
          point: {
            pixelSize: 6,
            color: getSpeedColor(v.sog),
          },
          label: {
            text: (v.ship_name || "").trim() || v.mmsi.toString(),
            font: "12px sans-serif",
            pixelOffset: new Cesium.Cartesian2(0, -20),
            fillColor: Cesium.Color.WHITE,
            outlineColor: Cesium.Color.BLACK,
            outlineWidth: 3,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            scaleByDistance: new Cesium.NearFarScalar(
              100000,
              1.0,
              2000000,
              0.3
            ),
          },
          description: descriptionHtml,
        });

        entityMap.set(v.mmsi, entity);
      }
    });
  }, [vessels]);

  // =============================
  // Collision Detection
  // =============================
  useEffect(() => {
    if (!collisionEnabled) return;

    const interval = setInterval(() => {
      const entities = Array.from(entityMapRef.current.values());
      const thresholdMeters = 500;

      // Reset colors
      entityMapRef.current.forEach((entity, mmsi) => {
        const sog = vesselSogRef.current.get(mmsi);
        if (entity.point) {
          entity.point.color = getSpeedColor(sog);
        }
      });

      for (let i = 0; i < entities.length; i++) {
        for (let j = i + 1; j < entities.length; j++) {
          const e1 = entities[i];
          const e2 = entities[j];

          if (!e1.position || !e2.position) continue;

          const p1 = e1.position.getValue(Cesium.JulianDate.now());
          const p2 = e2.position.getValue(Cesium.JulianDate.now());

          if (!p1 || !p2) continue;

          const distance = Cesium.Cartesian3.distance(p1, p2);

          if (distance < thresholdMeters) {
            if (e1.point) e1.point.color = Cesium.Color.RED;
            if (e2.point) e2.point.color = Cesium.Color.RED;
          }
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [collisionEnabled]);

  // =============================
  // Port Congestion (Scaled)
  // =============================
  useEffect(() => {
    if (!viewerRef.current) return;

    const viewer = viewerRef.current;

    congestionEntitiesRef.current.forEach((e) => {
      viewer.entities.remove(e);
    });
    congestionEntitiesRef.current = [];

    if (!congestionEnabled) return;

    const gridSize = 0.05;
    const threshold = 8;
    const baseRadius = 2000;

    const grid = new Map<string, Vessel[]>();

    vessels.forEach((v) => {
      const latKey = Math.floor(v.lat / gridSize);
      const lonKey = Math.floor(v.lon / gridSize);
      const key = `${latKey}_${lonKey}`;

      if (!grid.has(key)) grid.set(key, []);
      grid.get(key)!.push(v);
    });

    grid.forEach((cellVessels) => {
      const count = cellVessels.length;

      if (count >= threshold) {
        const avgLat =
          cellVessels.reduce((sum, v) => sum + v.lat, 0) / count;

        const avgLon =
          cellVessels.reduce((sum, v) => sum + v.lon, 0) / count;

        const densityFactor = count / threshold;
        const radius = baseRadius * Math.sqrt(densityFactor);
        const alpha = Math.min(
          0.7,
          Math.max(0.2, densityFactor * 0.15)
        );

        const ring = viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(avgLon, avgLat),
          ellipse: {
            semiMajorAxis: radius,
            semiMinorAxis: radius,
            material: Cesium.Color.ORANGE.withAlpha(alpha),
            outline: true,
            outlineColor: Cesium.Color.ORANGE,
            outlineWidth: 2,
          },
        });

        congestionEntitiesRef.current.push(ring);
      }
    });
  }, [congestionEnabled, vessels]);

  const resetNorth = () => {
    if (!viewerRef.current) return;

    viewerRef.current.camera.flyTo({
      destination: viewerRef.current.camera.position,
      orientation: {
        heading: 0,
        pitch: viewerRef.current.camera.pitch,
        roll: 0,
      },
    });
  };

  return (
    <div style={{ position: "relative", width: "100%", height: "100vh" }}>
      <div ref={containerRef} style={{ width: "100%", height: "100%" }} />

      {/* Control Panel */}
      <div
        style={{
          position: "absolute",
          top: 20,
          right: 20,
          background: "rgba(0,0,0,0.5)",
          backdropFilter: "blur(8px)",
          padding: 12,
          borderRadius: 8,
          color: "white",
          fontSize: 14,
        }}
      >
        <label style={{ display: "flex", gap: 8 }}>
          <input
            type="checkbox"
            checked={collisionEnabled}
            onChange={(e) => setCollisionEnabled(e.target.checked)}
          />
          Collision Risk
        </label>

        <label style={{ display: "flex", gap: 8, marginTop: 6 }}>
          <input
            type="checkbox"
            checked={congestionEnabled}
            onChange={(e) => setCongestionEnabled(e.target.checked)}
          />
          Port Congestion
        </label>
      </div>

      {/* Compass */}
      <div
        onClick={resetNorth}
        style={{
          position: "absolute",
          bottom: 20,
          right: 20,
          width: 80,
          height: 80,
          borderRadius: "50%",
          border: "2px solid white",
          background: "rgba(0,0,0,0.6)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
        }}
      >
        <svg
          viewBox="0 0 100 100"
          width="60"
          height="60"
          style={{
            transform: `rotate(${-heading}deg)`,
            transition: "transform 0.1s linear",
          }}
        >
          <circle cx="50" cy="50" r="48" stroke="white" strokeWidth="2" fill="transparent" />
          <polygon points="50,12 60,50 50,40 40,50" fill="red" />
          <polygon points="50,88 60,50 50,60 40,50" fill="white" />
          <circle cx="50" cy="50" r="4" fill="white" />
        </svg>
      </div>
    </div>
  );
};

export default Globe;