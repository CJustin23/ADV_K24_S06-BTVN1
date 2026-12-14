import {useCallback, useEffect, useState} from 'react';
import MyBookingsView from './MyBookingsView.jsx';
import RoomsView from './RoomsView.jsx';
import {CURRENT_USER, requestJson} from './utils.js';

/** Root application shell with navigation between "Phòng họp" and "Lịch của tôi". */
export default function App() {
  const [activeScreen, setActiveScreen] = useState('rooms');
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [roomsData, bookingsData] = await Promise.all([
        requestJson('/api/rooms'),
        requestJson('/api/bookings'),
      ]);
      setRooms(roomsData);
      setBookings(bookingsData);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshBookings = useCallback(async () => {
    const bookingsData = await requestJson('/api/bookings');
    setBookings(bookingsData);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const myBookings = bookings.filter((booking) => booking.owner === CURRENT_USER);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <h1>Đặt phòng họp</h1>
            <span className="user-chip">Người dùng: {CURRENT_USER}</span>
          </div>

          <nav className="nav-tabs" aria-label="Màn hình chính">
            <button
              type="button"
              className={`nav-tab ${activeScreen === 'rooms' ? 'nav-tab-active' : ''}`}
              aria-current={activeScreen === 'rooms' ? 'page' : undefined}
              onClick={() => setActiveScreen('rooms')}
            >
              Phòng họp
            </button>
            <button
              type="button"
              className={`nav-tab ${activeScreen === 'my-bookings' ? 'nav-tab-active' : ''}`}
              aria-current={activeScreen === 'my-bookings' ? 'page' : undefined}
              onClick={() => setActiveScreen('my-bookings')}
            >
              Lịch của tôi
              <span className="tab-count">{myBookings.length}</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="app-main">
        {loading ? (
          <div className="panel state-box">Đang tải dữ liệu phòng họp...</div>
        ) : loadError ? (
          <div className="panel state-box">
            <p className="alert alert-error">{loadError}</p>
            <button type="button" className="btn btn-primary" onClick={loadData}>
              Thử lại
            </button>
          </div>
        ) : activeScreen === 'rooms' ? (
          <RoomsView rooms={rooms} bookings={bookings} onBooked={refreshBookings} />
        ) : (
          <MyBookingsView
            bookings={myBookings}
            onCancelled={refreshBookings}
            onGoToRooms={() => setActiveScreen('rooms')}
          />
        )}
      </main>
    </div>
  );
}
