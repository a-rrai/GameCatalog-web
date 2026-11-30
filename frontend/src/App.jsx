import { useEffect, useState } from 'react';
import { apiRequest } from './api/client';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('accessToken') || '');
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  // State Auth Form
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // State CRUD Games
  const [games, setGames] = useState([]);
  const [loadingGames, setLoadingGames] = useState(false);
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  // State Modal Form CRUD
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    genre: '',
    platform: 'PC / Steam',
    status: 'Wishlist',
    rating: 9,
    notes: '',
  });

  useEffect(() => {
    if (token) {
      fetchGames();
    }
  }, [token]);

  async function fetchGames() {
    setLoadingGames(true);
    try {
      const data = await apiRequest('/games');
      setGames(data);
    } catch (err) {
      if (err.status === 401) {
        handleLogout('Sesi berakhir atau token tidak valid (401). Silakan login ulang.');
      } else {
        setFeedback({ type: 'error', text: err.message });
      }
    } finally {
      setLoadingGames(false);
    }
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    setAuthLoading(true);

    try {
      if (authMode === 'register') {
        await apiRequest('/auth/register', {
          method: 'POST',
          skipAuth: true,
          body: JSON.stringify({ name, email, password }),
        });
        setFeedback({
          type: 'success',
          text: 'Registrasi berhasil! Password telah di-hash di database. Silakan masuk.',
        });
        setAuthMode('login');
        setPassword('');
      } else {
        const res = await apiRequest('/auth/login', {
          method: 'POST',
          skipAuth: true,
          body: JSON.stringify({ email, password }),
        });
        localStorage.setItem('accessToken', res.accessToken);
        localStorage.setItem('user', JSON.stringify(res.user));
        setToken(res.accessToken);
        setUser(res.user);
        setFeedback({ type: '', text: '' });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err.status === 429
            ? 'HTTP 429 Too Many Requests: Terlalu banyak percobaan login! Tunggu 1 menit.'
            : err.message,
      });
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLogout(customMessage = '') {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setGames([]);
    if (customMessage) {
      setFeedback({ type: 'error', text: customMessage });
    }
  }

  function openCreateModal() {
    setEditingGame(null);
    setFormData({
      title: '',
      genre: '',
      platform: 'PC / Steam',
      status: 'Wishlist',
      rating: 9,
      notes: '',
    });
    setIsModalOpen(true);
  }

  function openEditModal(game) {
    setEditingGame(game);
    setFormData({
      title: game.title,
      genre: game.genre,
      platform: game.platform,
      status: game.status,
      rating: game.rating,
      notes: game.notes || '',
    });
    setIsModalOpen(true);
  }

  async function handleSaveGame(e) {
    e.preventDefault();
    try {
      const payload = { ...formData, rating: Number(formData.rating) };
      if (editingGame) {
        await apiRequest(`/games/${editingGame.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setFeedback({ type: 'success', text: 'Data game berhasil diperbarui!' });
      } else {
        await apiRequest('/games', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setFeedback({ type: 'success', text: 'Game baru ditambahkan ke vault pribadi!' });
      }
      setIsModalOpen(false);
      fetchGames();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  async function handleDeleteGame(id, title) {
    if (!window.confirm(`Hapus "${title}" dari daftar backlog?`)) return;
    try {
      await apiRequest(`/games/${id}`, { method: 'DELETE' });
      setFeedback({ type: 'success', text: `"${title}" berhasil dihapus.` });
      fetchGames();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  // Filter daftar game
  const filteredGames = games.filter((g) => {
    const matchStatus = filterStatus === 'Semua' || g.status === filterStatus;
    const matchSearch =
      g.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.genre.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  const totalPlaying = games.filter((g) => g.status === 'Sedang Dimainkan').length;
  const totalFinished = games.filter((g) => g.status === 'Selesai').length;

  // TAMPILAN LOGIN / REGISTER
  if (!token) {
    return (
      <div className="auth-wrapper">
        <div className="auth-grid">
          <section className="card-tactile hero-showcase">
            <div>
              <span className="brand-pill">VIXEL GAME CATALOG</span>
              <h1 className="hero-title">Kelola Backlog & Koleksi Game Pribadimu.</h1>
              <p>
                Simpan daftar wishlist, progres bermain, dan ulasan personal dalam ruang privat
                yang dilindungi autentikasi token dan enkripsi kata sandi.
              </p>
            </div>
          </section>

          <section className="card-tactile">
            <div className="tab-switcher">
              <button
                type="button"
                className={`tab-btn ${authMode === 'login' ? 'active' : ''}`}
                onClick={() => {
                  setAuthMode('login');
                  setFeedback({ type: '', text: '' });
                }}
              >
                Masuk
              </button>
              <button
                type="button"
                className={`tab-btn ${authMode === 'register' ? 'active' : ''}`}
                onClick={() => {
                  setAuthMode('register');
                  setFeedback({ type: '', text: '' });
                }}
              >
                Daftar Akun
              </button>
            </div>

            {feedback.text && (
              <div
                className={`alert-box ${
                  feedback.type === 'error' ? 'alert-error' : 'alert-success'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <form onSubmit={handleAuthSubmit}>
              {authMode === 'register' && (
                <div className="form-group">
                  <label className="form-label">Nama Lengkap</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Contoh: Anonim Gamer"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Alamat Email</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="input-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-input"
                    placeholder="Minimal 6 karakter"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    className="toggle-pass-btn"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'Sembunyi' : 'Lihat'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={authLoading}
              >
                {authLoading
                  ? 'Memproses...'
                  : authMode === 'login'
                  ? 'Masuk ke Vault'
                  : 'Buat Akun Sekarang'}
              </button>
            </form>
          </section>
        </div>
      </div>
    );
  }

  // TAMPILAN DASHBOARD PRIVAT (CRUD)
  return (
    <div className="dashboard-container">
      <header className="topbar">
        <div>
          <span className="brand-pill">VIXEL GAME CATALOG</span>
          <h2 style={{ marginTop: '8px', fontSize: '1.35rem' }}>
            Halo, {user?.name || 'Player'}
          </h2>
          <p className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
            ({user?.email})
          </p>
        </div>

        <div className="topbar-actions">
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            + Tambah Game
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => handleLogout()}>
            Keluar
          </button>
        </div>
      </header>

      {feedback.text && (
        <div
          className={`alert-box ${
            feedback.type === 'error' ? 'alert-error' : 'alert-success'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Ringkasan Statistik */}
      <section className="stats-grid">
        <div className="stat-card cream">
          <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Total Koleksi</span>
          <div className="stat-value">{games.length}</div>
        </div>
        <div className="stat-card peach">
          <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Sedang Dimainkan</span>
          <div className="stat-value">{totalPlaying}</div>
        </div>
        <div className="stat-card teal">
          <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Tamat / Selesai</span>
          <div className="stat-value">{totalFinished}</div>
        </div>
      </section>

      {/* Toolbar Pencarian & Filter */}
      <section className="toolbar">
        <div className="filter-pills">
          {['Semua', 'Wishlist', 'Sedang Dimainkan', 'Selesai'].map((status) => (
            <button
              key={status}
              type="button"
              className={`pill-btn ${filterStatus === status ? 'active' : ''}`}
              onClick={() => setFilterStatus(status)}
            >
              {status}
            </button>
          ))}
        </div>

        <input
          type="text"
          className="form-input"
          style={{ maxWidth: '280px' }}
          placeholder="Cari judul atau genre..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </section>

      {/* Daftar Kartu Game */}
      {loadingGames ? (
        <p style={{ fontWeight: 700 }}>Memuat data terproteksi...</p>
      ) : filteredGames.length === 0 ? (
        <div className="card-tactile" style={{ textAlign: 'center', padding: '44px 20px' }}>
          <h3>Belum ada data game pada filter ini</h3>
          <p style={{ color: 'var(--ink-muted)', margin: '8px 0 18px' }}>
            Klik tombol <strong>+ Tambah Game</strong> untuk menyimpan koleksi pertamamu.
          </p>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            + Tambah Game Pertama
          </button>
        </div>
      ) : (
        <section className="games-grid">
          {filteredGames.map((game) => (
            <article key={game.id} className="game-card">
              <div>
                <div className="game-card-header">
                  <h3 style={{ fontSize: '1.12rem', fontWeight: 800 }}>{game.title}</h3>
                  <span
                    className={`status-tag status-${game.status.split(' ')[0]}`}
                  >
                    {game.status}
                  </span>
                </div>

                <div className="meta-row" style={{ marginTop: '8px' }}>
                  <span>{game.genre}</span>
                  <span>•</span>
                  <span>{game.platform}</span>
                  <span>•</span>
                  <span className="mono">Skor {game.rating}/10</span>
                </div>

                {game.notes && (
                  <p style={{ marginTop: '12px', fontSize: '0.9rem', color: 'var(--ink-primary)' }}>
                    {game.notes}
                  </p>
                )}
              </div>

              <div className="card-footer">
                <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                  ID #{game.id}
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-peach"
                    style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                    onClick={() => openEditModal(game)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                    onClick={() => handleDeleteGame(game.id, game.title)}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Modal Tambah / Edit Game */}
      {isModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>
              {editingGame ? 'Edit Data Game' : 'Tambah Game Baru'}
            </h3>
            <form onSubmit={handleSaveGame}>
              <div className="form-group">
                <label className="form-label">Judul Game</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Contoh: Clair Obscur: Expedition 33"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Genre</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="RPG / Action"
                    value={formData.genre}
                    onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Platform</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="PC / PS5 / Switch"
                    value={formData.platform}
                    onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Status Progres</label>
                  <select
                    className="form-select"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="Wishlist">Wishlist</option>
                    <option value="Sedang Dimainkan">Sedang Dimainkan</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Rating (1–10)</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    className="form-input"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Catatan Pribadi</label>
                <textarea
                  rows={3}
                  className="form-textarea"
                  placeholder="Kesan cerita, soundtrack, atau target chapter..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setIsModalOpen(false)}
                >
                  Batal
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingGame ? 'Simpan Perubahan' : 'Simpan ke Vault'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}