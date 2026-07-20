import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  AlertCircle, Clock, CheckCircle, Tag, Calendar, LogOut, Briefcase, Search, ArrowUpDown
} from 'lucide-react';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';

const EmployeeDashboard = () => {
  const { token, logout, user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sort, setSort] = useState('createdAt_desc');
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);

  
  const fetchTickets = useCallback(async (pageNum, searchQuery, sortQuery, isReset = false) => {
    if (isReset) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const res = await fetch(`http://localhost:5000/api/tickets?page=${pageNum}&limit=5&search=${encodeURIComponent(searchQuery)}&sort=${sortQuery}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (isReset) {
          setTickets(data.tickets || []);
        } else {
          setTickets((prev) => [...prev, ...(data.tickets || [])]);
        }
        setPage(data.page);
        setHasMore(data.hasMore);
        setTotal(data.total);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [token]);

  
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    fetchTickets(1, debouncedSearch, sort, true);
  }, [debouncedSearch, sort, fetchTickets]);

  
  const observer = useRef();
  const lastTicketElementRef = useCallback((node) => {
    if (loading || loadingMore) return;
    if (observer.current) observer.current.disconnect();

    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore) {
        fetchTickets(page + 1, search, sort, false);
      }
    });

    if (node) observer.current.observe(node);
  }, [loading, loadingMore, hasMore, page, search, sort, fetchTickets]);

  const handleStatusChange = async (ticketId, status) => {
    try {
      const res = await fetch(`http://localhost:5000/api/tickets/${ticketId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      if (res.ok) {
        toast.success(`Status updated to ${status}`);
        setTickets(prev => prev.map(t => t._id === ticketId ? { ...t, status } : t));
      } else {
        toast.error('Failed to update status');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error updating status');
    }
  };

  const handleLogout = () => {
    Swal.fire({
      title: 'Are you sure you want to logout?',
      text: 'You will be returned to the login screen.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#ef4444',
      confirmButtonText: 'Yes, logout!',
      background: '#0f172a',
      color: '#f8fafc',
    }).then((result) => {
      if (result.isConfirmed) {
        logout();
        toast.info('Logged out successfully.');
      }
    });
  };

  const getStats = () => {
    const totalCount = tickets.length;
    const open = tickets.filter(t => t.status === 'open').length;
    const inProgress = tickets.filter(t => t.status === 'in-progress').length;
    const resolved = tickets.filter(t => t.status === 'resolved').length;
    return { totalCount, open, inProgress, resolved };
  };

  const stats = getStats();

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', padding: '40px 20px' }}>
      {}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '40px',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <h1 style={{ fontSize: '2.2rem' }}>Workspace</h1>
            <span className="badge badge-employee">Employee Console</span>
          </div>
          <p style={{ color: 'var(--text-muted)' }}>Welcome back, {user?.name} {user?.department && `[Dept: ${user.department}]`}</p>
        </div>
        <button onClick={handleLogout} className="btn btn-secondary">
          <LogOut size={18} /> Logout
        </button>
      </header>

      {}
      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '40px'
      }}>
        <div className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
          <Briefcase size={24} style={{ color: 'var(--primary)', marginBottom: '8px' }} />
          <h3 style={{ fontSize: '2rem', marginBottom: '4px' }}>{total}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>Assigned Tickets</p>
        </div>
        <div className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
          <AlertCircle size={24} style={{ color: 'var(--info)', marginBottom: '8px' }} />
          <h3 style={{ fontSize: '2rem', marginBottom: '4px' }}>{stats.open}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>Open (Loaded)</p>
        </div>
        <div className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
          <Clock size={24} style={{ color: 'var(--warning)', marginBottom: '8px' }} />
          <h3 style={{ fontSize: '2rem', marginBottom: '4px' }}>{stats.inProgress}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>In Progress (Loaded)</p>
        </div>
        <div className="glass-panel" style={{ padding: '24px', textAlign: 'center' }}>
          <CheckCircle size={24} style={{ color: 'var(--success)', marginBottom: '8px' }} />
          <h3 style={{ fontSize: '2rem', marginBottom: '4px' }}>{stats.resolved}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>Resolved (Loaded)</p>
        </div>
      </section>

      {/* Search and Sort Toolbar */}
      <div className="glass-panel" style={{
        display: 'flex',
        gap: '20px',
        padding: '20px',
        marginBottom: '32px',
        flexWrap: 'wrap',
        alignItems: 'center'
      }}>
        <div style={{ flex: 1, minWidth: '280px', position: 'relative' }}>
          <Search size={18} style={{
            position: 'absolute',
            left: '14px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-muted)'
          }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '44px' }}
            placeholder="Search tickets by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div style={{ width: '220px', position: 'relative' }}>
          <ArrowUpDown size={16} style={{
            position: 'absolute',
            left: '14px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-muted)',
            zIndex: 1
          }} />
          <select
            className="form-input"
            style={{ paddingLeft: '40px' }}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="createdAt_desc">Newest First</option>
            <option value="createdAt_asc">Oldest First</option>
            <option value="title_asc">Title (A-Z)</option>
            <option value="title_desc">Title (Z-A)</option>
          </select>
        </div>
      </div>

      {}
      <h2 style={{ marginBottom: '24px', fontSize: '1.5rem' }}>Your Tasks</h2>
      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading assigned tickets...</p>
      ) : tickets.length === 0 ? (
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
          You have no tickets assigned to you at the moment.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {tickets.map((ticket, index) => {
            const isLast = tickets.length === index + 1;
            return (
              <div 
                key={ticket._id} 
                ref={isLast ? lastTicketElementRef : null}
                className="glass-panel" 
                style={{
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px'
                }}
              >
                {/* Top Row: Title, Badge */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>{ticket.title}</h3>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <span className={`badge badge-${ticket.status}`}>{ticket.status}</span>
                      <span className={`badge badge-${ticket.priority || 'medium'}`} style={{
                        background: ticket.priority === 'high' ? 'rgba(239, 68, 68, 0.15)' : ticket.priority === 'medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(59, 130, 246, 0.15)',
                        color: ticket.priority === 'high' ? '#f87171' : ticket.priority === 'medium' ? '#fbbf24' : '#60a5fa',
                        border: ticket.priority === 'high' ? '1px solid rgba(239, 68, 68, 0.3)' : ticket.priority === 'medium' ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid rgba(59, 130, 246, 0.3)',
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        textTransform: 'uppercase'
                      }}>
                        {ticket.priority || 'medium'}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={14} /> Created {new Date(ticket.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                {}
                <p style={{ color: 'var(--text-muted)', lineHeight: '1.5', fontSize: '0.95rem' }}>
                  {ticket.description}
                </p>

                {/* Bottom Row: Status Controller */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  borderTop: '1px solid var(--border-glass)',
                  paddingTop: '16px',
                  fontSize: '0.9rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Tag size={18} style={{ color: 'var(--primary)' }} />
                    <span style={{ color: 'var(--text-muted)' }}>Update Status:</span>
                    <select
                      className="form-input"
                      style={{ padding: '6px 12px', fontSize: '0.85rem', width: '150px' }}
                      value={ticket.status}
                      onChange={(e) => handleStatusChange(ticket._id, e.target.value)}
                    >
                      <option value="open">Open</option>
                      <option value="in-progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Loading Indicator */}
          {loadingMore && (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', margin: '20px 0' }}>
              Loading more tickets...
            </p>
          )}

          {}
          {hasMore && !loadingMore && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '10px' }}>
              <button 
                onClick={() => fetchTickets(page + 1, search, sort, false)} 
                className="btn btn-secondary btn-sm"
              >
                Load More Tickets
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EmployeeDashboard;
