import { useEffect, useState } from "react";
import type { Vessel } from "../types/vessel";

export const useVesselSocket = () => {
  const [vessels, setVessels] = useState<Vessel[]>([]);

  useEffect(() => {
    const socket = new WebSocket("ws://127.0.0.1:8010/ws");

    socket.onmessage = (event) => {
      const data: Vessel[] = JSON.parse(event.data);
      setVessels(data);
    };

    socket.onerror = (err) => {
      console.error("WebSocket error:", err);
    };

    return () => {
      socket.close();
    };
  }, []);

  return vessels;
};