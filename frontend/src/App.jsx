import { useState, useEffect, useCallback } from 'react';
import './App.css';
import { api } from './api';

function App() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [connected, setConnected] = useState(null); // null = unknown
  const [toast, setToast] = useState(null);

  // ── Toast helper ──────────────────────────────────────────────
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // ── Health check ──────────────────────────────────────────────
  useEffect(() => {
    api
      .getHealth()
      .then(() => setConnected(true))
      .catch(() => setConnected(false));
  }, []);

  // ── Fetch items ───────────────────────────────────────────────
  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getItems();
      setItems(data);
    } catch {
      showToast('Failed to fetch items', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // ── Create item ───────────────────────────────────────────────
  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    try {
      await api.createItem({
        name: name.trim(),
        description: description.trim() || null,
      });
      setName('');
      setDescription('');
      showToast('Item created successfully');
      fetchItems();
    } catch {
      showToast('Failed to create item', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Delete item ───────────────────────────────────────────────
  const handleDelete = async (id) => {
    try {
      await api.deleteItem(id);
      showToast('Item deleted');
      fetchItems();
    } catch {
      showToast('Failed to delete item', 'error');
    }
  };

  // ── Format date ───────────────────────────────────────────────
  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="app">
      {/* ── Header ──────────────────────────────────────────── */}
      <header className="header">
        <div className="container header__inner">
          <div className="header__brand">
            <div className="header__logo">M</div>
            <h1 className="header__title">
              <span>Multi-Tier</span> App
            </h1>
          </div>
          <div className="header__status">
            <span
              className={`status-dot ${connected === true
                ? 'status-dot--connected'
                : connected === false
                  ? 'status-dot--error'
                  : ''
                }`}
            />
            <span>
              {connected === true
                ? 'API Connected'
                : connected === false
                  ? 'API Offline'
                  : 'Checking…'}
            </span>
          </div>
        </div>
      </header>

      <main className="container">
        {/* ── Hero ────────────────────────────────────────────── */}
        <section className="hero">
          <div className="hero__badge">Full-Stack Demo</div>
          <h2 className="hero__heading">
            React + FastAPI + <span className="gradient-text">MySQL</span>
          </h2>
          <p className="hero__subtitle">
            Create, view, and manage items stored in a MySQL database through a
            FastAPI backend.
          </p>
        </section>

        {/* ── Create Form ────────────────────────────────────── */}
        <form className="form-card" onSubmit={handleCreate}>
          <div className="form-card__title">Create New Item</div>
          <div className="form-card__fields">
            <div className="form-card__row">
              <input
                id="item-name"
                className="input"
                type="text"
                placeholder="Item name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <input
                id="item-description"
                className="input"
                type="text"
                placeholder="Description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <button
              id="create-item-btn"
              className="btn btn--primary"
              type="submit"
              disabled={submitting || !name.trim()}
            >
              {submitting ? (
                <>
                  <span className="spinner" /> Creating…
                </>
              ) : (
                '+ Add Item'
              )}
            </button>
          </div>
        </form>

        {/* ── Items List ─────────────────────────────────────── */}
        <section className="items-section">
          <div className="items-section__header">
            <h3 className="items-section__title">
              {loading ? 'Loading…' : 'Items'}
            </h3>
            <span className="items-section__count">
              {items.length} item{items.length !== 1 ? 's' : ''}
            </span>
          </div>

          {items.length === 0 && !loading ? (
            <div className="empty-state">
              <div className="empty-state__icon">📦</div>
              <p className="empty-state__text">No items yet</p>
              <p className="empty-state__hint">
                Use the form above to create your first item
              </p>
            </div>
          ) : (
            <div className="items-list">
              {items.map((item, i) => (
                <div
                  className="item-card"
                  key={item.id}
                  style={{ animationDelay: `${i * 0.05}s` }}
                >
                  <div className="item-card__content">
                    <div className="item-card__name">{item.name}</div>
                    {item.description && (
                      <div className="item-card__desc">{item.description}</div>
                    )}
                  </div>
                  <div className="item-card__meta">
                    <span className="item-card__time">
                      {formatDate(item.created_at)}
                    </span>
                    <span className="item-card__id">#{item.id}</span>
                    <button
                      id={`delete-item-${item.id}`}
                      className="btn btn--danger"
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* ── Toast ────────────────────────────────────────────── */}
      {toast && (
        <div className={`toast toast--${toast.type}`}>{toast.message}</div>
      )}
    </div>
  );
}

export default App;
