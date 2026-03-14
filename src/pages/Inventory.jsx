import { useState, useMemo } from 'react';
import { useSimulation } from '../SimulationContext';

export default function Inventory() {
  const { inventoryData } = useSimulation() || {};
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!inventoryData) return [];
    const term = search.trim().toLowerCase();
    if (!term) return inventoryData;
    return inventoryData.filter(row =>
      (row.location || '').toLowerCase().includes(term) ||
      (row.license || '').toLowerCase().includes(term) ||
      (row.customer || '').toLowerCase().includes(term)
    );
  }, [inventoryData, search]);

    const handleDownloadCSV = () => {
    if (!filtered || filtered.length === 0) return;

    const header = [
      'Opt',
      'Location',
      'License',
      'Lot Number',
      'Customer',
      'Description',
      'Quantity',
      'On-Hand',
      'PIP',
      'Available',
      'Hold',
      'Stat',
      'Hold Type',
      'Pallet-ID',
      'WMS Status',
      'Last Scanned',
    ];

    const rows = filtered.map(row => [
      '-', // Opt
      row.location || '',
      row.license || '',
      row.lot || '',
      row.customer || '',
      row.description || '',
      row.qty ?? '',
      row.onHand ?? '',
      row.pip ?? '',
      row.available ?? '',
      row.hold ?? '',
      row.stat || '',
      row.holdType || '',
      row.palletId || '',
      row.wmsStatus || '',
      row.lastScanned || '',
    ]);

    const csv = [header, ...rows]
      .map(r =>
        r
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
    a.download = `u-scs-inventory-${ts}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#070b10] text-[#b8cce0] p-4 gap-4 overflow-auto">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="font-['Barlow_Condensed'] tracking-[2px] text-[1.1rem] text-[#00c8f0] uppercase">
            Pallet Inventory
          </h2>
          <div className="mt-[3px] text-[0.68rem] text-[#6080a0] font-mono">
            Plant 550 &nbsp;&nbsp;|&nbsp;&nbsp; Location Maintenance
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search location, license, customer"
            className="bg-[#101820] border border-[#1a3050] rounded-[2px] text-[0.78rem] px-3 py-[6px] text-[#b8cce0] outline-none w-[220px] placeholder:text-[#304860]"
          />
          <button onClick={handleDownloadCSV} className="px-3 py-[6px] border border-[#00e878] text-[#00e878] text-[0.75rem] font-['Barlow_Condensed'] tracking-[1px] rounded-[2px]">
            ⬇ Download CSV
          </button>
        </div>
      </div>

      <div className="bg-[#0c1219] border border-[#1a3050] rounded-[3px] overflow-auto">
        <table className="w-full text-[0.68rem] font-mono border-collapse">
          <thead>
            <tr className="bg-[#060e18] border-b-2 border-[#1a3050] text-[#00c8f0] text-[0.6rem] uppercase tracking-[1px]">
              <Th>Opt</Th>
              <Th>Location</Th>
              <Th>License</Th>
              <Th>Lot Number</Th>
              <Th>Customer</Th>
              <Th>Description</Th>
              <Th className="text-right">Quantity</Th>
              <Th className="text-right">On-Hand</Th>
              <Th className="text-right">PIP</Th>
              <Th className="text-right">Available</Th>
              <Th className="text-right">Hold</Th>
              <Th>Stat</Th>
              <Th>Hold Type</Th>
              <Th>Pallet-ID</Th>
              <Th>WMS Status</Th>
              <Th>Last Scanned</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length > 0 ? (
              filtered.map((row, idx) => {
                const statusClass =
                  row.wmsStatus === 'CONFIRMED'
                    ? 'bg-[rgba(0,232,120,0.1)] text-[#00e878] border border-[rgba(0,232,120,0.3)]'
                    : row.wmsStatus === 'MISMATCH'
                    ? 'bg-[rgba(255,58,58,0.1)] text-[#ff3a3a] border border-[rgba(255,58,58,0.3)]'
                    : row.wmsStatus === 'DAMAGED'
                    ? 'bg-[rgba(255,140,0,0.1)] text-[#ff8c00] border border-[rgba(255,140,0,0.3)]'
                    : 'bg-[rgba(255,200,32,0.1)] text-[#ffc820] border border-[rgba(255,200,32,0.3)]';

                return (
                  <tr
                    key={idx}
                    className="border-b border-[#0f2040] hover:bg-[rgba(0,200,240,0.04)]"
                  >
                    <Td>-</Td>
                    <Td>{row.location}</Td>
                    <Td>{row.license}</Td>
                    <Td>{row.lot}</Td>
                    <Td>{row.customer}</Td>
                    <Td>{row.description}</Td>
                    <Td className="text-right">{row.qty}</Td>
                    <Td className="text-right">{row.onHand}</Td>
                    <Td className="text-right">{row.pip}</Td>
                    <Td className="text-right">{row.available}</Td>
                    <Td className="text-right">{row.hold}</Td>
                    <Td>{row.stat}</Td>
                    <Td>{row.holdType}</Td>
                    <Td>{row.palletId}</Td>
                    <Td>
                      <span className={`px-2 py-[1px] rounded-[2px] text-[0.6rem] uppercase tracking-[1px] ${statusClass}`}>
                        {row.wmsStatus || 'PENDING'}
                      </span>
                    </Td>
                    <Td>{row.lastScanned}</Td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={16} className="px-3 py-3 text-center text-[#6080a0]">
                  0 records
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="text-[0.7rem] text-[#6080a0] flex justify-between mt-1">
        <span>{filtered.length} records</span>
        <span className="font-mono text-[0.6rem] text-[#304860]">
          USCS Location Maintenance — Plant 550
        </span>
      </div>
    </div>
  );
}

function Th({ children, className = '' }) {
  return (
    <th className={`px-3 py-2 text-left border-r border-[#0f2040] last:border-r-0 ${className}`}>
      {children}
    </th>
  );
}

function Td({ children, className = '' }) {
  return (
    <td className={`px-3 py-[6px] border-r border-[rgba(26,48,80,0.3)] last:border-r-0 ${className}`}>
      {children}
    </td>
  );
}
