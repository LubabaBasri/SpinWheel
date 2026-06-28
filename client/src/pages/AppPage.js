import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getFriends, addFriend, updateFriend, deleteFriend,
  getPlaces, addPlace, updatePlace, deletePlace,
  getItems, addItem, updateItem, deleteItem,
  getSpinHistory, addSpinResult, deleteSpinResult
} from '../api';
import './AppPage.css';

const WHEEL_COLORS = ['#f97316', '#a855f7', '#22c55e'];

// ── FRIENDS ──────────────────────────────────────────────────────────────────
function FriendsPanel({ friends, setFriends }) {
  const [name, setName] = useState('');
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');
  const COLORS = ['#f97316', '#a855f7', '#22c55e', '#3b82f6', '#ef4444', '#eab308'];

  const load = async () => {
    const { data } = await getFriends();
    setFriends(data);
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const color = COLORS[friends.length % COLORS.length];
    await addFriend({ name: name.trim(), color });
    setName('');
    load();
  };

  const handleUpdate = async (id) => {
    if (!editName.trim()) return;
    await updateFriend(id, { name: editName, color: friends.find(f => f.id === id).color });
    setEditId(null);
    load();
  };

  const handleDelete = async (id) => {
    await deleteFriend(id);
    load();
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2 className="panel-title">👥 Friends</h2>
        <span className="panel-count">{friends.length}/6</span>
      </div>
      {friends.length < 3 && (
        <div className="panel-hint">Need at least 3 friends to spin the wheel!</div>
      )}
      <form className="add-form" onSubmit={handleAdd}>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Friend's name..." disabled={friends.length >= 6} />
        <button className="btn btn-primary btn-sm" type="submit" disabled={friends.length >= 6 || !name.trim()}>+ Add</button>
      </form>
      <div className="items-list">
        {friends.map((f) => (
          <div key={f.id} className="list-item">
            <div className="friend-avatar" style={{ background: f.color }}>{f.name.charAt(0).toUpperCase()}</div>
            {editId === f.id ? (
              <input className="edit-input" value={editName} onChange={e => setEditName(e.target.value)} autoFocus onKeyDown={e => e.key === 'Enter' && handleUpdate(f.id)} />
            ) : (
              <span className="item-name">{f.name}</span>
            )}
            <div className="item-actions">
              {editId === f.id ? (
                <>
                  <button className="btn btn-success btn-sm" onClick={() => handleUpdate(f.id)}>✓</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditId(null)}>✕</button>
                </>
              ) : (
                <>
                  <button className="btn btn-ghost btn-sm" onClick={() => { setEditId(f.id); setEditName(f.name); }}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(f.id)}>🗑</button>
                </>
              )}
            </div>
          </div>
        ))}
        {friends.length === 0 && <p className="empty-msg">No friends added yet.</p>}
      </div>
    </div>
  );
}

// ── PLACES ───────────────────────────────────────────────────────────────────
function PlacesPanel({ selectedPlace, setSelectedPlace }) {
  const [places, setPlaces] = useState([]);
  const [name, setName] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDate, setEditDate] = useState('');

  const load = async () => {
    const { data } = await getPlaces();
    setPlaces(data);
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await addPlace({ name: name.trim(), visit_date: date });
    setName('');
    load();
  };

  const handleUpdate = async (id) => {
    await updatePlace(id, { name: editName, visit_date: editDate });
    setEditId(null);
    load();
  };

  const handleDelete = async (id) => {
    if (selectedPlace?.id === id) setSelectedPlace(null);
    await deletePlace(id);
    load();
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2 className="panel-title">📍 Places</h2>
        <span className="panel-count">{places.length}</span>
      </div>
      <form className="add-form" onSubmit={handleAdd}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Restaurant or café name..." />
          <input type="date" value={date} onChange={e => setDate(e.target.value)} />
        </div>
        <button className="btn btn-primary btn-sm" type="submit" disabled={!name.trim()}>+ Add</button>
      </form>
      <div className="items-list">
        {places.map((p) => (
          <div key={p.id} className={`list-item clickable ${selectedPlace?.id === p.id ? 'selected' : ''}`} onClick={() => setSelectedPlace(p)}>
            <div className="place-icon">📍</div>
            {editId === p.id ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <input className="edit-input" value={editName} onChange={e => setEditName(e.target.value)} onClick={e => e.stopPropagation()} />
                <input type="date" className="edit-input" value={editDate} onChange={e => setEditDate(e.target.value)} onClick={e => e.stopPropagation()} />
              </div>
            ) : (
              <div style={{ flex: 1 }}>
                <div className="item-name">{p.name}</div>
                <div className="item-sub">{new Date(p.visit_date).toLocaleDateString()}</div>
              </div>
            )}
            <div className="item-actions" onClick={e => e.stopPropagation()}>
              {editId === p.id ? (
                <>
                  <button className="btn btn-success btn-sm" onClick={() => handleUpdate(p.id)}>✓</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditId(null)}>✕</button>
                </>
              ) : (
                <>
                  <button className="btn btn-ghost btn-sm" onClick={() => { setEditId(p.id); setEditName(p.name); setEditDate(p.visit_date?.split('T')[0] || ''); }}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>🗑</button>
                </>
              )}
            </div>
            {selectedPlace?.id === p.id && <div className="selected-badge">Active</div>}
          </div>
        ))}
        {places.length === 0 && <p className="empty-msg">No places added yet.</p>}
      </div>
    </div>
  );
}

// ── ITEMS ────────────────────────────────────────────────────────────────────
function ItemsPanel({ selectedPlace, totalBill, setTotalBill }) {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');

  const load = async () => {
    if (!selectedPlace) { setItems([]); setTotalBill(0); return; }
    const { data } = await getItems(selectedPlace.id);
    setItems(data);
    setTotalBill(data.reduce((sum, i) => sum + parseFloat(i.price), 0));
  };

  useEffect(() => { load(); }, [selectedPlace]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim() || !price) return;
    await addItem({ place_id: selectedPlace.id, name: name.trim(), price: parseFloat(price) });
    setName(''); setPrice('');
    load();
  };

  const handleUpdate = async (id) => {
    await updateItem(id, { name: editName, price: parseFloat(editPrice) });
    setEditId(null);
    load();
  };

  const handleDelete = async (id) => {
    await deleteItem(id);
    load();
  };

  if (!selectedPlace) {
    return (
      <div className="panel">
        <div className="panel-header"><h2 className="panel-title">🛒 Items</h2></div>
        <div className="panel-empty-state"><span>📍</span><p>Select a place first to add items</p></div>
      </div>
    );
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <h2 className="panel-title">🛒 Items</h2>
        <span className="panel-place-tag">{selectedPlace.name}</span>
      </div>
      <form className="add-form" onSubmit={handleAdd}>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Item name..." style={{ flex: 2 }} />
        <input type="number" value={price} onChange={e => setPrice(e.target.value)} placeholder="Rs." min="0" style={{ flex: 1 }} />
        <button className="btn btn-primary btn-sm" type="submit" disabled={!name.trim() || !price}>+ Add</button>
      </form>
      <div className="items-list">
        {items.map((item) => (
          <div key={item.id} className="list-item">
            <div className="item-dot" />
            {editId === item.id ? (
              <>
                <input className="edit-input" value={editName} onChange={e => setEditName(e.target.value)} style={{ flex: 2 }} />
                <input type="number" className="edit-input" value={editPrice} onChange={e => setEditPrice(e.target.value)} style={{ flex: 1 }} />
              </>
            ) : (
              <>
                <span className="item-name" style={{ flex: 1 }}>{item.name}</span>
                <span className="item-price">Rs. {parseFloat(item.price).toLocaleString()}</span>
              </>
            )}
            <div className="item-actions">
              {editId === item.id ? (
                <>
                  <button className="btn btn-success btn-sm" onClick={() => handleUpdate(item.id)}>✓</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditId(null)}>✕</button>
                </>
              ) : (
                <>
                  <button className="btn btn-ghost btn-sm" onClick={() => { setEditId(item.id); setEditName(item.name); setEditPrice(item.price); }}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item.id)}>🗑</button>
                </>
              )}
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="empty-msg">No items added yet.</p>}
      </div>
      {items.length > 0 && (
        <div className="total-bar">
          <span>Total Bill</span>
          <span className="total-amount">Rs. {totalBill.toLocaleString()}</span>
        </div>
      )}
    </div>
  );
}

// ── SPIN WHEEL ───────────────────────────────────────────────────────────────
function SpinWheel({ friends, totalBill, selectedPlace }) {
  const canvasRef = useRef(null);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState(null);
  const [history, setHistory] = useState([]);
  const rotationRef = useRef(0);

  const eligibleFriends = friends.slice(0, 3);
  const canSpin = eligibleFriends.length === 3 && totalBill > 0 && !spinning;

  const loadHistory = async () => {
    const { data } = await getSpinHistory();
    setHistory(data);
  };

  useEffect(() => { loadHistory(); }, []);
  useEffect(() => { drawWheel(rotationRef.current); }, [friends]);

  function drawWheel(angle) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const r = cx - 10;
    const sliceAngle = (2 * Math.PI) / 3;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (eligibleFriends.length < 3) {
      ctx.fillStyle = '#2a2a3e';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = '#8884a8';
      ctx.font = '14px DM Sans';
      ctx.textAlign = 'center';
      ctx.fillText('Need 3 friends', cx, cy - 8);
      ctx.fillText('& items to spin', cx, cy + 12);
      return;
    }

    for (let i = 0; i < 3; i++) {
      const start = angle + i * sliceAngle;
      const end = start + sliceAngle;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = WHEEL_COLORS[i];
      ctx.fill();
      ctx.strokeStyle = '#0a0a0f';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px Syne, sans-serif';
      ctx.fillText(eligibleFriends[i].name, r - 16, 6);
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, 2 * Math.PI);
    ctx.fillStyle = '#0a0a0f';
    ctx.fill();
    ctx.strokeStyle = '#2a2a3e';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#f97316';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🎡', cx, cy + 5);

    ctx.beginPath();
    ctx.moveTo(cx + r + 4, cy);
    ctx.lineTo(cx + r - 18, cy - 10);
    ctx.lineTo(cx + r - 18, cy + 10);
    ctx.closePath();
    ctx.fillStyle = '#fff';
    ctx.fill();
  }

  const spin = () => {
    if (!canSpin) return;
    setSpinning(true);
    setWinner(null);

    const extraSpins = 5 + Math.random() * 5;
    const stopAngle = Math.random() * 2 * Math.PI;
    const totalRotation = extraSpins * 2 * Math.PI + stopAngle;
    const duration = 4000;
    const startTime = performance.now();
    const startAngle = rotationRef.current;

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4);
      const currentAngle = startAngle + totalRotation * ease;
      rotationRef.current = currentAngle;
      drawWheel(currentAngle);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        const normalized = ((currentAngle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
        const sliceAngle = (2 * Math.PI) / 3;
        const pointerAngle = (2 * Math.PI - normalized) % (2 * Math.PI);
        const winnerIdx = Math.floor(pointerAngle / sliceAngle) % 3;
        const winnerFriend = eligibleFriends[winnerIdx];
        setWinner(winnerFriend);
        setSpinning(false);
        addSpinResult({
          winner_name: winnerFriend.name,
          total_bill: totalBill,
          place_name: selectedPlace?.name || 'Unknown'
        }).then(loadHistory);
      }
    };

    requestAnimationFrame(animate);
  };

  const handleDeleteHistory = async (id) => {
    await deleteSpinResult(id);
    loadHistory();
  };

  return (
    <div className="spin-panel">
      <div className="panel-header">
        <h2 className="panel-title">🎡 Spin the Wheel</h2>
      </div>

      {!canSpin && !spinning && (
        <div className="spin-requirements">
          <div className={`req ${friends.length >= 3 ? 'ok' : ''}`}>
            {friends.length >= 3 ? '✅' : '⏳'} At least 3 friends
          </div>
          <div className={`req ${totalBill > 0 ? 'ok' : ''}`}>
            {totalBill > 0 ? '✅' : '⏳'} Items added (bill &gt; Rs. 0)
          </div>
        </div>
      )}

      {totalBill > 0 && (
        <div className="spin-bill">
          <span>Bill to pay</span>
          <span className="spin-bill-amount">Rs. {totalBill.toLocaleString()}</span>
        </div>
      )}

      <div className="wheel-wrap">
        <canvas ref={canvasRef} width={280} height={280} style={{ display: 'block', margin: '0 auto' }} />
      </div>

      <button className={`spin-btn ${spinning ? 'spinning' : ''}`} onClick={spin} disabled={!canSpin}>
        {spinning ? 'Spinning...' : '🎡 SPIN!'}
      </button>

      {winner && (
        <div className="winner-card">
          <div className="winner-emoji">🎉</div>
          <div className="winner-name">{winner.name} pays!</div>
          <div className="winner-amount">Rs. {totalBill.toLocaleString()}</div>
          <div className="winner-sub">Better luck next time 😈</div>
        </div>
      )}

      {history.length > 0 && (
        <div className="history-section">
          <h3 className="history-title">📜 Spin History</h3>
          <div className="history-list">
            {history.map((h) => (
              <div key={h.id} className="history-item">
                <div>
                  <div className="history-winner">{h.winner_name}</div>
                  <div className="history-meta">{h.place_name} · Rs. {parseFloat(h.total_bill).toLocaleString()}</div>
                  <div className="history-date">{new Date(h.spun_at).toLocaleDateString()}</div>
                </div>
                <button className="btn btn-danger btn-sm" onClick={() => handleDeleteHistory(h.id)}>🗑</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── MAIN ─────────────────────────────────────────────────────────────────────
export default function AppPage() {
  const navigate = useNavigate();
  const [friends, setFriends] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [totalBill, setTotalBill] = useState(0);

  return (
    <div className="app-page">
      <header className="app-header">
        <div className="app-logo" onClick={() => navigate('/')}>← <span>Split</span>Easy</div>
        <div className="app-status">
          <span className={`status-dot ${friends.length >= 3 ? 'active' : ''}`} />
          {friends.length >= 3 ? `${friends.length} friends` : `${friends.length}/3 friends`}
          {selectedPlace && <> · <span className="status-place">{selectedPlace.name}</span></>}
          {totalBill > 0 && <> · <span className="status-bill">Rs. {totalBill.toLocaleString()}</span></>}
        </div>
      </header>

      <div className="flow-steps">
        {['👥 Friends', '📍 Place', '🛒 Items', '🎡 Spin'].map((s, i) => (
          <React.Fragment key={s}>
            <div className="flow-step">{s}</div>
            {i < 3 && <div className="flow-arrow">→</div>}
          </React.Fragment>
        ))}
      </div>

      <div className="app-grid">
        <FriendsPanel friends={friends} setFriends={setFriends} />
        <PlacesPanel selectedPlace={selectedPlace} setSelectedPlace={setSelectedPlace} />
        <ItemsPanel selectedPlace={selectedPlace} totalBill={totalBill} setTotalBill={setTotalBill} />
        <SpinWheel friends={friends} totalBill={totalBill} selectedPlace={selectedPlace} />
      </div>
    </div>
  );
}
