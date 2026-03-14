import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import notificationService from '../services/notificationService';

function Navbar() {

  const { user, isLoggedIn, logout } = useAuth();

  const [query, setQuery] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const navigate = useNavigate();

  function handleSearch(e) {
    e.preventDefault();

    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setQuery('');
    }
  }

  function handleLogout() {
    logout();
    navigate('/');
  }

  // 🔔 Fetch notifications
  const fetchNotifications = () => {

    notificationService.getAll()
      .then(data => {

        if (Array.isArray(data)) {
          setNotifications(data);
        } else {
          setNotifications([]);
        }

      })
      .catch(() => {
        setNotifications([]);
      });

  };

  // 🔁 Auto refresh notifications every 5 seconds
  useEffect(() => {

    if (!isLoggedIn) return;

    fetchNotifications(); // first load

    const interval = setInterval(() => {
      fetchNotifications();
    }, 5000);

    return () => clearInterval(interval);

  }, [isLoggedIn]);

  return (

    <nav className="navbar">

      <div className="navbar-inner">

        {/* LOGO */}

        <Link to="/" className="navbar-brand">
          Knowledge<span>Exchange</span>
        </Link>

        {/* SEARCH BAR */}

        <div className="navbar-search">

          <form onSubmit={handleSearch}>

            <input
              type="text"
              placeholder="Search questions…"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />

          </form>

        </div>

        {/* RIGHT SIDE */}

        <div className="navbar-actions">

          {isLoggedIn ? (

            <>

              {/* 🔔 NOTIFICATIONS */}

              <div style={{ position: "relative", marginRight: "10px" }}>

                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setShowNotifications(!showNotifications)}
                >
                  🔔 {notifications.length}
                </button>

                {showNotifications && (

                  <div
                    style={{
                      position: "absolute",
                      right: 0,
                      top: "40px",
                      width: "300px",
                      background: "white",
                      border: "1px solid #ddd",
                      borderRadius: "6px",
                      padding: "10px",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                      zIndex: 1000
                    }}
                  >

                    <h4 style={{ marginBottom: "8px" }}>
                      Notifications
                    </h4>

                    {notifications.length === 0 && (
                      <p style={{ fontSize: "13px" }}>
                        No notifications
                      </p>
                    )}

                    {notifications.map(n => (

                      <div
                        key={n.id}
                        style={{
                          padding: "6px 0",
                          borderBottom: "1px solid #eee",
                          fontSize: "13px"
                        }}
                      >
                        {n.message}
                      </div>

                    ))}

                  </div>

                )}

              </div>

              {/* USER INFO */}

              <span className="navbar-user">

                Hi{" "}

                <Link to={`/profile/${user.username}`}>
                  <strong>{user.username}</strong>
                </Link>

              </span>

              {/* ASK QUESTION */}

              <Link
                to="/ask"
                className="btn btn-orange btn-sm"
              >
                Ask Question
              </Link>

              {/* LOGOUT */}

              <button
                onClick={handleLogout}
                className="btn btn-ghost btn-sm"
              >
                Logout
              </button>

            </>

          ) : (

            <>

              <Link
                to="/login"
                className="btn btn-outline btn-sm"
              >
                Log in
              </Link>

              <Link
                to="/register"
                className="btn btn-primary btn-sm"
              >
                Sign up
              </Link>

            </>

          )}

        </div>

      </div>

    </nav>

  );

}

export default Navbar;