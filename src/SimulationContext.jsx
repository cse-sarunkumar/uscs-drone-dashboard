import { createContext, useContext, useState, useCallback } from 'react';

const SimulationContext = createContext(null);

export function SimulationProvider({ children }) {
  const [running, setRunning] = useState(false);

  const [racks, setRacks] = useState([]);
  const [pallets, setPallets] = useState([]);
  const [walls, setWalls] = useState([]);
  const [userPath, setUserPath] = useState([]);

  const [droneStart, setDroneStart] = useState(null);
  const [drone, setDrone] = useState(null);

  const [scannedPallets, setScannedPallets] = useState(new Set());
  const [mismatchFound, setMismatchFound] = useState(new Set());
  const [damagedFound, setDamagedFound] = useState(new Set());
  const [scanTrail, setScanTrail] = useState([]);

  // NEW: analytics + inventory
  const [patrolHistory, setPatrolHistory] = useState([]);
  const [inventoryData, setInventoryData] = useState([]);

  const [logLines, setLogLines] = useState([]);

  const addLog = useCallback((text, className = '') => {
    setLogLines(prev => {
      const next = [...prev, { text, className, ts: Date.now() }];
      return next.slice(-200);
    });
  }, []);

  const value = {
    running,
    setRunning,
    racks,
    setRacks,
    pallets,
    setPallets,
    walls,
    setWalls,
    userPath,
    setUserPath,
    droneStart,
    setDroneStart,
    drone,
    setDrone,
    scannedPallets,
    setScannedPallets,
    mismatchFound,
    setMismatchFound,
    damagedFound,
    setDamagedFound,
    scanTrail,
    setScanTrail,
    patrolHistory,
    setPatrolHistory,
    inventoryData,
    setInventoryData,
    logLines,
    addLog,
  };

  return (
    <SimulationContext.Provider value={value}>
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation() {
  return useContext(SimulationContext);
}
