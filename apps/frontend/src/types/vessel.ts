export interface Vessel {
  mmsi: number;
  ship_name: string;
  lat: number;
  lon: number;
  sog: number;
  cog: number;
  heading: number;
  nav_status: number;
  timestamp: string;
}