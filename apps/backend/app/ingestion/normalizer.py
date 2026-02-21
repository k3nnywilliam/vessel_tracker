def normalize_position(message: dict) -> dict | None:
    try:
        if message.get("MessageType") != "PositionReport":
            return None

        position = message.get("Message", {}).get("PositionReport", {})
        meta = message.get("MetaData", {})

        mmsi = meta.get("MMSI") or position.get("UserID")

        if not mmsi:
            return None

        return {
            "mmsi": mmsi,
            "ship_name": meta.get("ShipName", "").strip(),
            "lat": position.get("Latitude"),
            "lon": position.get("Longitude"),
            "sog": position.get("Sog"),
            "cog": position.get("Cog"),
            "heading": position.get("TrueHeading"),
            "nav_status": position.get("NavigationalStatus"),
            "timestamp": meta.get("time_utc"),
        }

    except Exception:
        return None