const fs = require('fs');
const path = require('path');

const write = (p, content) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content.trim());
};

write('client/src/services/api.js', `
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_URL });

export const friendService = {
  getAll: () => api.get('/friends').then(res => res.data),
  create: (data) => api.post('/friends', data).then(res => res.data),
  update: (id, data) => api.put(\`/friends/\${id}\`, data).then(res => res.data),
  delete: (id) => api.delete(\`/friends/\${id}\`).then(res => res.data),
};

export const placeService = {
  getAll: () => api.get('/places').then(res => res.data),
  create: (data) => api.post('/places', data).then(res => res.data),
  update: (id, data) => api.put(\`/places/\${id}\`, data).then(res => res.data),
  delete: (id) => api.delete(\`/places/\${id}\`).then(res => res.data),
};

export const itemService = {
  getByPlace: (placeId) => api.get(\`/items/\${placeId}\`).then(res => res.data),
  create: (data) => api.post('/items', data).then(res => res.data),
  update: (id, data) => api.put(\`/items/\${id}\`, data).then(res => res.data),
  delete: (id) => api.delete(\`/items/\${id}\`).then(res => res.data),
};

export default api;
`);

write('client/src/utils/wheelUtils.js', `
export const WHEEL_COLORS = [
  '#7c3aed','#ec4899','#f59e0b','#10b981','#3b82f6',
  '#ef4444','#8b5cf6','#f472b6','#34d399','#60a5fa',
];

export function getWinnerFromAngle(angle, friends) {
  if (!friends || !friends.length) return null;
  const slice = (Math.PI * 2) / friends.length;
  let pointerAngle = 1.5 * Math.PI - angle;
  pointerAngle = ((pointerAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const idx = Math.floor(pointerAngle / slice) % friends.length;
  return friends[idx];
}
`);

write('client/src/types/index.js', `
/**
 * @typedef {Object} Friend
 * @property {number} id
 * @property {string} name
 * @property {string} color
 */

/**
 * @typedef {Object} Place
 * @property {number} id
 * @property {string} name
 */
`);

// To create components/ folder with a sample component
write('client/src/components/Header.jsx', `
import { NavLink } from 'react-router-dom';

export default function Header() {
  return (
    <nav className="navbar">
      <div className="nav-brand">
        <span className="nav-logo">🎡</span>
        <span className="nav-title">SpinWheel</span>
      </div>
      <div className="nav-links">
        <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          🎯 Spin
        </NavLink>
        <NavLink to="/manage" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          ⚙️ Manage
        </NavLink>
      </div>
    </nav>
  );
}
`);

// Update App.jsx to use Header
let appJsx = fs.readFileSync('client/src/App.jsx', 'utf8');
appJsx = appJsx.replace(/<nav className="navbar">[\s\S]*?<\/nav>/, '<Header />');
appJsx = appJsx.replace("import './App.css';", "import Header from './components/Header';\\nimport './App.css';");
fs.writeFileSync('client/src/App.jsx', appJsx);

console.log('Frontend refactored successfully.');
