import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsView from './RoomsView.jsx';
import MyBookingsView from './MyBookingsView.jsx';
import {CURRENT_USER, DEFAULT_ROOMS_DATE} from './utils/date.js';

const TABS = [
  {id: 'booking', label: 'Đặt phòng', hash: '#dat-phong'},
  {id: 'rooms', label: 'Phòng họp', hash: '#phong-hop'},
  {id: 'my-bookings', label: 'Lịch của tôi', hash: '#lich-cua-toi'},
];

function getTabFromHash(hash) {
  const matched = TABS.find((tab) => tab.hash === hash);
  return matched ? matched.id : 'booking';
}

export default function App() {
  const [activeTab, setActiveTab] = useState(() => getTabFromHash(window.location.hash));
  const [rooms, setRooms] = useState([]);
  const [roomsDate, setRoomsDate] = useState(DEFAULT_ROOMS_DATE);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [bookingForm, setBookingForm] = useState({
    roomId: '1',
    owner: CURRENT_USER,
    title: '',
    date: '2026-12-16',
    startTime: '09:00',
    endTime: '10:00',
  });

  useEffect(() => {
    const onHashChange = () => {
      setActiveTab(getTabFromHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    fetch('/api/rooms')
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data)) setRooms(data);
      })
      .catch(() => {
        // Individual views display retry messages if API is unreachable
      });
  }, []);

  const navigateTo = (tabId) => {
    setActiveTab(tabId);
    const target = TABS.find((tab) => tab.id === tabId);
    if (target && window.location.hash !== target.hash) {
      window.history.pushState(null, '', target.hash);
    }
  };

  const handleBookRoom = (roomId, date) => {
    setBookingForm((prev) => ({
      ...prev,
      roomId: String(roomId),
      date,
    }));
    navigateTo('booking');
  };

  const bumpRefresh = () => {
    setRefreshVersion((version) => version + 1);
  };

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="top-header-inner">
          <span className="brand-title">Đặt phòng họp</span>
          <nav className="top-nav" aria-label="Điều hướng chính">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`nav-link ${isActive ? 'nav-link-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => navigateTo(tab.id)}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="main-container">
        {activeTab === 'booking' && (
          <BookingForm
            rooms={rooms}
            form={bookingForm}
            setForm={setBookingForm}
            onBookingCreated={bumpRefresh}
          />
        )}

        {activeTab === 'rooms' && (
          <RoomsView
            rooms={rooms}
            selectedDate={roomsDate}
            onDateChange={setRoomsDate}
            refreshVersion={refreshVersion}
            onBookRoom={handleBookRoom}
          />
        )}

        {activeTab === 'my-bookings' && (
          <MyBookingsView
            refreshVersion={refreshVersion}
            onBookingCancelled={bumpRefresh}
          />
        )}
      </main>
    </div>
  );
}
