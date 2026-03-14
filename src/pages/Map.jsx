import { useEffect, useRef, useState } from 'react';
import { useSimulation } from '../SimulationContext';
import { Play, Pause, Trash2, MousePointer2, RotateCcw } from 'lucide-react';

const GRID = 40;

export default function Map() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const [hudMsg, setHudMsg] = useState('READY - Select a tool and draw your warehouse');
  const [coords, setCoords] = useState('X:0 Y:0');

  const [activeTool, setActiveTool] = useState('rack');
  const [isMismatch, setIsMismatch] = useState(false);
  const [isDamaged, setIsDamaged] = useState(false);
  const [simSpeed, setSimSpeed] = useState(5);

  const [localRunning, setLocalRunning] = useState(false);

  const {
    running, setRunning,
    racks, setRacks,
    pallets, setPallets,
    walls, setWalls,
    userPath, setUserPath,
    droneStart, setDroneStart,
    drone, setDrone,
    scannedPallets, setScannedPallets,
    mismatchFound, setMismatchFound,
    damagedFound, setDamagedFound,
    scanTrail, setScanTrail,
    patrolHistory, setPatrolHistory,
    inventoryData, setInventoryData,
    addLog,
  } = useSimulation() || {};

  const engineRef = useRef({
    animId: null,
    lastTime: 0,
    pathIndex: 0,
    droneX: 0,
    droneY: 0,
    droneAngle: 0,
    trail: [],
    scanned: new Set(),
    mismatch: new Set(),
    damaged: new Set(),
    mouse: { x: 0, y: 0 },
    wallStart: null,
    started: false,
  });

  const stateRef = useRef({});
  useEffect(() => {
    stateRef.current = {
      droneStart,
      userPath,
      pallets: pallets || [],
      racks: racks || [],
      walls: walls || [],
      simSpeed,
      addLog,
      setPatrolHistory,
      setInventoryData,
      scannedPallets,
      drone,
      scanTrail,
    };
  });

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const s = stateRef.current;
    const eng = engineRef.current;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(26,48,80,0.25)';
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= canvas.width; x += GRID) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += GRID) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    const curTrail = localRunning ? eng.trail : (s.scanTrail || []);
    if (curTrail.length > 1) {
      ctx.beginPath();
      ctx.moveTo(curTrail[0].x, curTrail[0].y);
      for (let i = 1; i < curTrail.length; i++) ctx.lineTo(curTrail[i].x, curTrail[i].y);
      ctx.strokeStyle = 'rgba(0,200,240,0.07)';
      ctx.lineWidth = 20;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }

    const path = s.userPath || [];
    if (path.length > 1) {
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = 'rgba(0,200,240,0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
      ctx.stroke();
      ctx.restore();
    }
    path.forEach((p, i) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = i === 0 ? '#00e878' : 'rgba(0,200,240,0.6)';
      ctx.fill();
    });

    s.walls.forEach(w => {
      ctx.beginPath();
      ctx.moveTo(w.x1, w.y1);
      ctx.lineTo(w.x2, w.y2);
      ctx.strokeStyle = '#3a6090';
      ctx.lineWidth = 5;
      ctx.stroke();
    });

    s.racks.forEach(r => {
      ctx.fillStyle = '#0b1e33';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = '#1a5080';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = 'rgba(0,200,240,0.2)';
      ctx.font = '500 8px monospace';
      ctx.fillText('RACK', r.x + 4, r.y + 12);
    });

    const activeScans = localRunning ? eng.scanned : (scannedPallets || new Set());
    s.pallets.forEach((p, i) => {
      const sc = activeScans.has(i);
      if (p.damaged) {
        ctx.fillStyle = sc ? '#3a2000' : '#1e1000';
        ctx.strokeStyle = sc ? '#ff8c00' : '#6a3000';
      } else if (p.mismatch) {
        ctx.fillStyle = sc ? '#3a1010' : '#1e0a0a';
        ctx.strokeStyle = sc ? '#ff4444' : '#6a1010';
      } else {
        ctx.fillStyle = sc ? '#0a2a18' : '#081510';
        ctx.strokeStyle = sc ? '#00e878' : '#1a5030';
      }
      ctx.lineWidth = sc ? 1.5 : 1;
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = sc
        ? (p.damaged ? '#ffaa44' : p.mismatch ? '#ff8888' : '#88ffbb')
        : 'rgba(255,255,255,0.15)';
      ctx.font = 'bold 9px monospace';
      ctx.fillText(p.damaged ? '?' : p.mismatch ? '!' : '✓', p.x + p.w / 2 - 4, p.y + p.h / 2 + 3);
    });

    if (s.droneStart) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(s.droneStart.x, s.droneStart.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,232,120,0.2)';
      ctx.fill();
      ctx.strokeStyle = '#00e878';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#00e878';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('START', s.droneStart.x + 12, s.droneStart.y + 4);
      ctx.restore();
    }

    if (!localRunning) {
      const sx = Math.round(eng.mouse.x / GRID) * GRID;
      const sy = Math.round(eng.mouse.y / GRID) * GRID;
      ctx.save();
      ctx.globalAlpha = 0.35;
      if (activeTool === 'rack') {
        ctx.fillStyle = '#1a5080';
        ctx.fillRect(sx, sy, GRID * 3, GRID);
      } else if (activeTool === 'pallet') {
        ctx.fillStyle = isDamaged ? '#6a3000' : isMismatch ? '#6a1010' : '#1a5030';
        ctx.fillRect(sx + 5, sy + 5, GRID - 10, GRID - 10);
      } else if (activeTool === 'start') {
        ctx.beginPath();
        ctx.arc(sx, sy, 10, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0,200,240,0.4)';
        ctx.fill();
      } else if (activeTool === 'wall') {
        ctx.beginPath();
        ctx.arc(sx, sy, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#3a6090';
        ctx.fill();
      }
      ctx.restore();

      if (activeTool === 'wall' && eng.wallStart) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(eng.wallStart.x, eng.wallStart.y);
        ctx.lineTo(sx, sy);
        ctx.strokeStyle = 'rgba(58, 96, 144, 0.6)';
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.restore();
      }

      if (activeTool === 'path' && path.length > 0) {
        const last = path[path.length - 1];
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = 'rgba(0,200,240,0.5)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(last.x, last.y);
        ctx.lineTo(eng.mouse.x, eng.mouse.y);
        ctx.stroke();
        ctx.restore();
      }
    }

    const currentDrone = localRunning
      ? { x: eng.droneX, y: eng.droneY, angle: eng.droneAngle }
      : drone;
    if (currentDrone) {
      const { x: dx, y: dy, angle } = currentDrone;
      ctx.beginPath();
      ctx.arc(dx, dy, 70, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,200,240,0.03)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,200,240,0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(angle);
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([ax, ay]) => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(ax * 13, ay * 13);
        ctx.strokeStyle = '#005a80';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ax * 13, ay * 13, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0,200,240,0.7)';
        ctx.fill();
      });
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#00c8f0';
      ctx.fill();
      ctx.restore();
    }
  };

  useEffect(() => {
    if (!localRunning) drawCanvas();
  });

  const syncStateToContext = () => {
    const e = engineRef.current;
    if (e.started) {
      setDrone({ x: e.droneX, y: e.droneY, angle: e.droneAngle });
    }
    setScanTrail([...e.trail]);
    setScannedPallets(new Set(e.scanned));
    setMismatchFound(new Set(e.mismatch));
    setDamagedFound(new Set(e.damaged));
  };

  const handleFinish = () => {
    const e = engineRef.current;
    const s = stateRef.current;

    setLocalRunning(false);
    setRunning(false);
    if (e.animId) cancelAnimationFrame(e.animId);

    const sc = e.scanned.size;
    const pl = s.pallets.length;

    setHudMsg(`COMPLETE: ${sc} scanned`);
    if (s.addLog) s.addLog(`--- Done ---`, 'text-[#00c8f0]');

    syncStateToContext();

    if (s.setPatrolHistory) {
      s.setPatrolHistory(prev => [
        ...prev,
        {
          date: new Date().toLocaleString(),
          total: pl,
          scanned: sc,
          mismatches: e.mismatch.size,
          damaged: e.damaged.size,
          coverage: pl > 0 ? Math.round((sc / pl) * 100) : 0,
        },
      ]);
    }

    // Build / update inventory snapshot (driven from latest patrol)
    if (s.setInventoryData) {
      const now = new Date().toLocaleString();

      const rows = s.pallets.map((p, idx) => {
        const scanned = e.scanned.has(idx);
        const isMismatch = e.mismatch.has(idx);
        const isDamaged = e.damaged.has(idx);

        let wmsStatus = 'PENDING';
        if (scanned && !isMismatch && !isDamaged) wmsStatus = 'CONFIRMED';
        else if (scanned && isMismatch) wmsStatus = 'MISMATCH';
        else if (scanned && isDamaged) wmsStatus = 'DAMAGED';

        return {
          id: idx,
          location: `R${Math.floor(p.y / GRID) + 1}-C${Math.floor(p.x / GRID) + 1}`,
          license: `LIC-${String(idx + 1).padStart(4, '0')}`,
          lot: `LOT-${String(idx + 1).padStart(3, '0')}`,
          customer: `CUST-${((idx % 5) + 1).toString().padStart(3, '0')}`,
          description: 'Frozen Product',
          qty: 1,
          onHand: 1,
          pip: 0,
          available: 1,
          hold: 0,
          stat: 'OK',
          holdType: '',
          palletId: `PAL-${String(idx + 1).padStart(5, '0')}`,
          wmsStatus,
          lastScanned: scanned ? now : '',
        };
      });

      s.setInventoryData(rows);
    }
  };

  const simulationLoop = timestamp => {
    const e = engineRef.current;
    const s = stateRef.current;

    if (!e.started) return;

    const dt = Math.min(timestamp - e.lastTime, 50) / 1000;
    e.lastTime = timestamp;

    let activePath = s.userPath && s.userPath.length >= 2 ? s.userPath : [];

    if (activePath.length < 2) {
      if (!s.droneStart) {
        handleFinish();
        return;
      }
      activePath = [{ x: s.droneStart.x, y: s.droneStart.y }];
      const cols = Math.floor(canvasRef.current.width / (GRID * 4));
      for (let c = 0; c <= cols; c++) {
        const cx = GRID * 2 + c * GRID * 4;
        if (c % 2 === 0) {
          activePath.push({ x: cx, y: GRID * 2 });
          activePath.push({ x: cx, y: canvasRef.current.height - GRID * 2 });
        } else {
          activePath.push({ x: cx, y: canvasRef.current.height - GRID * 2 });
          activePath.push({ x: cx, y: GRID * 2 });
        }
      }
      activePath.push({ x: s.droneStart.x, y: s.droneStart.y });
    }

    if (e.pathIndex >= activePath.length - 1) {
      handleFinish();
      return;
    }

    const target = activePath[e.pathIndex + 1];
    const dx = target.x - e.droneX;
    const dy = target.y - e.droneY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const spd = Number(s.simSpeed) * 75;

    e.droneAngle = Math.atan2(dy, dx);

    if (dist < spd * dt) {
      e.droneX = target.x;
      e.droneY = target.y;
      e.pathIndex++;
    } else {
      e.droneX += (dx / dist) * spd * dt;
      e.droneY += (dy / dist) * spd * dt;
    }

    e.trail.push({ x: e.droneX, y: e.droneY });
    if (e.trail.length > 500) e.trail.shift();

    try {
      let foundNew = false;
      s.pallets.forEach((p, i) => {
        if (e.scanned.has(i)) return;
        const cx = p.x + p.w / 2;
        const cy = p.y + p.h / 2;
        const dDist = Math.sqrt((cx - e.droneX) ** 2 + (cy - e.droneY) ** 2);

        if (dDist <= 70) {
          e.scanned.add(i);
          foundNew = true;

          if (p.damaged) {
            e.damaged.add(i);
            if (s.addLog) s.addLog(`DAMAGED BARCODE pallet ${i + 1}`, 'text-[#ff8c00]');
          } else if (p.mismatch) {
            e.mismatch.add(i);
            if (s.addLog) s.addLog(`MISMATCH pallet ${i + 1}`, 'text-[#ff3a3a]');
          } else {
            if (s.addLog) s.addLog(`Pallet ${i + 1} confirmed`, 'text-[#00e878]');
          }
        }
      });

      if (foundNew) {
        setScannedPallets(new Set(e.scanned));
        setMismatchFound(new Set(e.mismatch));
        setDamagedFound(new Set(e.damaged));
      }
    } catch (err) {
      console.error('Scan error', err);
    }

    drawCanvas();
    e.animId = requestAnimationFrame(simulationLoop);
  };

  useEffect(() => {
    if (localRunning) {
      const e = engineRef.current;
      const s = stateRef.current;

      if (!e.started || hudMsg.includes('COMPLETE')) {
        e.pathIndex = 0;
        e.trail = [];
        e.scanned.clear();
        e.mismatch.clear();
        e.damaged.clear();
        e.started = true;

        if (s.droneStart) {
          e.droneX = s.droneStart.x;
          e.droneY = s.droneStart.y;
          e.droneAngle = 0;
        }
      }

      e.lastTime = performance.now();
      e.animId = requestAnimationFrame(simulationLoop);
    } else {
      if (engineRef.current.animId) cancelAnimationFrame(engineRef.current.animId);
      engineRef.current.started = false;
    }

    return () => {
      if (engineRef.current.animId) cancelAnimationFrame(engineRef.current.animId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localRunning]);

  const handleToggleSim = () => {
    if (localRunning) {
      setLocalRunning(false);
      setRunning(false);
      setHudMsg('PAUSED');
      syncStateToContext();
    } else {
      if (!droneStart) {
        addLog('Set start position!', 'text-[#ffc820]');
        setHudMsg('ERROR: Set start position');
        return;
      }

      const e = engineRef.current;
      if (hudMsg.includes('COMPLETE')) {
        e.started = false;
      }

      setLocalRunning(true);
      setRunning(true);
      setHudMsg('PATROL ACTIVE - Scanning aisles...');
      addLog('--- Patrol started ---', 'text-[#00c8f0]');
    }
  };

  const handleReset = () => {
    setLocalRunning(false);
    setRunning(false);
    const e = engineRef.current;
    if (e.animId) cancelAnimationFrame(e.animId);

    e.pathIndex = 0;
    e.trail = [];
    e.scanned.clear();
    e.mismatch.clear();
    e.damaged.clear();
    e.started = false;

    if (droneStart) {
      e.droneX = droneStart.x;
      e.droneY = droneStart.y;
      e.droneAngle = 0;
      setDrone({ x: droneStart.x, y: droneStart.y, angle: 0 });
    } else {
      setDrone(null);
    }

    syncStateToContext();
    setHudMsg('READY - Select a tool and draw your warehouse');
    addLog('Drone reset', 'text-[#6080a0]');
  };

  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current && containerRef.current) {
        canvasRef.current.width = containerRef.current.clientWidth;
        canvasRef.current.height = containerRef.current.clientHeight;
        drawCanvas();
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleCanvasClick = e => {
    if (localRunning) return;
    const r = canvasRef.current.getBoundingClientRect();
    const mx = e.clientX - r.left;
    const my = e.clientY - r.top;
    const sx = Math.round(mx / GRID) * GRID;
    const sy = Math.round(my / GRID) * GRID;

    if (activeTool === 'rack') {
      setRacks([...(racks || []), { x: sx, y: sy, w: GRID * 3, h: GRID }]);
      addLog('Rack placed');
    } else if (activeTool === 'pallet') {
      setPallets([
        ...(pallets || []),
        {
          x: sx + 5,
          y: sy + 5,
          w: GRID - 10,
          h: GRID - 10,
          mismatch: isMismatch,
          damaged: isDamaged,
        },
      ]);
      addLog('Pallet placed');
    } else if (activeTool === 'wall') {
      if (!engineRef.current.wallStart) {
        engineRef.current.wallStart = { x: sx, y: sy };
      } else {
        setWalls([
          ...(walls || []),
          {
            x1: engineRef.current.wallStart.x,
            y1: engineRef.current.wallStart.y,
            x2: sx,
            y2: sy,
          },
        ]);
        engineRef.current.wallStart = null;
      }
    } else if (activeTool === 'start') {
      setDroneStart({ x: sx, y: sy });
      setDrone({ x: sx, y: sy, angle: 0 });
      addLog('Start set');
    } else if (activeTool === 'path') {
      setUserPath([...(userPath || []), { x: mx, y: my }]);
    }
  };

  const handleMouseMove = e => {
    if (localRunning) return;
    const r = canvasRef.current.getBoundingClientRect();
    engineRef.current.mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
    const sx = Math.round(engineRef.current.mouse.x / GRID) * GRID;
    const sy = Math.round(engineRef.current.mouse.y / GRID) * GRID;
    setCoords(`X:${sx} Y:${sy} | TOOL:${activeTool.toUpperCase()}`);
    drawCanvas();
  };

  const toolButtons = [
    { id: 'rack', label: 'Rack Row' },
    { id: 'pallet', label: 'Pallet' },
    { id: 'wall', label: 'Wall (2 clicks)' },
    { id: 'path', label: 'Draw Path' },
    { id: 'start', label: 'Drone Start' },
  ];

  const totalPallets = pallets?.length || 0;
  const scannedCount = scannedPallets?.size || 0;
  const mismatchCount = mismatchFound?.size || 0;
  const damagedCount = damagedFound?.size || 0;
  const coverage = totalPallets
    ? `${Math.round((scannedCount / totalPallets) * 100)}%`
    : '0%';
  const pathPts = userPath?.length || 0;

  return (
    <div className="flex h-full w-full bg-[#070b10] text-[#b8cce0] font-mono">
      {/* Sidebar */}
      <div className="w-[210px] shrink-0 border-r border-[#1a3050] bg-[#0c1219] flex flex-col overflow-y-auto z-10">
        {/* Draw Tools */}
        <div className="p-3 border-b border-[#0f2040]">
          <div className="text-[0.58rem] text-[#00c8f0] tracking-[2px] uppercase mb-2">
            Draw Tools
          </div>
          <div className="flex flex-col gap-[3px]">
            {toolButtons.map(tool => (
              <button
                key={tool.id}
                onClick={() => {
                  setActiveTool(tool.id);
                  engineRef.current.wallStart = null;
                }}
                className={`p-[7px] text-left text-[0.73rem] border rounded-[2px] flex items-center gap-[7px] transition-colors ${
                  activeTool === tool.id
                    ? 'bg-[rgba(0,200,240,0.08)] border-[#00c8f0] text-[#00c8f0]'
                    : 'border-[#1a3050] text-[#6080a0] hover:text-white hover:border-[#00c8f0]'
                }`}
              >
                <MousePointer2 size={13} />
                <span>{tool.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Pallet Options */}
        <div className="p-3 border-b border-[#0f2040]">
          <div className="text-[0.58rem] text-[#00c8f0] tracking-[2px] uppercase mb-2">
            Pallet Options
          </div>
          <label className="flex items-center justify-between text-[0.72rem] text-[#6080a0] cursor-pointer mb-2">
            <span>Place as Mismatch</span>
            <input
              type="checkbox"
              checked={isMismatch}
              onChange={e => setIsMismatch(e.target.checked)}
            />
          </label>
          <label className="flex items-center justify-between text-[0.72rem] text-[#6080a0] cursor-pointer">
            <span>Place as Damaged Barcode</span>
            <input
              type="checkbox"
              checked={isDamaged}
              onChange={e => setIsDamaged(e.target.checked)}
            />
          </label>
          <div className="mt-[6px] text-[0.62rem] text-[#304860]">
            Mismatch = wrong WMS location. Damaged = barcode unreadable.
          </div>
        </div>

        {/* Controls */}
        <div className="p-3 border-b border-[#0f2040]">
          <div className="text-[0.58rem] text-[#00c8f0] tracking-[2px] uppercase mb-2">
            Controls
          </div>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[0.65rem] text-[#6080a0]">SPEED</span>
            <input
              type="range"
              min="1"
              max="12"
              value={simSpeed}
              onChange={e => setSimSpeed(e.target.value)}
              className="flex-1 accent-[#00c8f0]"
            />
            <span className="text-[0.65rem] text-[#00c8f0] w-6">{simSpeed}x</span>
          </div>
          <div className="flex flex-col gap-[4px]">
            <button
              onClick={handleToggleSim}
              className="p-[7px] bg-[rgba(0,232,120,0.06)] text-[#00e878] border border-[#0a2a1a] rounded-[2px] text-[0.73rem] flex items-center gap-[7px] hover:border-[#00e878]"
            >
              {localRunning ? <Pause size={13} /> : <Play size={13} />} Start Patrol
            </button>
            <button
              onClick={handleReset}
              className="p-[7px] text-[#b8cce0] border border-[#1a3050] rounded-[2px] text-[0.73rem] flex items-center gap-[7px] hover:bg-[rgba(0,200,240,0.08)] hover:text-[#00c8f0] hover:border-[#00c8f0] mt-1"
            >
              <RotateCcw size={13} /> Reset Drone
            </button>
            <button
              onClick={() => setUserPath([])}
              className="p-[7px] text-[#b8cce0] border border-[#1a3050] rounded-[2px] text-[0.73rem] flex items-center gap-[7px] hover:bg-[rgba(0,200,240,0.08)] hover:text-[#00c8f0] hover:border-[#00c8f0] mt-1"
            >
              <Trash2 size={13} /> Clear Path
            </button>
            <button
              onClick={() => {
                setRacks([]);
                setPallets([]);
                setWalls([]);
                setUserPath([]);
                setDroneStart(null);
                setDrone(null);
                engineRef.current.wallStart = null;
              }}
              className="p-[7px] text-[#ff6060] border border-[#2a1010] rounded-[2px] text-[0.73rem] flex items-center gap-[7px] hover:bg-[rgba(255,58,58,0.06)] hover:border-[#ff3a3a] mt-1"
            >
              <Trash2 size={13} /> Clear All
            </button>
          </div>
        </div>

        {/* Scan Stats + Event Log */}
        <div className="p-3 border-b border-[#0f2040] flex flex-col gap-3" style={{ flex: 1 }}>
          <div>
            <div className="text-[0.58rem] text-[#00c8f0] tracking-[2px] uppercase mb-2">
              Scan Stats
            </div>
            <div className="text-[0.7rem] space-y-1">
              <div className="flex justify-between border-b border-[rgba(26,48,80,0.4)] pb-[2px]">
                <span className="text-[#6080a0]">Pallets</span>
                <span className="font-mono text-[#00c8f0]">{totalPallets}</span>
              </div>
              <div className="flex justify-between border-b border-[rgba(26,48,80,0.4)] pb-[2px]">
                <span className="text-[#6080a0]">Scanned</span>
                <span className="font-mono text-[#00e878]">{scannedCount}</span>
              </div>
              <div className="flex justify-between border-b border-[rgba(26,48,80,0.4)] pb-[2px]">
                <span className="text-[#6080a0]">Mismatches</span>
                <span className="font-mono text-[#ff3a3a]">{mismatchCount}</span>
              </div>
              <div className="flex justify-between border-b border-[rgba(26,48,80,0.4)] pb-[2px]">
                <span className="text-[#6080a0]">Damaged</span>
                <span className="font-mono text-[#ff8c00]">{damagedCount}</span>
              </div>
              <div className="flex justify-between border-b border-[rgba(26,48,80,0.4)] pb-[2px]">
                <span className="text-[#6080a0]">Coverage</span>
                <span className="font-mono text-[#ffc820]">{coverage}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6080a0]">Path Pts</span>
                <span className="font-mono text-[#00c8f0]">{pathPts}</span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex-1 flex flex-col">
            <div className="text-[0.58rem] text-[#00c8f0] tracking-[2px] uppercase mb-2">
              Event Log
            </div>
            <div className="bg-[#040810] border border-[#0f2040] rounded-[2px] p-[6px] text-[0.58rem] font-mono text-[#b8cce0] h-[130px] overflow-y-auto">
              READY — Select a tool and draw your warehouse
              {/* If you render actual log lines, map over logLines here */}
            </div>
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div ref={containerRef} className="flex-1 relative overflow-hidden">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          onMouseMove={handleMouseMove}
          onContextMenu={e => {
            e.preventDefault();
            setUserPath((userPath || []).slice(0, -1));
          }}
          className="block bg-[#070b10] cursor-crosshair"
        />

        <div className="absolute top-[10px] left-1/2 -translate-x-1/2 bg-[rgba(7,11,16,0.92)] border border-[#1a3050] px-[14px] py-[4px] text-[0.6rem] text-[#00c8f0] font-mono tracking-widest rounded-[2px] pointer-events-none">
          {hudMsg}
        </div>

        <div className="absolute bottom-[10px] left-[12px] text-[0.58rem] text-[#304860] font-mono pointer-events-none">
          {coords}
        </div>
      </div>
    </div>
  );
}
