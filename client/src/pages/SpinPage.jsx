import { useState, useEffect, useRef, useCallback } from 'react';
import { friendService, placeService, itemService } from '../services/api';
import { WHEEL_COLORS, getWinnerFromAngle } from '../utils/wheelUtils';
import './SpinPage.css';

const STEPS = {
  FRIEND: 1,
  PLACE:  2,
  BILL:   3,
};

export default function SpinPage() {
  const canvasRef = useRef(null);
  const spinRef   = useRef({ angle: 0, velocity: 0, spinning: false, raf: null });

  // Data
  const [friends, setFriends] = useState([]);
  const [places,  setPlaces]  = useState([]);

  // Session state
  const [step,          setStep]          = useState(STEPS.FRIEND);
  const [chosenFriend,  setChosenFriend]  = useState(null);
  const [chosenPlace,   setChosenPlace]   = useState(null);
  const [placeItems,    setPlaceItems]    = useState([]);
  const [winner,        setWinner]        = useState(null);
  const [toast,         setToast]         = useState(null);

  // Derived: which list is on the wheel right now?
  const wheelEntries = step === STEPS.FRIEND ? friends : places;

  // ── Load data ──
  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    try {
      const [fr, pl] = await Promise.all([
        friendService.getAll(),
        placeService.getAll(),
      ]);
      setFriends(fr);
      setPlaces(pl);
    } catch {
      showToast('Cannot reach server', 'error');
    }
  }

  // ── Redraw whenever entries or step change ──
  const drawWheel = useCallback((overrideAngle) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cx = canvas.width / 2, cy = canvas.height / 2, r = cx - 10;
    const angle = overrideAngle ?? spinRef.current.angle;
    const entries = step === STEPS.FRIEND ? friends : places;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!entries.length) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(139,92,246,0.3)';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = 'rgba(169,160,197,0.6)';
      ctx.font = 'bold 16px Outfit';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        step === STEPS.FRIEND ? 'Add friends to spin!' : 'Add places to spin!',
        cx, cy
      );
      return;
    }

    const slice = (Math.PI * 2) / entries.length;

    entries.forEach((entry, i) => {
      const start = angle + i * slice;
      const end   = start + slice;
      const color = WHEEL_COLORS[i % WHEEL_COLORS.length];

      // Slice
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Label
      const mid = start + slice / 2;
      const lx  = cx + (r * 0.62) * Math.cos(mid);
      const ly  = cy + (r * 0.62) * Math.sin(mid);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(mid + Math.PI / 2);
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${Math.min(15, 200 / entries.length)}px Outfit`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 4;
      ctx.fillText(entry.name.length > 10 ? entry.name.slice(0, 9) + '…' : entry.name, 0, 0);
      ctx.restore();
    });

    // Centre circle
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 22);
    grad.addColorStop(0, '#c4b5fd');
    grad.addColorStop(1, '#6d28d9');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.stroke();
  }, [friends, places, step]);

  useEffect(() => { drawWheel(); }, [drawWheel]);

  // ── Spin ──
  function spin() {
    if (spinRef.current.spinning || wheelEntries.length < 2) return;
    setWinner(null);
    const sv = spinRef.current;
    sv.spinning = true;
    sv.velocity = 0.25 + Math.random() * 0.3;
    const friction = 0.988;

    function animate() {
      sv.angle    += sv.velocity;
      sv.velocity *= friction;
      drawWheel(sv.angle);

      if (sv.velocity > 0.001) {
        sv.raf = requestAnimationFrame(animate);
      } else {
        sv.spinning = false;
        const w = getWinnerFromAngle(sv.angle, wheelEntries);
        setWinner(w);
      }
    }
    sv.raf = requestAnimationFrame(animate);
  }

  // ── Advance to next step ──
  async function advanceToPlace() {
    setChosenFriend(winner);
    setWinner(null);
    // Reset wheel angle for a fresh spin
    spinRef.current.angle = 0;
    setStep(STEPS.PLACE);
  }

  async function advanceToBill() {
    setChosenPlace(winner);
    setWinner(null);
    // Fetch the items for the chosen place
    try {
      const items = await itemService.getByPlace(winner.id);
      setPlaceItems(items);
    } catch {
      setPlaceItems([]);
      showToast('Could not load items', 'error');
    }
    setStep(STEPS.BILL);
  }

  // ── Reset entire session ──
  function resetSession() {
    setStep(STEPS.FRIEND);
    setChosenFriend(null);
    setChosenPlace(null);
    setPlaceItems([]);
    setWinner(null);
    spinRef.current.angle = 0;
  }

  function showToast(msg, type = 'success') {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  // ── Computed values ──
  const totalBill = placeItems.reduce((sum, it) => sum + Number(it.price || 0), 0);

  function formatPK(n) {
    return `PK ${Number(n).toLocaleString()}`;
  }

  // ── Step indicator labels ──
  const stepLabels = [
    { num: 1, label: 'Friend',  emoji: '👤' },
    { num: 2, label: 'Place',   emoji: '📍' },
    { num: 3, label: 'Bill',    emoji: '🧾' },
  ];

  // ── Titles per step ──
  const titles = {
    [STEPS.FRIEND]: { h1: '🎡 Who\'s Paying?',      sub: 'Spin to pick the lucky friend!' },
    [STEPS.PLACE]:  { h1: '📍 Where To?',            sub: `${chosenFriend?.name} is paying — now pick the place!` },
    [STEPS.BILL]:   { h1: '🧾 The Bill',             sub: `Here's what ${chosenFriend?.name} owes at ${chosenPlace?.name}` },
  };

  const canSpin = wheelEntries.length >= 2 && !spinRef.current.spinning;

  return (
    <div className="spin-page">
      {/* ── Step Progress ── */}
      <div className="step-progress">
        {stepLabels.map((s) => (
          <div key={s.num} className={`step-dot ${step >= s.num ? 'active' : ''} ${step === s.num ? 'current' : ''}`}>
            <span className="step-emoji">{s.emoji}</span>
            <span className="step-label">{s.label}</span>
          </div>
        ))}
        <div className="step-line">
          <div className="step-line-fill" style={{ width: `${((step - 1) / 2) * 100}%` }} />
        </div>
      </div>

      {/* ── Header ── */}
      <div className="page-header">
        <h1 className="page-title">{titles[step].h1}</h1>
        <p className="page-subtitle">{titles[step].sub}</p>
      </div>

      {/* ── STEP 1 & 2: Wheel ── */}
      {step !== STEPS.BILL && (
        <div className="wheel-section">
          <div className="wheel-wrap">
            <div className="wheel-pointer">▼</div>
            <canvas
              ref={canvasRef}
              width={340}
              height={340}
              className="wheel-canvas"
            />
          </div>

          {!winner && (
            <button
              className="btn btn-primary spin-btn"
              onClick={spin}
              disabled={!canSpin}
            >
              {wheelEntries.length < 2 ? `⚠️ Need 2+ ${step === STEPS.FRIEND ? 'Friends' : 'Places'}` : '🎯 SPIN!'}
            </button>
          )}

          {/* Result banner + next button */}
          {winner && step === STEPS.FRIEND && (
            <div className="result-banner friend-banner">
              <div className="result-emoji">🎉</div>
              <div className="result-text">
                <span className="result-name">{winner.name}</span> is paying today!
              </div>
              <button className="btn btn-next" onClick={advanceToPlace}>
                Now spin for place →
              </button>
            </div>
          )}

          {winner && step === STEPS.PLACE && (
            <div className="result-banner place-banner">
              <div className="result-emoji">📍</div>
              <div className="result-text">
                You're going to <span className="result-name">{winner.name}</span>!
              </div>
              <button className="btn btn-next" onClick={advanceToBill}>
                See the bill →
              </button>
            </div>
          )}

          {/* Chips row */}
          <div className="chips-row">
            {wheelEntries.length === 0
              ? <p className="text-muted-sm">No {step === STEPS.FRIEND ? 'friends' : 'places'} yet — go to Manage ⚙️</p>
              : wheelEntries.map((e, i) => (
                <span
                  key={e.id}
                  className={`entry-chip ${winner?.id === e.id ? 'chip-winner' : ''}`}
                  style={{ '--chip-color': WHEEL_COLORS[i % WHEEL_COLORS.length] }}
                >
                  {e.name}
                </span>
              ))
            }
          </div>
        </div>
      )}

      {/* ── STEP 3: Bill Summary ── */}
      {step === STEPS.BILL && (
        <div className="bill-section">
          <div className="bill-card card">
            <div className="bill-header">
              <span className="bill-place-icon">🍽️</span>
              <h2 className="bill-place-name">{chosenPlace?.name}</h2>
            </div>

            {placeItems.length === 0 ? (
              <p className="bill-empty">No items found for this place.</p>
            ) : (
              <div className="bill-items">
                {placeItems.map((item) => (
                  <div key={item.id} className="bill-item-row">
                    <span className="bill-item-name">{item.name}</span>
                    <span className="bill-item-price">{formatPK(item.price)}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="bill-divider" />

            <div className="bill-total-row">
              <span className="bill-total-label">Total</span>
              <span className="bill-total-amount">{formatPK(totalBill)}</span>
            </div>
          </div>

          <div className="final-verdict">
            <span className="verdict-emoji">💸</span>
            <p className="verdict-text">
              <strong>{chosenFriend?.name}</strong> pays <strong>{formatPK(totalBill)}</strong> at <strong>{chosenPlace?.name}</strong>
            </p>
          </div>

          <button className="btn btn-restart" onClick={resetSession}>
            🔄 Spin Again
          </button>
        </div>
      )}

      {/* Toast */}
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}
