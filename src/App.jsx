import React, { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom";
import logo from "../src/assets/logo.jpg";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar } from "recharts";

// AquaSense Single-file React component (Tailwind CSS assumed)
// Usage: Drop into a React app with Tailwind configured. Recharts is used for charts.
// This component is a self-contained web UI mockup for the AquaSense app described in the spec.

const COLORS = ["#0ea5a4", "#06b6d4", "#34d399", "#60a5fa", "#f97316"];

export default function AquaSenseApp() {
  // global app state
  const [route, setRoute] = useState("splash"); // splash | login | dashboard | setup | live | results | history | settings
  const [connected, setConnected] = useState(false);
  const [battery, setBattery] = useState(82);

  // test state
  const [currentTest, setCurrentTest] = useState(null);
  const [liveProgress, setLiveProgress] = useState(0);
  const timerRef = useRef(null);

  // history (sample saved results)
  const [history, setHistory] = useState([
    { id: 1, date: "16 Sep 2025", location: "River Ganga - Varanasi", count: 12500, polymer: "PE 72%" },
    { id: 2, date: "14 Sep 2025", location: "Lake X - Pune", count: 9800, polymer: "PP 65%" },
  ]);

  // fake analytics
  const analytics = [
    { date: "2025-09-10", value: 5000 },
    { date: "2025-09-11", value: 7200 },
    { date: "2025-09-12", value: 8500 },
    { date: "2025-09-13", value: 9800 },
    { date: "2025-09-14", value: 9800 },
    { date: "2025-09-15", value: 12500 },
  ];

  useEffect(() => {
    if (route === "splash") {
      const t = setTimeout(() => setRoute("login"), 2000);
      return () => clearTimeout(t);
    }
  }, [route]);

  // simulate battery drain when connected
  useEffect(() => {
    if (connected) {
      const id = setInterval(() => setBattery((b) => Math.max(10, b - 1)), 15000);
      return () => clearInterval(id);
    }
  }, [connected]);

  // start a fake test
  function startTest({ sampleName, sampleType, location }) {
    const test = {
      id: Date.now(),
      sampleName,
      sampleType,
      location,
      startedAt: new Date().toISOString(),
      progress: 0,
    };
    setCurrentTest(test);
    setLiveProgress(0);
    setRoute("live");
    timerRef.current = setInterval(() => {
      setLiveProgress((p) => {
        if (p >= 100) {
          clearInterval(timerRef.current);
          // produce fake result
          const result = {
            id: test.id,
            date: new Date().toLocaleDateString(),
            location: location || "Unknown",
            count: Math.floor(5000 + Math.random() * 12000),
            avgSize: Math.floor(20 + Math.random() * 100),
            polymer: `PE ${Math.floor(40 + Math.random() * 40)}%`,
            sizeDistribution: generateSizeDistribution(),
            polymerBreakdown: generatePolymerBreakdown(),
          };
          setHistory((h) => [result, ...h]);
          setCurrentTest((t) => ({ ...t, finished: true, result }));
          setRoute("results");
          return 100;
        }
        return Math.min(100, p + Math.floor(Math.random() * 8) + 2);
      });
    }, 800);
  }

  function cancelTest() {
    clearInterval(timerRef.current);
    setCurrentTest(null);
    setLiveProgress(0);
    setRoute("dashboard");
  }

  // small helpers for demo data
  function generateSizeDistribution() {
    return [
      { name: "10-20µm", value: Math.floor(Math.random() * 50) },
      { name: "20-40µm", value: Math.floor(Math.random() * 200) },
      { name: "40-60µm", value: Math.floor(Math.random() * 300) },
      { name: "60-80µm", value: Math.floor(Math.random() * 200) },
      { name: "80-100µm", value: Math.floor(Math.random() * 100) },
    ];
  }
  function generatePolymerBreakdown() {
    return [
      { name: "PE", value: 72 },
      { name: "PP", value: 18 },
      { name: "PET", value: 6 },
      { name: "Others", value: 4 },
    ];
  }

  // small presentational components
  function TopBar() {
    return (
      <div className="flex items-center justify-between p-2 md:p-4 bg-gradient-to-r from-cyan-500 to-teal-400 text-white shadow-md">
        <div className="flex items-center gap-3">
          <img src={logo} alt="Aqua Vision Logo" className="h-12 w-auto md:h-14 drop-shadow-lg" style={{background: 'white', borderRadius: '0.5rem', padding: '0.25rem'}} />
          <span className="hidden md:inline font-extrabold text-2xl tracking-wide" style={{letterSpacing: '0.05em'}}>AQUA VISION</span>
        </div>
        <div className="flex items-center space-x-3">
          <div className="text-sm font-medium">{connected ? <span className="text-green-100">Device: Connected</span> : <span className="text-red-100">Device: Disconnected</span>}</div>
          <div className="text-sm font-medium">Battery: {battery}%</div>
        </div>
      </div>
    );
  }

  function Dashboard() {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-white shadow">
            <div className="text-xs text-gray-500">Device Status</div>
            <div className="mt-2 font-bold text-lg">{connected ? "Connected ✅" : "Disconnected ❌"}</div>
            <div className="text-sm text-gray-600 mt-1">Battery: {battery}%</div>
            <button className="mt-3 px-3 py-2 bg-indigo-500 text-white rounded" onClick={() => setConnected(!connected)}>
              {connected ? "Disconnect" : "Connect Device"}
            </button>
          </div>

          <div className="p-4 rounded-xl bg-white shadow">
            <div className="text-xs text-gray-500">Quick Actions</div>
            <div className="mt-3 flex flex-col gap-2">
              <button className="px-4 py-3 bg-teal-500 text-white rounded text-left" onClick={() => setRoute("setup")}>
                ▶ Start Test
              </button>
              <button className="px-4 py-3 bg-gray-100 rounded text-left" onClick={() => setRoute("history")}>
                📊 View Results
              </button>
              <button className="px-4 py-3 bg-gray-100 rounded text-left" onClick={() => setRoute("analytics")}>
                🌍 Map / Analytics
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white shadow">
          <h3 className="font-semibold">Recent Tests</h3>
          <div className="mt-3 space-y-2">
            {history.slice(0, 3).map((h) => (
              <div key={h.id || h.date} className="flex justify-between items-center">
                <div>
                  <div className="font-medium">{h.location}</div>
                  <div className="text-xs text-gray-500">{h.date} • {h.count} particles/L</div>
                </div>
                <div className="text-sm text-gray-700">{h.polymer}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function Setup() {
    const [sampleName, setSampleName] = useState("");
    const [sampleType, setSampleType] = useState("River");
    const [location, setLocation] = useState("");

    function handleStart() {
      startTest({ sampleName, sampleType, location });
    }

    return (
      <div className="p-6 space-y-4">
        <div className="p-4 rounded-xl bg-white shadow">
          <div className="text-sm text-gray-500">Sample Name</div>
          <input className="w-full mt-2 p-2 border rounded" value={sampleName} onChange={(e) => setSampleName(e.target.value)} placeholder="e.g. Ganga River - Varanasi" />

          <div className="text-sm text-gray-500 mt-3">Sample Type</div>
          <select className="w-full mt-2 p-2 border rounded" value={sampleType} onChange={(e) => setSampleType(e.target.value)}>
            <option>River</option>
            <option>Lake</option>
            <option>Tap</option>
            <option>Wastewater</option>
          </select>

          <div className="text-sm text-gray-500 mt-3">Location (optional)</div>
          <input className="w-full mt-2 p-2 border rounded" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Auto GPS or enter manually" />

          <div className="mt-4 flex justify-end">
            <button className="px-4 py-2 bg-green-600 text-white rounded" onClick={handleStart}>Start Test</button>
          </div>
        </div>
      </div>
    );
  }

  function LiveTest() {
    // fake live readings
    const liveCount = Math.floor(5000 + (liveProgress / 100) * 12000);
    const avgSize = Math.floor(20 + (liveProgress / 100) * 80);

    return (
      <div className="p-6 space-y-4">
        <div className="p-4 rounded-xl bg-white shadow">
          <div className="font-semibold">Analyzing Sample...</div>
          <div className="mt-3 w-full bg-gray-200 rounded-full h-4 overflow-hidden">
            <div className="h-4 rounded-full bg-teal-500" style={{ width: liveProgress + "%" }} />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-4">
            <div className="p-3 bg-gray-50 rounded"> <div className="text-xs text-gray-500">Particle Count</div><div className="font-bold">{liveCount}/L</div></div>
            <div className="p-3 bg-gray-50 rounded"> <div className="text-xs text-gray-500">Avg Size</div><div className="font-bold">{avgSize} µm</div></div>
            <div className="p-3 bg-gray-50 rounded"> <div className="text-xs text-gray-500">Dominant Polymer</div><div className="font-bold">PE ~72%</div></div>
          </div>

          <div className="mt-4 flex gap-3">
            <button className="px-4 py-2 bg-red-500 text-white rounded" onClick={cancelTest}>Cancel</button>
            <button className="px-4 py-2 bg-gray-100 rounded" onClick={() => setRoute("dashboard")}>Background</button>
          </div>
        </div>
      </div>
    );
  }

  function Results() {
    const result = currentTest?.result || history[0];
    const pieData = result?.polymerBreakdown || generatePolymerBreakdown();
    const barData = result?.sizeDistribution || generateSizeDistribution();

    return (
      <div className="p-6 space-y-4">
        <div className="p-4 rounded-xl bg-white shadow">
          <div className="flex justify-between items-center">
            <div>
              <div className="text-sm text-gray-500">Test Complete ✅</div>
              <div className="font-bold text-lg">{result?.location || 'Unknown'}</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500">Counts/L</div>
              <div className="font-bold text-lg">{result?.count || 0}</div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded">
              <div className="text-xs text-gray-500">Avg Size</div>
              <div className="font-bold">{result?.avgSize || 0} µm</div>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <div className="text-xs text-gray-500">Dominant Polymer</div>
              <div className="font-bold">{result?.polymer || 'PE'}</div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="p-3 bg-white rounded shadow">
              <div className="text-xs text-gray-500">Size Distribution</div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#34d399" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="p-3 bg-white rounded shadow">
              <div className="text-xs text-gray-500">Polymer Breakdown</div>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} innerRadius={40} outerRadius={70} dataKey="value">
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 flex gap-3 justify-end">
            <button className="px-4 py-2 bg-blue-600 text-white rounded">Export CSV</button>
            <button className="px-4 py-2 bg-gray-100 rounded">Validate with µ-FTIR/µ-Raman</button>
          </div>
        </div>
      </div>
    );
  }

  function History() {
    return (
      <div className="p-6 space-y-4">
        <div className="p-4 rounded-xl bg-white shadow">
          <div className="flex justify-between items-center">
            <div className="font-semibold">Test History</div>
            <div>
              <select className="p-2 border rounded">
                <option>All</option>
                <option>Rivers</option>
                <option>Lakes</option>
              </select>
            </div>
          </div>

          <div className="mt-3 space-y-2">
            {history.map((h) => (
              <div key={h.id || h.date} className="p-3 rounded bg-gray-50 flex justify-between items-center">
                <div>
                  <div className="font-medium">{h.location}</div>
                  <div className="text-xs text-gray-500">{h.date}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold">{h.count} /L</div>
                  <div className="text-xs text-gray-600">{h.polymer}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function Analytics() {
    return (
      <div className="p-6 space-y-4">
        <div className="p-4 rounded-xl bg-white shadow">
          <div className="font-semibold">Particle Concentration Over Time</div>
          <div style={{ width: "100%", height: 240 }}>
            <ResponsiveContainer>
              <LineChart data={analytics}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="#06b6d4" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  }

  function Settings() {
    return (
      <div className="p-6 space-y-4">
        <div className="p-4 rounded-xl bg-white shadow">
          <div className="font-semibold mb-2">Device Management</div>
          <div className="text-sm text-gray-600">Connect via WiFi or Bluetooth</div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button className="p-2 bg-gray-100 rounded">WiFi</button>
            <button className="p-2 bg-gray-100 rounded">Bluetooth</button>
          </div>

          <div className="mt-4 font-semibold">Data Sync</div>
          <div className="flex items-center justify-between mt-2">
            <div className="text-sm text-gray-600">Cloud Backup</div>
            <input type="checkbox" defaultChecked />
          </div>

          <div className="mt-4 font-semibold">Units</div>
          <div className="mt-2">
            <select className="p-2 border rounded">
              <option>µm</option>
              <option>mm</option>
            </select>
          </div>
        </div>
      </div>
    );
  }

  // Main render
  return (
    <>
      <div className="min-h-screen bg-gradient-to-b from-cyan-50 to-white">
        <TopBar />

        <div className="max-w-4xl mx-auto py-6">
          {route === "splash" && <div className="p-6 text-center">Loading...</div>}
          {route === "login" && (
            <div className="p-6 max-w-md mx-auto">
              <div className="p-6 rounded-xl bg-white shadow">
                <h2 className="text-2xl font-semibold">Welcome to AquaSense</h2>
                <p className="text-sm text-gray-500 mt-1">Real-time water quality monitoring</p>
                <div className="mt-4">
                  <input className="w-full p-2 border rounded" placeholder="Email" />
                  <input className="w-full p-2 border rounded mt-2" placeholder="Password" type="password" />
                  <div className="mt-4 flex gap-2">
                    <button className="flex-1 p-2 bg-indigo-600 text-white rounded" onClick={() => setRoute("dashboard")}>Login</button>
                    <button className="flex-1 p-2 bg-white border rounded" onClick={() => setRoute("dashboard")}>Login with Google</button>
                  </div>
                  <div className="mt-2 text-sm text-gray-500">Role: <select className="border rounded ml-2 p-1"><option>Researcher</option><option>Agency</option><option>Citizen</option></select></div>
                </div>
              </div>
            </div>
          )}

          {route === "dashboard" && <Dashboard />}
          {route === "setup" && <Setup />}
          {route === "live" && <LiveTest />}
          {route === "results" && <Results />}
          {route === "history" && <History />}
          {route === "analytics" && <Analytics />}
          {route === "settings" && <Settings />}
        </div>
      </div>
      {/* Bottom nav */}
      <div className="fixed bottom-4 left-0 right-0 flex justify-center">
        <div className="bg-white shadow rounded-full px-4 py-2 flex gap-2">
          <button className={`px-3 py-2 ${route === "dashboard" ? "bg-teal-500 text-white rounded" : ""}`} onClick={() => setRoute("dashboard")}>Home</button>
          <button className={`px-3 py-2 ${route === "setup" ? "bg-teal-500 text-white rounded" : ""}`} onClick={() => setRoute("setup")}>Test</button>
          <button className={`px-3 py-2 ${route === "history" ? "bg-teal-500 text-white rounded" : ""}`} onClick={() => setRoute("history")}>History</button>
          <button className={`px-3 py-2 ${route === "analytics" ? "bg-teal-500 text-white rounded" : ""}`} onClick={() => setRoute("analytics")}>Analytics</button>
          <button className={`px-3 py-2 ${route === "settings" ? "bg-teal-500 text-white rounded" : ""}`} onClick={() => setRoute("settings")}>Settings</button>
        </div>
      </div>
    </>
  );
}

/*
Notes to developer:
- This component assumes Tailwind CSS is installed and configured in the project.
- Install recharts: npm install recharts.
- Replace mock data generation with real API calls to the Raspberry Pi device.
- For production: add auth, API layer, secure storage, and proper device pairing using WebSocket or REST.
- You can convert this single-file component into pages and routes (React Router) if preferred.
*/