import { Routes, Route, NavLink } from 'react-router-dom';
import SpinPage from './pages/SpinPage';
import ManagePage from './pages/ManagePage';
import Header from './components/Header';
import './App.css';

export default function App() {
  return (
    <div className="app">
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<SpinPage />} />
          <Route path="/manage" element={<ManagePage />} />
        </Routes>
      </main>
    </div>
  );
}
