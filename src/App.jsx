import React, { useMemo, useState } from "react";
import { Ship, PackageCheck, CalendarDays, Pencil, Save, X, Plus, Search, Trash2 } from "lucide-react";
import "./style.css";

const STATUS_OPTIONS = [
  "Warehouse",
  "Loading",
  "Despatch to Port",
  "Shipped",
  "Arrived Port",
  "Declaration",
  "Delivery",
];

const initialShipments = [
  {
    id: 1,
    trackingNo: "KBN-10024",
    vesselDetails: "MV Ocean Pearl / Voyage OP-330",
    status: "Warehouse",
    etd: "2026-05-20",
    eta: "2026-05-27",
    customer: "ABC Trading",
  },
  {
    id: 2,
    trackingNo: "KBN-10025",
    vesselDetails: "MV Star Horizon / Voyage SH-882",
    status: "Shipped",
    etd: "2026-05-12",
    eta: "2026-05-19",
    customer: "Northwind Supplies",
  },
];

function StatusBadge({ status }) {
  return <span className="badge">{status}</span>;
}

export default function App() {
  const [shipments, setShipments] = useState(initialShipments);
  const [query, setQuery] = useState("");
  const [trackingQuery, setTrackingQuery] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({});

  const customerResult = useMemo(() => {
    const q = trackingQuery.trim().toLowerCase();
    if (!q) return null;
    return shipments.find((item) => item.trackingNo.toLowerCase() === q);
  }, [shipments, trackingQuery]);

  const filteredShipments = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return shipments;
    return shipments.filter((item) =>
      [item.trackingNo, item.vesselDetails, item.status, item.customer]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [shipments, query]);

  function startEdit(item) {
    setEditingId(item.id);
    setDraft({ ...item });
  }

  function saveEdit() {
    setShipments((items) =>
      items.map((item) => (item.id === editingId ? { ...draft } : item))
    );
    setEditingId(null);
  }

  function addShipment() {
    const nextId = shipments.length + 1;
    setShipments([
      {
        id: nextId,
        trackingNo: `KBN-${10000 + nextId}`,
        vesselDetails: "New Vessel",
        status: "Warehouse",
        etd: "2026-05-20",
        eta: "2026-05-27",
        customer: "New Customer",
      },
      ...shipments,
    ]);
  }

  return (
    <div className="container">
      <div className="header">
        <div>
          <h1>Logistics Shipping Tracking</h1>
          <p>Admin dashboard with customer tracking page</p>
        </div>
        <button className="primary" onClick={addShipment}>
          <Plus size={16} /> Add Shipment
        </button>
      </div>

      <div className="card">
        <h2>Customer Tracking</h2>
        <input
          placeholder="Enter Tracking Number"
          value={trackingQuery}
          onChange={(e) => setTrackingQuery(e.target.value)}
        />

        {customerResult && (
          <div className="tracking-box">
            <p><strong>Tracking:</strong> {customerResult.trackingNo}</p>
            <p><strong>Vessel:</strong> {customerResult.vesselDetails}</p>
            <p><strong>Status:</strong> {customerResult.status}</p>
            <p><strong>ETD:</strong> {customerResult.etd}</p>
            <p><strong>ETA:</strong> {customerResult.eta}</p>
          </div>
        )}
      </div>

      <div className="card">
        <div className="search-bar">
          <Search size={18} />
          <input
            placeholder="Search shipments"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <table>
          <thead>
            <tr>
              <th>Tracking</th>
              <th>Customer</th>
              <th>Vessel</th>
              <th>Status</th>
              <th>ETD</th>
              <th>ETA</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredShipments.map((item) => (
              <tr key={item.id}>
                <td>{editingId === item.id ? <input value={draft.trackingNo} onChange={(e)=>setDraft({...draft,trackingNo:e.target.value})}/> : item.trackingNo}</td>
                <td>{editingId === item.id ? <input value={draft.customer} onChange={(e)=>setDraft({...draft,customer:e.target.value})}/> : item.customer}</td>
                <td>{editingId === item.id ? <input value={draft.vesselDetails} onChange={(e)=>setDraft({...draft,vesselDetails:e.target.value})}/> : item.vesselDetails}</td>
                <td>
                  {editingId === item.id ? (
                    <select value={draft.status} onChange={(e)=>setDraft({...draft,status:e.target.value})}>
                      {STATUS_OPTIONS.map((s)=><option key={s}>{s}</option>)}
                    </select>
                  ) : (
                    <StatusBadge status={item.status} />
                  )}
                </td>
                <td>{editingId === item.id ? <input type="date" value={draft.etd} onChange={(e)=>setDraft({...draft,etd:e.target.value})}/> : item.etd}</td>
                <td>{editingId === item.id ? <input type="date" value={draft.eta} onChange={(e)=>setDraft({...draft,eta:e.target.value})}/> : item.eta}</td>
                <td>
                  {editingId === item.id ? (
                    <button className="primary" onClick={saveEdit}><Save size={14}/> Save</button>
                  ) : (
                    <button onClick={() => startEdit(item)}><Pencil size={14}/> Edit</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
