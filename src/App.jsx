import React, { useEffect, useMemo, useState } from "react";
import {
  Ship,
  PackageCheck,
  CalendarDays,
  Pencil,
  Save,
  X,
  Plus,
  Search,
  Trash2,
  LogOut,
  Lock,
  Home,
} from "lucide-react";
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

const defaultShipments = [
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

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "123456";

function loadShipments() {
  try {
    const saved = localStorage.getItem("shipments");
    return saved ? JSON.parse(saved) : defaultShipments;
  } catch {
    return defaultShipments;
  }
}

function StatusBadge({ status }) {
  return <span className="badge">{status}</span>;
}

function CustomerPage({ shipments }) {
  const [trackingQuery, setTrackingQuery] = useState("");

  const customerResult = useMemo(() => {
    const q = trackingQuery.trim().toLowerCase();
    if (!q) return null;
    return shipments.find((item) => item.trackingNo.toLowerCase() === q);
  }, [shipments, trackingQuery]);

  return (
    <div className="page customer-bg">
      <div className="customer-card">
        <div className="brand">
          <Ship size={32} />
          <div>
            <h1>Shipment Tracking</h1>
            <p>Enter your tracking number to check shipment status.</p>
          </div>
        </div>

        <div className="tracking-search">
          <input
            value={trackingQuery}
            onChange={(e) => setTrackingQuery(e.target.value)}
            placeholder="Enter tracking no. e.g. KBN-10024"
          />
          <button onClick={() => setTrackingQuery(trackingQuery.trim())}>Track</button>
        </div>

        {trackingQuery && customerResult && (
          <div className="result-card">
            <div>
              <span>Tracking No.</span>
              <strong>{customerResult.trackingNo}</strong>
            </div>
            <div>
              <span>Current Status</span>
              <StatusBadge status={customerResult.status} />
            </div>
            <div>
              <span>Vessel Details</span>
              <strong>{customerResult.vesselDetails}</strong>
            </div>
            <div>
              <span>ETD from Port</span>
              <strong>{customerResult.etd}</strong>
            </div>
            <div>
              <span>ETA Port</span>
              <strong>{customerResult.eta}</strong>
            </div>
          </div>
        )}

        {trackingQuery && !customerResult && (
          <div className="empty">No shipment found for this tracking number.</div>
        )}

        <a className="admin-link" href="/admin">
          <Lock size={14} /> Admin Login
        </a>
      </div>
    </div>
  );
}

function LoginPage({ onLogin }) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      localStorage.setItem("adminLoggedIn", "true");
      onLogin();
    } else {
      setError("Wrong username or password.");
    }
  }

  return (
    <div className="page login-bg">
      <form className="login-card" onSubmit={handleSubmit}>
        <Lock size={34} />
        <h1>Admin Login</h1>
        <p>Login to edit shipment records.</p>

        <label>Username</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Default: 123456"
        />

        {error && <div className="error">{error}</div>}

        <button className="primary full" type="submit">Login</button>
        <a className="back-link" href="/">
          <Home size={14} /> Back to customer tracking
        </a>
      </form>
    </div>
  );
}

function AdminPage({ shipments, setShipments, onLogout }) {
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({});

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

  const stats = useMemo(() => {
    return {
      total: shipments.length,
      shipped: shipments.filter((s) => s.status === "Shipped").length,
      delivered: shipments.filter((s) => s.status === "Delivery").length,
    };
  }, [shipments]);

  function startEdit(item) {
    setEditingId(item.id);
    setDraft({ ...item });
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft({});
  }

  function saveEdit() {
    setShipments((items) =>
      items.map((item) => (item.id === editingId ? { ...draft } : item))
    );
    cancelEdit();
  }

  function addShipment() {
    const nextId = Math.max(0, ...shipments.map((s) => s.id)) + 1;
    const newShipment = {
      id: nextId,
      trackingNo: `KBN-${String(10000 + nextId).padStart(5, "0")}`,
      vesselDetails: "New Vessel / Voyage No.",
      status: "Warehouse",
      etd: new Date().toISOString().slice(0, 10),
      eta: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      customer: "New Customer",
    };
    setShipments((items) => [newShipment, ...items]);
    startEdit(newShipment);
  }

  function deleteShipment(id) {
    setShipments((items) => items.filter((item) => item.id !== id));
    if (editingId === id) cancelEdit();
  }

  function updateDraft(field, value) {
    setDraft((prev) => ({ ...prev, [field]: value }));
  }

  return (
    <div className="admin-page">
      <div className="admin-wrap">
        <div className="admin-header">
          <div>
            <div className="pill"><Ship size={16} /> KD Express Logistics Admin Panel</div>
            <h1>Shipping Tracking Admin</h1>
            <p>Edit vessel details, shipment status, ETD, and ETA.</p>
          </div>
          <div className="header-actions">
            <a className="outline-btn" href="/">Customer Page</a>
            <button className="danger" onClick={onLogout}>
              <LogOut size={16} /> Logout
            </button>
            <button className="primary" onClick={addShipment}>
              <Plus size={16} /> Add Shipment
            </button>
          </div>
        </div>

        <div className="stats">
          <div className="stat"><PackageCheck /><span>Total</span><strong>{stats.total}</strong></div>
          <div className="stat"><Ship /><span>Shipped</span><strong>{stats.shipped}</strong></div>
          <div className="stat"><CalendarDays /><span>Delivered</span><strong>{stats.delivered}</strong></div>
        </div>

        <div className="table-card">
          <div className="table-top">
            <h2>Shipment Records</h2>
            <div className="search-box">
              <Search size={17} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tracking, vessel, status..."
              />
            </div>
          </div>

          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Tracking No.</th>
                  <th>Customer</th>
                  <th>Vessel Details</th>
                  <th>Status</th>
                  <th>ETD</th>
                  <th>ETA</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredShipments.map((item) => {
                  const isEditing = editingId === item.id;
                  return (
                    <tr key={item.id}>
                      <td>{isEditing ? <input value={draft.trackingNo} onChange={(e) => updateDraft("trackingNo", e.target.value)} /> : item.trackingNo}</td>
                      <td>{isEditing ? <input value={draft.customer} onChange={(e) => updateDraft("customer", e.target.value)} /> : item.customer}</td>
                      <td>{isEditing ? <input value={draft.vesselDetails} onChange={(e) => updateDraft("vesselDetails", e.target.value)} /> : item.vesselDetails}</td>
                      <td>
                        {isEditing ? (
                          <select value={draft.status} onChange={(e) => updateDraft("status", e.target.value)}>
                            {STATUS_OPTIONS.map((status) => <option key={status}>{status}</option>)}
                          </select>
                        ) : (
                          <StatusBadge status={item.status} />
                        )}
                      </td>
                      <td>{isEditing ? <input type="date" value={draft.etd} onChange={(e) => updateDraft("etd", e.target.value)} /> : item.etd}</td>
                      <td>{isEditing ? <input type="date" value={draft.eta} onChange={(e) => updateDraft("eta", e.target.value)} /> : item.eta}</td>
                      <td>
                        <div className="row-actions">
                          {isEditing ? (
                            <>
                              <button className="primary small" onClick={saveEdit}><Save size={14} /> Save</button>
                              <button className="small" onClick={cancelEdit}><X size={14} /> Cancel</button>
                            </>
                          ) : (
                            <>
                              <button className="small" onClick={() => startEdit(item)}><Pencil size={14} /> Edit</button>
                              <button className="danger small" onClick={() => deleteShipment(item.id)}><Trash2 size={14} /> Delete</button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredShipments.length === 0 && <div className="empty">No shipment records found.</div>}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [shipments, setShipments] = useState(loadShipments);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(
    localStorage.getItem("adminLoggedIn") === "true"
  );

  useEffect(() => {
    localStorage.setItem("shipments", JSON.stringify(shipments));
  }, [shipments]);

  function logout() {
    localStorage.removeItem("adminLoggedIn");
    setIsAdminLoggedIn(false);
  }

  const path = window.location.pathname;

  if (path.startsWith("/admin")) {
    if (!isAdminLoggedIn) {
      return <LoginPage onLogin={() => setIsAdminLoggedIn(true)} />;
    }
    return <AdminPage shipments={shipments} setShipments={setShipments} onLogout={logout} />;
  }

  return <CustomerPage shipments={shipments} />;
}
