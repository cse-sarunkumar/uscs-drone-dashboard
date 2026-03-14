import { useMemo, useState } from 'react';
import { useSimulation } from '../SimulationContext';

export default function Analytics() {
  const { patrolHistory } = useSimulation() || {};

  const totals = useMemo(() => {
    if (!patrolHistory || patrolHistory.length === 0) {
      return { runs: 0, avgCoverage: 0, totalMismatch: 0, totalDamaged: 0, mismatchRate: 0 };
    }

    const runs = patrolHistory.length;
    let covSum = 0;
    let mismatchSum = 0;
    let damagedSum = 0;
    let scannedSum = 0;

    patrolHistory.forEach(r => {
      covSum += r.coverage || 0;
      mismatchSum += r.mismatches || 0;
      damagedSum += r.damaged || 0;
      scannedSum += r.scanned || 0;
    });

    const avgCoverage = Math.round(covSum / runs) || 0;
    const mismatchRate = scannedSum ? Math.round((mismatchSum / scannedSum) * 100) : 0;

    return {
      runs,
      avgCoverage,
      totalMismatch: mismatchSum,
      totalDamaged: damagedSum,
      mismatchRate,
    };
  }, [patrolHistory]);

  const handleExportCSV = () => {
    if (!patrolHistory || patrolHistory.length === 0) return;

    const header = [
      'Run',
      'Date',
      'Total Pallets',
      'Scanned',
      'Mismatches',
      'Damaged',
      'Coverage (%)',
    ];

    const rows = patrolHistory.map((r, idx) => [
      idx + 1,
      r.date || '',
      r.total ?? '',
      r.scanned ?? '',
      r.mismatches ?? '',
      r.damaged ?? '',
      r.coverage ?? '',
    ]);

    const csv = [header, ...rows]
      .map(row =>
        row
          .map(val => {
            const s = String(val ?? '');
            return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
          })
          .join(',')
      )
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const ts = new Date().toISOString().replace(/[:.]/g, '-');
    a.href = url;
    a.download = `u-scs-patrol-analytics-${ts}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = () => {
    window.print();
  };

  const chartData = useMemo(() => {
    const runs = patrolHistory || [];
    const labels = runs.map((_, i) => `Run ${i + 1}`);
    const scanned = runs.map(r => r.scanned || 0);
    const mismatches = runs.map(r => r.mismatches || 0);
    const damaged = runs.map(r => r.damaged || 0);
    const coverage = runs.map(r => r.coverage || 0);

    const cumulativeIssues = [];
    let cum = 0;
    runs.forEach(r => {
      cum += (r.mismatches || 0) + (r.damaged || 0);
      cumulativeIssues.push(cum);
    });

    const totalScanned = scanned.reduce((a, b) => a + b, 0);
    const totalMismatch = mismatches.reduce((a, b) => a + b, 0);
    const totalDamaged = damaged.reduce((a, b) => a + b, 0);
    const totalOk = totalScanned - totalMismatch - totalDamaged;

    return {
      labels,
      scanned,
      mismatches,
      damaged,
      coverage,
      cumulativeIssues,
      totalOk: Math.max(totalOk, 0),
      totalMismatch,
      totalDamaged,
    };
  }, [patrolHistory]);

  return (
    <div className="flex-1 flex flex-col bg-[#070b10] text-[#b8cce0] p-4 gap-4 overflow-auto">
      <div className="flex items-center justify-between">
        <h2 className="font-['Barlow_Condensed'] tracking-[2px] text-[1.1rem] text-[#00c8f0] uppercase">
          Patrol Analytics
        </h2>
        <div className="flex gap-2">
          <button
            onClick={handleExportCSV}
            className="px-3 py-[6px] border border-[#00e878] text-[#00e878] text-[0.75rem] font-['Barlow_Condensed'] tracking-[1px] rounded-[2px]"
          >
            ⬇ Export CSV
          </button>
          <button
            onClick={handleExportPDF}
            className="px-3 py-[6px] border border-[#ff6030] text-[#ff6030] text-[0.75rem] font-['Barlow_Condensed'] tracking-[1px] rounded-[2px]"
          >
            ⬇ Export PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-3 text-[0.7rem]">
        <KpiCard label="Total Patrols" value={totals.runs} color="blue" sub="lifetime runs" />
        <KpiCard label="Avg Coverage" value={`${totals.avgCoverage}%`} color="green" sub="pallets confirmed" />
        <KpiCard label="Total Mismatches" value={totals.totalMismatch} color="red" sub="WMS errors found" />
        <KpiCard label="Damaged Barcodes" value={totals.totalDamaged} color="orange" sub="unreadable labels" />
        <KpiCard label="Mismatch Rate" value={`${totals.mismatchRate}%`} color="yellow" sub="of scanned pallets" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <ChartCard title="Pallets Scanned Per Patrol">
          <BarSparkline
            values={chartData.scanned}
            labels={chartData.labels}
            color="#00c8f0"
            tooltipLabel="Scanned"
          />
        </ChartCard>
        <ChartCard title="Mismatches & Damaged Per Patrol">
          <StackedBarSparkline
            mismatches={chartData.mismatches}
            damaged={chartData.damaged}
            labels={chartData.labels}
          />
        </ChartCard>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <ChartCard title="Coverage Rate Trend">
          <LineSparkline
            values={chartData.coverage}
            labels={chartData.labels}
            color="#00e878"
            maxValue={100}
            yLabel="Coverage %"
          />
        </ChartCard>

        <ChartCard title="Scan Result Breakdown">
          <PieBreakdown
            ok={chartData.totalOk}
            mismatch={chartData.totalMismatch}
            damaged={chartData.totalDamaged}
          />
        </ChartCard>

        <ChartCard title="Cumulative Issues Found">
          <LineSparkline
            values={chartData.cumulativeIssues}
            labels={chartData.labels}
            color="#ff6030"
            maxValue={Math.max(...chartData.cumulativeIssues, 1)}
            yLabel="Issues"
          />
        </ChartCard>
      </div>
    </div>
  );
}

function KpiCard({ label, value, color, sub }) {
  const colorMap = {
    blue: '#00c8f0',
    green: '#00e878',
    red: '#ff3a3a',
    yellow: '#ffc820',
    orange: '#ff8c00',
  };
  const c = colorMap[color] || '#00c8f0';

  return (
    <div className="bg-[#0c1219] border border-[#1a3050] rounded-[3px] p-3 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ backgroundColor: c }} />
      <div className="text-[0.62rem] text-[#6080a0] tracking-[1px] uppercase mb-1">{label}</div>
      <div className="font-['Barlow_Condensed'] text-[2rem]" style={{ color: c }}>
        {value}
      </div>
      <div className="text-[0.65rem] text-[#6080a0] mt-1">{sub}</div>
    </div>
  );
}

function ChartCard({ title, children }) {
  return (
    <div className="bg-[#0c1219] border border-[#1a3050] rounded-[3px] p-3">
      <div className="text-[0.72rem] text-[#6080a0] font-['Barlow_Condensed'] tracking-[1.5px] uppercase mb-2">
        {title}
      </div>
      <div className="relative h-[220px] flex flex-col items-stretch justify-between">
        {children}
      </div>
    </div>
  );
}

// ----- BAR CHART WITH HOVER -----

function BarSparkline({ values, labels, color, tooltipLabel }) {
  const w = 260;
  const h = 160;
  const [hover, setHover] = useState(null);

  if (!values || values.length === 0) {
    return <EmptyChartLabel />;
  }
  const max = Math.max(...values, 1);
  const n = values.length;
  const barWidth = w / Math.max(n * 1.7, 1);

  return (
    <div className="relative flex flex-col items-stretch w-full h-full">
      <svg width={w} height={h}>
        <rect x="0" y="0" width={w} height={h} fill="transparent" />
        <line
          x1="40"
          y1={h - 30}
          x2={w - 5}
          y2={h - 30}
          stroke="rgba(96,128,160,0.5)"
          strokeWidth="1"
        />
        {values.map((v, i) => {
          const xCenter = 40 + (i + 0.5) * ((w - 50) / n);
          const barH = (v / max) * (h - 60);
          const y = h - 30 - barH;
          const label = labels && labels[i] ? labels[i] : `Run ${i + 1}`;
          const isHover = hover && hover.index === i;

          return (
            <g key={i}>
              <rect
                x={xCenter - barWidth / 2}
                y={y}
                width={barWidth}
                height={barH}
                rx="2"
                fill={color}
                opacity={isHover ? 1 : 0.85}
                onMouseEnter={() =>
                  setHover({
                    index: i,
                    x: xCenter,
                    y,
                    value: v,
                    label,
                    series: tooltipLabel || 'Value',
                  })
                }
                onMouseLeave={() => setHover(null)}
              />
              <text
                x={xCenter}
                y={y - 4}
                textAnchor="middle"
                fontSize="9"
                fill="#b8cce0"
              >
                {v}
              </text>
              <text
                x={xCenter}
                y={h - 12}
                textAnchor="middle"
                fontSize="8"
                fill="#6080a0"
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>

      {hover && (
        <div
          className="pointer-events-none absolute bg-[#040810] border border-[#1a3050] text-[0.7rem] text-[#b8cce0] px-2 py-1 rounded-[2px] shadow-lg"
          style={{
            left: `${(hover.x / w) * 100}%`,
            top: `${(hover.y / h) * 100}%`,
            transform: 'translate(-50%, -120%)',
            whiteSpace: 'nowrap',
          }}
        >
          <div className="font-mono">{hover.label}</div>
          <div className="font-mono text-[#00c8f0]">
            {hover.series}: {hover.value}
          </div>
        </div>
      )}
    </div>
  );
}

// ----- STACKED BAR WITH HOVER -----

function StackedBarSparkline({ mismatches, damaged, labels }) {
  const w = 260;
  const h = 160;
  const [hover, setHover] = useState(null);

  const n = Math.max(mismatches.length, damaged.length);
  if (!n) return <EmptyChartLabel />;

  const max = Math.max(
    1,
    ...Array.from({ length: n }, (_, i) => (mismatches[i] || 0) + (damaged[i] || 0))
  );
  const barWidth = w / Math.max(n * 1.7, 1);

  return (
    <div className="relative w-full h-full">
      <svg width={w} height={h}>
        <rect x="0" y="0" width={w} height={h} fill="transparent" />
        <line
          x1="40"
          y1={h - 30}
          x2={w - 5}
          y2={h - 30}
          stroke="rgba(96,128,160,0.5)"
          strokeWidth="1"
        />
        {Array.from({ length: n }, (_, i) => {
          const mis = mismatches[i] || 0;
          const dmg = damaged[i] || 0;
          const total = mis + dmg;
          const totalH = (total / max) * (h - 60);
          const misH = total === 0 ? 0 : (mis / total) * totalH;
          const dmgH = totalH - misH;
          const xCenter = 40 + (i + 0.5) * ((w - 50) / n);
          const baseY = h - 30;
          const label = labels && labels[i] ? labels[i] : `Run ${i + 1}`;
          const isHover = hover && hover.index === i;

          const hoverX = xCenter;
          const hoverY = baseY - totalH;

          return (
            <g key={i}>
              <rect
                x={xCenter - barWidth / 2}
                y={baseY - dmgH}
                width={barWidth}
                height={dmgH}
                rx="2"
                fill="#ff8c00"
                opacity={isHover ? 1 : 0.9}
              />
              <rect
                x={xCenter - barWidth / 2}
                y={baseY - dmgH - misH}
                width={barWidth}
                height={misH}
                rx="2"
                fill="#ff3a3a"
                opacity={isHover ? 1 : 0.85}
              />
              <rect
                x={xCenter - barWidth / 2}
                y={paddingClamp(baseY - totalH, 0, h)}
                width={barWidth}
                height={totalH}
                fill="transparent"
                onMouseEnter={() =>
                  setHover({
                    index: i,
                    x: hoverX,
                    y: hoverY,
                    total,
                    mismatch: mis,
                    damaged: dmg,
                    label,
                  })
                }
                onMouseLeave={() => setHover(null)}
              />
              <text
                x={xCenter}
                y={baseY - totalH - 4}
                textAnchor="middle"
                fontSize="9"
                fill="#b8cce0"
              >
                {total}
              </text>
              <text
                x={xCenter}
                y={h - 12}
                textAnchor="middle"
                fontSize="8"
                fill="#6080a0"
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>

      {hover && (
        <div
          className="pointer-events-none absolute bg-[#040810] border border-[#1a3050] text-[0.7rem] text-[#b8cce0] px-2 py-1 rounded-[2px] shadow-lg"
          style={{
            left: `${(hover.x / w) * 100}%`,
            top: `${(hover.y / h) * 100}%`,
            transform: 'translate(-50%, -120%)',
            whiteSpace: 'nowrap',
          }}
        >
          <div className="font-mono">{hover.label}</div>
          <div className="font-mono text-[#ff3a3a]">Mismatch: {hover.mismatch}</div>
          <div className="font-mono text-[#ff8c00]">Damaged: {hover.damaged}</div>
          <div className="font-mono text-[#00c8f0]">Total: {hover.total}</div>
        </div>
      )}
    </div>
  );
}

// ----- LINE CHART WITH HOVER (unchanged) -----

function LineSparkline({ values, labels, color, maxValue, yLabel }) {
  const w = 260;
  const h = 180;
  const paddingLeft = 40;
  const paddingBottom = 30;
  const paddingTop = 20;
  const paddingRight = 10;

  const [hover, setHover] = useState(null);

  if (!values || values.length === 0) return <EmptyChartLabel />;

  const max = maxValue || Math.max(...values, 1);
  const min = 0;
  const n = values.length;
  const plotWidth = w - paddingLeft - paddingRight;
  const plotHeight = h - paddingTop - paddingBottom;
  const stepX = n === 1 ? plotWidth : plotWidth / (n - 1);

  const pts = values.map((v, i) => {
    const x = paddingLeft + i * stepX;
    const norm = (v - min) / (max - min || 1);
    const y = paddingTop + (1 - norm) * plotHeight;
    return { x, y, v, i };
  });

  const pathD =
    'M ' +
    pts
      .map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' L ');

  const yTicks = 4;
  const yStep = (max - min) / yTicks;
  const yTickVals = Array.from({ length: yTicks + 1 }, (_, i) => min + i * yStep);

  return (
    <div className="relative w-full h-full">
      <svg width={w} height={h}>
        <rect x="0" y="0" width={w} height={h} fill="transparent" />

        <line
          x1={paddingLeft}
          y1={paddingTop}
          x2={paddingLeft}
          y2={h - paddingBottom}
          stroke="rgba(96,128,160,0.6)"
          strokeWidth="1"
        />
        <line
          x1={paddingLeft}
          y1={h - paddingBottom}
          x2={w - paddingRight}
          y2={h - paddingBottom}
          stroke="rgba(96,128,160,0.6)"
          strokeWidth="1"
        />

        {yTickVals.map((val, idx) => {
          const norm = (val - min) / (max - min || 1);
          const y = paddingTop + (1 - norm) * plotHeight;
          return (
            <g key={idx}>
              <line
                x1={paddingLeft - 4}
                y1={y}
                x2={paddingLeft}
                y2={y}
                stroke="rgba(96,128,160,0.6)"
                strokeWidth="1"
              />
              <text
                x={paddingLeft - 6}
                y={y + 3}
                textAnchor="end"
                fontSize="8"
                fill="#6080a0"
              >
                {Math.round(val)}
              </text>
            </g>
          );
        })}

        {yLabel && (
          <text
            x={10}
            y={paddingTop + plotHeight / 2}
            textAnchor="middle"
            fontSize="9"
            fill="#6080a0"
            transform={`rotate(-90 10 ${paddingTop + plotHeight / 2})`}
          >
            {yLabel}
          </text>
        )}

        {pts.map((p, idx) => {
          const label = labels && labels[idx] ? labels[idx] : `Run ${idx + 1}`;
          return (
            <text
              key={idx}
              x={p.x}
              y={h - 12}
              textAnchor="middle"
              fontSize="8"
              fill="#6080a0"
            >
              {label}
            </text>
          );
        })}

        <path d={pathD} fill="none" stroke={color} strokeWidth="2" />

        {pts.map(p => {
          const label = labels && labels[p.i] ? labels[p.i] : `Run ${p.i + 1}`;
          const isHover = hover && hover.index === p.i;
          return (
            <g key={p.i}>
              <circle
                cx={p.x}
                cy={p.y}
                r={isHover ? 5 : 3}
                fill={color}
                onMouseEnter={() =>
                  setHover({
                    index: p.i,
                    x: p.x,
                    y: p.y,
                    value: p.v,
                    label,
                  })
                }
                onMouseLeave={() => setHover(null)}
              />
              <rect
                x={p.x - stepX / 2}
                y={paddingTop}
                width={stepX}
                height={plotHeight}
                fill="transparent"
                onMouseEnter={() =>
                  setHover({
                    index: p.i,
                    x: p.x,
                    y: p.y,
                    value: p.v,
                    label,
                  })
                }
                onMouseLeave={() => setHover(null)}
              />
            </g>
          );
        })}
      </svg>

      {hover && (
        <div
          className="pointer-events-none absolute bg-[#040810] border border-[#1a3050] text-[0.7rem] text-[#b8cce0] px-2 py-1 rounded-[2px] shadow-lg"
          style={{
            left: `${(hover.x / w) * 100}%`,
            top: `${(hover.y / h) * 100}%`,
            transform: 'translate(-50%, -120%)',
            whiteSpace: 'nowrap',
          }}
        >
          <div className="font-mono">{hover.label}</div>
          <div className="font-mono text-[#00c8f0]">{hover.value}</div>
        </div>
      )}
    </div>
  );
}

// ----- PIE WITH HOVER -----

function PieBreakdown({ ok, mismatch, damaged }) {
  const total = ok + mismatch + damaged;
  const [hover, setHover] = useState(null);

  if (!total) return <EmptyChartLabel />;

  const r = 45;
  const cx = 60;
  const cy = 60;
  const circ = 2 * Math.PI * r;

  const okFrac = ok / total;
  const misFrac = mismatch / total;
  const dmgFrac = damaged / total;

  const okLen = okFrac * circ;
  const misLen = misFrac * circ;
  const dmgLen = dmgFrac * circ;

  const okOffset = 0;
  const misOffset = okOffset + okLen;
  const dmgOffset = misOffset + misLen;

  const w = 130;
  const h = 130;

  const segments = [
    { key: 'ok', value: ok, color: '#00e878', len: okLen, offset: okOffset, label: 'Confirmed' },
    { key: 'mismatch', value: mismatch, color: '#ff3a3a', len: misLen, offset: misOffset, label: 'Mismatches' },
    { key: 'damaged', value: damaged, color: '#ff8c00', len: dmgLen, offset: dmgOffset, label: 'Damaged' },
  ];

  return (
    <div className="relative flex items-center gap-4 w-full h-full">
      <svg width={w} height={h}>
        <g transform={`translate(${cx},${cy}) rotate(-90)`}>
          <circle
            r={r}
            fill="none"
            stroke="rgba(26,48,80,0.8)"
            strokeWidth="16"
          />
          {segments.map(seg =>
            seg.len > 0 ? (
              <circle
                key={seg.key}
                r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth="16"
                strokeDasharray={`${seg.len} ${circ - seg.len}`}
                strokeDashoffset={-seg.offset}
                onMouseEnter={() =>
                  setHover({
                    key: seg.key,
                    label: seg.label,
                    value: seg.value,
                    x: cx,
                    y: cy - r - 10,
                    color: seg.color,
                  })
                }
                onMouseLeave={() => setHover(null)}
              />
            ) : null
          )}
        </g>
        <text
          x={cx}
          y={cy}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="12"
          fill="#b8cce0"
        >
          {total}
        </text>
        <text
          x={cx}
          y={cy + 16}
          textAnchor="middle"
          fontSize="9"
          fill="#6080a0"
        >
          pallets
        </text>
      </svg>

      <div className="flex flex-col gap-1 text-[0.7rem]">
        <LegendRow color="#00e878" label="Confirmed" value={ok} />
        <LegendRow color="#ff3a3a" label="Mismatches" value={mismatch} />
        <LegendRow color="#ff8c00" label="Damaged" value={damaged} />
      </div>

      {hover && (
        <div
          className="pointer-events-none absolute bg-[#040810] border border-[#1a3050] text-[0.7rem] text-[#b8cce0] px-2 py-1 rounded-[2px] shadow-lg"
          style={{
            left: '50%',
            top: '0%',
            transform: 'translate(-50%, 0)',
            whiteSpace: 'nowrap',
          }}
        >
          <div className="font-mono" style={{ color: hover.color }}>
            {hover.label}
          </div>
          <div className="font-mono text-[#b8cce0]">{hover.value}</div>
        </div>
      )}
    </div>
  );
}

function LegendRow({ color, label, value }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <span
          className="inline-block w-3 h-3 rounded-[2px]"
          style={{ backgroundColor: color }}
        />
        <span className="text-[#b8cce0]">{label}</span>
      </div>
      <span className="font-mono text-[#b8cce0]">{value}</span>
    </div>
  );
}

function EmptyChartLabel() {
  return (
    <div className="text-[0.7rem] text-[#304860]">
      No patrols yet. Run a patrol to see charts.
    </div>
  );
}

// small helper for stacked bar
function paddingClamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}
