# Vessel Tracker

<p align="center">
  <img src="splash_vessel.png" alt="Vessel Tracker Splash" width="900"/>
</p>

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Frontend](https://img.shields.io/badge/frontend-React%20%2B%20Vite-61DAFB?logo=react&logoColor=white)
![Backend](https://img.shields.io/badge/backend-FastAPI-009688?logo=fastapi&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black)
![Python](https://img.shields.io/badge/Python-3.11+-3776AB?logo=python&logoColor=white)

## Introduction

Global maritime traffic is one of the most complex and dynamic systems operating in real time. Every second, thousands of commercial vessels transmit AIS (Automatic Identification System) signals containing their identity, position, speed, heading, and navigational status. Turning that raw stream into meaningful, visual, and actionable insight requires more than simply plotting dots on a map.

Vessel Tracker is a real-time maritime visualization platform designed to ingest live AIS data and render commercial ship movements on an interactive 3D globe. It combines a high-performance FastAPI backend for streaming and state management with a modern React + TypeScript frontend powered by Cesium for geospatial rendering.

The system focuses on:

- Real-time AIS ingestion and normalization

- Efficient in-memory vessel state tracking

- Low-latency WebSocket broadcasting

- Scalable 3D visualization with smooth entity updates

## How It Works
AIS Ingestion
- Connects to AISStream WebSocket

- Subscribes to defined bounding box

- Normalizes AIS PositionReport messages

- Updates in-memory vessel dictionary



## Frontend Rendering

- WebSocket client receives full snapshot

- Maintains entity map (mmsi -> Cesium entity)

- Updates positions instead of recreating entities

- Renders vessels as globe markers


## Install Dependencies

```sh
uv sync
```

Create env file:
```sh
apps/backend/keys/.env
```

## Run Backend

```sh
source .venv/bin/activate
uvicorn app.main:app --port 8010
```

For development:
```sh
uvicorn app.main:app --reload --reload-dir app --port 8010
# Backend runs at http://127.0.0.1:8010
```

## Frontend setup

```sh
npm install
```

Run dev server:
```sh
npm run dev
```

Frontend runs at:

```sh
http://localhost:5173
```


## To-Do

- Replace dots with heading-based vessel arrows

- Speed-based color scaling

- Vessel click popup with metadata

- Camera-frustum rendering optimization

- Redis or Kafka for scalable state distribution

- PostGIS integration for spatial queries

- Historical track playback

- Clustering for high-density zones