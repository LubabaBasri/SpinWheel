import { useState, useEffect } from 'react';
import { friendService, placeService, itemService } from '../services/api';
import './ManagePage.css';

const COLORS = [
  '#7c3aed','#ec4899','#f59e0b','#10b981',
  '#3b82f6','#ef4444','#8b5cf6','#f472b6',
];

export default function ManagePage() {
  const [friends, setFriends] = useState([]);
  const [places,  setPlaces]  = useState([]);
  const [items,   setItems]   = useState([]);
  const [activeTab, setActiveTab] = useState('friends');
  const [toast, setToast] = useState(null);

  // Modals
  const [modal, setModal] = useState(null); // { type, data }

  // Selected place for items
  const [activePlaceId, setActivePlaceId] = useState(null);

  // Forms
  const [friendForm, setFriendForm] = useState({ name: '', color: '#7c3aed' });
  const [placeForm,  setPlaceForm]  = useState({ name: '' });
  const [itemForm,   setItemForm]   = useState({ name: '', price: '' });

  useEffect(() => { fetchAll(); }, []);
  useEffect(() => {
    if (activePlaceId) fetchItems(activePlaceId);
    else setItems([]);
  }, [activePlaceId]);

  async function fetchAll() {
    try {
      const [fr, pl] = await Promise.all([
        friendService.getAll(),
        placeService.getAll(),
      ]);
      setFriends(fr);
      setPlaces(pl);
      if (pl.length && !activePlaceId) setActivePlaceId(pl[0].id);
    } catch { showToast('Cannot reach server', 'error'); }
  }

  async function fetchItems(placeId) {
    try {
      const data = await itemService.getByPlace(placeId);
      setItems(data);
    } catch {}
  }

  function showToast(msg, type = 'success') {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  // ──────────────── FRIENDS ────────────────
  async function addFriend(e) {
    e.preventDefault();
    if (!friendForm.name.trim()) return;
    try {
      const data = await friendService.create(friendForm);
      setFriends(f => [...f, data]);
      setFriendForm({ name: '', color: '#7c3aed' });
      showToast(`${data.name} added! 🎉`);
    } catch { showToast('Failed to add friend', 'error'); }
  }

  async function saveFriend(id, data) {
    try {
      const updated = await friendService.update(id, data);
      setFriends(f => f.map(x => x.id === id ? updated : x));
      setModal(null);
      showToast('Friend updated ✓');
    } catch { showToast('Update failed', 'error'); }
  }

  async function deleteFriend(id) {
    try {
      await friendService.delete(id);
      setFriends(f => f.filter(x => x.id !== id));
      showToast('Friend removed');
    } catch { showToast('Delete failed', 'error'); }
  }

  // ──────────────── PLACES ────────────────
  async function addPlace(e) {
    e.preventDefault();
    if (!placeForm.name.trim()) return;
    try {
      const data = await placeService.create(placeForm);
      setPlaces(p => [data, ...p]);
      setPlaceForm({ name: '' });
      if (!activePlaceId) setActivePlaceId(data.id);
      showToast(`${data.name} added! 📍`);
    } catch { showToast('Failed to add place', 'error'); }
  }

  async function savePlace(id, data) {
    try {
      const updated = await placeService.update(id, data);
      setPlaces(p => p.map(x => x.id === id ? updated : x));
      setModal(null);
      showToast('Place updated ✓');
    } catch { showToast('Update failed', 'error'); }
  }

  async function deletePlace(id) {
    try {
      await placeService.delete(id);
      setPlaces(p => p.filter(x => x.id !== id));
      if (activePlaceId === id) {
        const remaining = places.filter(x => x.id !== id);
        setActivePlaceId(remaining[0]?.id || null);
      }
      showToast('Place removed');
    } catch { showToast('Delete failed', 'error'); }
  }

  // ──────────────── ITEMS ────────────────
  async function addItem(e) {
    e.preventDefault();
    if (!itemForm.name.trim() || !itemForm.price || !activePlaceId) return;
    try {
      const data = await itemService.create({
        place_id: activePlaceId,
        name: itemForm.name,
        price: parseFloat(itemForm.price),
      });
      setItems(i => [...i, data]);
      setItemForm({ name: '', price: '' });
      showToast(`${data.name} added! 🍽️`);
    } catch { showToast('Failed to add item', 'error'); }
  }

  async function saveItem(id, data) {
    try {
      const updated = await itemService.update(id, data);
      setItems(i => i.map(x => x.id === id ? updated : x));
      setModal(null);
      showToast('Item updated ✓');
    } catch { showToast('Update failed', 'error'); }
  }

  async function deleteItem(id) {
    try {
      await itemService.delete(id);
      setItems(i => i.filter(x => x.id !== id));
      showToast('Item removed');
    } catch { showToast('Delete failed', 'error'); }
  }

  const activePlaceObj = places.find(p => p.id === activePlaceId);
  const totalBill = items.reduce((s, it) => s + parseFloat(it.price), 0);

  return (
    <div className="manage-page">
      <div className="page-header">
        <h1 className="page-title">⚙️ Manage</h1>
        <p className="page-subtitle">Add friends, places & items for the wheel</p>
      </div>

      {/* Tab Bar */}
      <div className="tab-bar">
        {[
          { key: 'friends', label: '👥 Friends', count: friends.length },
          { key: 'places',  label: '📍 Places',  count: places.length },
          { key: 'items',   label: '🍽️ Items',   count: items.length },
        ].map(t => (
          <button
            key={t.key}
            id={`tab-${t.key}`}
            className={`tab-btn ${activeTab === t.key ? 'active' : ''}`}
            onClick={() => setActiveTab(t.key)}
          >
            {t.label}
            <span className="tab-count">{t.count}</span>
          </button>
        ))}
      </div>

      <div className="manage-content">

        {/* ── FRIENDS TAB ── */}
        {activeTab === 'friends' && (
          <div className="tab-panel">
            {/* Add Form */}
            <div className="card form-card">
              <h3 className="form-title">Add Friend</h3>
              <form className="inline-form" onSubmit={addFriend}>
                <div className="input-group">
                  <label className="input-label">Name</label>
                  <input
                    id="friend-name-input"
                    className="input"
                    placeholder="e.g. Zara"
                    value={friendForm.name}
                    onChange={e => setFriendForm(f => ({ ...f, name: e.target.value }))}
                    maxLength={50}
                  />
                </div>
                <button id="add-friend-btn" type="submit" className="btn btn-primary">+ Add</button>
              </form>
            </div>

            {/* List */}
            <div className="items-grid">
              {friends.length === 0
                ? <div className="empty-state card"><div className="empty-icon">👥</div><p className="empty-text">No friends yet — add one above!</p></div>
                : friends.map((f, i) => (
                  <div key={f.id} className="entity-card card">
                    <div className="entity-left">
                      <div className="entity-avatar" style={{ background: `${f.color}33`, border: `2px solid ${f.color}` }}>
                        <span style={{ color: f.color }}>{f.name[0].toUpperCase()}</span>
                      </div>
                      <div>
                        <div className="entity-name">{f.name}</div>
                      </div>
                    </div>
                    <div className="entity-actions">
                      <button id={`edit-friend-${f.id}`} className="btn btn-ghost btn-sm"
                        onClick={() => setModal({ type: 'friend', data: { ...f } })}>✏️</button>
                      <button id={`del-friend-${f.id}`} className="btn btn-danger btn-sm"
                        onClick={() => deleteFriend(f.id)}>🗑️</button>
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        )}

        {/* ── PLACES TAB ── */}
        {activeTab === 'places' && (
          <div className="tab-panel">
            <div className="card form-card">
              <h3 className="form-title">Add Place</h3>
              <form className="inline-form" onSubmit={addPlace}>
                <div className="input-group">
                  <label className="input-label">Place Name</label>
                  <input
                    id="place-name-input"
                    className="input"
                    placeholder="e.g. Nasi Lemak Wanjo"
                    value={placeForm.name}
                    onChange={e => setPlaceForm(p => ({ ...p, name: e.target.value }))}
                    maxLength={100}
                  />
                </div>
                <button id="add-place-btn" type="submit" className="btn btn-primary">+ Add</button>
              </form>
            </div>

            <div className="items-grid">
              {places.length === 0
                ? <div className="empty-state card"><div className="empty-icon">📍</div><p className="empty-text">No places yet — add one above!</p></div>
                : places.map(p => (
                  <div key={p.id} className="entity-card card">
                    <div className="entity-left">
                      <div className="entity-avatar place-avatar">📍</div>
                      <div>
                        <div className="entity-name">{p.name}</div>
                      </div>
                    </div>
                    <div className="entity-actions">
                      <button id={`edit-place-${p.id}`} className="btn btn-ghost btn-sm"
                        onClick={() => setModal({ type: 'place', data: { ...p } })}>✏️</button>
                      <button id={`del-place-${p.id}`} className="btn btn-danger btn-sm"
                        onClick={() => deletePlace(p.id)}>🗑️</button>
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        )}

        {/* ── ITEMS TAB ── */}
        {activeTab === 'items' && (
          <div className="tab-panel">
            {/* Place Selector */}
            <div className="card form-card">
              <div className="input-group" style={{ marginBottom: '1.2rem' }}>
                <label className="input-label">Select Place</label>
                <select
                  id="items-place-select"
                  className="input"
                  value={activePlaceId || ''}
                  onChange={e => setActivePlaceId(Number(e.target.value))}
                >
                  <option value="">— choose a place —</option>
                  {places.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>

              {activePlaceId && (
                <>
                  <h3 className="form-title">Add Item to "{activePlaceObj?.name}"</h3>
                  <form className="inline-form three-cols" onSubmit={addItem}>
                    <div className="input-group">
                      <label className="input-label">Item Name</label>
                      <input
                        id="item-name-input"
                        className="input"
                        placeholder="e.g. Nasi Lemak"
                        value={itemForm.name}
                        onChange={e => setItemForm(f => ({ ...f, name: e.target.value }))}
                        maxLength={100}
                      />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Price(PK)</label>
                      <input
                        id="item-price-input"
                        type="number"
                        step="0.01"
                        min="0"
                        className="input"
                        placeholder="e.g. 12.50"
                        value={itemForm.price}
                        onChange={e => setItemForm(f => ({ ...f, price: e.target.value }))}
                      />
                    </div>
                    <button id="add-item-btn" type="submit" className="btn btn-primary">+ Add</button>
                  </form>
                </>
              )}
            </div>

            {activePlaceId && (
              <>
                {items.length > 0 && (
                  <div className="bill-summary-bar card">
                    <span>🧾 {items.length} item{items.length !== 1 ? 's' : ''}</span>
                    <span className="bill-summary-total">Total: <strong>PK {totalBill.toFixed(2)}</strong></span>
                  </div>
                )}
                <div className="items-grid">
                  {items.length === 0
                    ? <div className="empty-state card"><div className="empty-icon">🍽️</div><p className="empty-text">No items yet — add one above!</p></div>
                    : items.map(it => (
                      <div key={it.id} className="entity-card card">
                        <div className="entity-left">
                          <div className="entity-avatar item-avatar">🍽️</div>
                          <div>
                            <div className="entity-name">{it.name}</div>
                            <div className="entity-meta item-price-meta">PK {parseFloat(it.price).toFixed(2)}</div>
                          </div>
                        </div>
                        <div className="entity-actions">
                          <button id={`edit-item-${it.id}`} className="btn btn-ghost btn-sm"
                            onClick={() => setModal({ type: 'item', data: { ...it, price: parseFloat(it.price) } })}>✏️</button>
                          <button id={`del-item-${it.id}`} className="btn btn-danger btn-sm"
                            onClick={() => deleteItem(it.id)}>🗑️</button>
                        </div>
                      </div>
                    ))
                  }
                </div>
              </>
            )}

            {!activePlaceId && (
              <div className="empty-state card"><div className="empty-icon">📍</div><p className="empty-text">Select or add a place first</p></div>
            )}
          </div>
        )}
      </div>

      {/* ── EDIT MODALS ── */}
      {modal?.type === 'friend' && (
        <EditModal
          title="Edit Friend"
          onClose={() => setModal(null)}
          onSave={data => saveFriend(modal.data.id, data)}
          fields={[
            { key: 'name', label: 'Name', type: 'text', max: 50 },
          ]}
          initial={modal.data}
        />
      )}

      {modal?.type === 'place' && (
        <EditModal
          title="Edit Place"
          onClose={() => setModal(null)}
          onSave={data => savePlace(modal.data.id, data)}
          fields={[
            { key: 'name', label: 'Place Name', type: 'text', max: 100 },
          ]}
          initial={modal.data}
        />
      )}

      {modal?.type === 'item' && (
        <EditModal
          title="Edit Item"
          onClose={() => setModal(null)}
          onSave={data => saveItem(modal.data.id, { ...data, price: parseFloat(data.price) })}
          fields={[
            { key: 'name',  label: 'Item Name',   type: 'text',   max: 100 },
            { key: 'price', label: 'Price(PK)',   type: 'number', step: '0.01', min: '0' },
          ]}
          initial={modal.data}
        />
      )}

      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}

// ── Reusable Edit Modal ──
function EditModal({ title, onClose, onSave, fields, colorField, initial, colors }) {
  const [form, setForm] = useState({ ...initial });

  function handleSubmit(e) {
    e.preventDefault();
    onSave(form);
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2 className="modal-title">{title}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {fields.map(f => (
            <div className="input-group" key={f.key}>
              <label className="input-label">{f.label}</label>
              <input
                id={`modal-${f.key}`}
                className="input"
                type={f.type}
                step={f.step}
                min={f.min}
                maxLength={f.max}
                value={form[f.key] ?? ''}
                onChange={e => setForm(v => ({ ...v, [f.key]: e.target.value }))}
              />
            </div>
          ))}
          {colorField && (
            <div className="input-group">
              <label className="input-label">Color</label>
              <div className="color-picks">
                {colors.map(c => (
                  <button type="button" key={c} className={`color-dot ${form.color === c ? 'selected' : ''}`}
                    style={{ background: c }} onClick={() => setForm(v => ({ ...v, color: c }))} />
                ))}
              </div>
            </div>
          )}
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button id="modal-save-btn" type="submit" className="btn btn-primary">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  );
}
