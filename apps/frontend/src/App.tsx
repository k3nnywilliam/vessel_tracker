import { useVesselSocket } from "./hooks/useVesselSocket";
import Globe from "./components/Globe";

function App() {
  const vessels = useVesselSocket();

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Navbar */}
      <nav
        style={{
          height: "60px",
          background: "#111",
          color: "white",
          display: "flex",
          alignItems: "center",
          padding: "0 20px",
          fontSize: "18px",
          fontWeight: 600,
          borderBottom: "1px solid #222",
        }}
      >
        Vessel Tracker
      </nav>

      {/* Main Content */}
      <div style={{ flex: 1 }}>
        <Globe vessels={vessels} />
      </div>
    </div>
  );
}

export default App;