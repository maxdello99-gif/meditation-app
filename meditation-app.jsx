import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';

const MeditationApp = () => {
  const [duration, setDuration] = useState(1440); // 24 minuti default
  const [time, setTime] = useState(1440); // Timer corrente
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState({});
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [view, setView] = useState('timer'); // 'timer' or 'calendar'
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customMinutes, setCustomMinutes] = useState('');
  const intervalRef = useRef(null);

  const presets = [
    { label: '10 min', value: 600 },
    { label: '15 min', value: 900 },
    { label: '20 min', value: 1200 },
    { label: '24 min', value: 1440 },
    { label: '30 min', value: 1800 },
  ];

  // Load sessions from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('meditationSessions');
    if (saved) {
      setSessions(JSON.parse(saved));
    }
  }, []);

  // Save sessions to localStorage
  useEffect(() => {
    localStorage.setItem('meditationSessions', JSON.stringify(sessions));
  }, [sessions]);

  // Timer logic
  useEffect(() => {
    if (isRunning && time > 0) {
      intervalRef.current = setInterval(() => {
        setTime(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            // Complete session
            completeSession();
            return duration;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, time, duration]);

  const completeSession = () => {
    const today = new Date().toISOString().split('T')[0];
    const currentCount = sessions[today] || 0;
    if (currentCount < 2) {
      setSessions(prev => ({
        ...prev,
        [today]: currentCount + 1
      }));
    }
  };

  const toggleTimer = () => setIsRunning(!isRunning);
  
  const resetTimer = () => {
    setIsRunning(false);
    setTime(duration);
  };

  const changeDuration = (newDuration) => {
    setDuration(newDuration);
    setTime(newDuration);
    setIsRunning(false);
    setShowCustomInput(false);
  };

  const handleCustomSubmit = () => {
    const minutes = parseInt(customMinutes);
    if (minutes && minutes > 0 && minutes <= 120) {
      const seconds = minutes * 60;
      changeDuration(seconds);
      setCustomMinutes('');
    }
  };

  const addSession = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    const currentCount = sessions[dateStr] || 0;
    if (currentCount < 2) {
      setSessions(prev => ({
        ...prev,
        [dateStr]: currentCount + 1
      }));
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek };
  };

  const calculateStreak = () => {
    const dates = Object.keys(sessions).sort().reverse();
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (let i = 0; i < dates.length; i++) {
      const sessionDate = new Date(dates[i]);
      sessionDate.setHours(0, 0, 0, 0);
      
      const diffDays = Math.floor((currentDate - sessionDate) / (1000 * 60 * 60 * 24));
      
      if (diffDays === streak) {
        if (sessions[dates[i]] >= 1) {
          streak++;
        }
      } else {
        break;
      }
    }
    
    return streak;
  };

  const getTotalSessions = () => {
    return Object.values(sessions).reduce((sum, count) => sum + count, 0);
  };

  const renderCalendar = () => {
    const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentMonth);
    const days = [];
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    // Empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty" />);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateStr = date.toISOString().split('T')[0];
      const sessionCount = sessions[dateStr] || 0;
      const isToday = dateStr === new Date().toISOString().split('T')[0];

      days.push(
        <div
          key={day}
          className={`calendar-day ${isToday ? 'today' : ''}`}
          onClick={() => addSession(date)}
        >
          <span className="day-number">{day}</span>
          <div className="session-dots">
            {[...Array(2)].map((_, i) => (
              <div
                key={i}
                className={`dot ${i < sessionCount ? 'filled' : ''}`}
              />
            ))}
          </div>
        </div>
      );
    }

    return days;
  };

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const progress = ((duration - time) / duration) * 100;
  const circumference = 2 * Math.PI * 140;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="app">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Crimson+Pro:wght@300;400;600&family=Work+Sans:wght@300;400;500&display=swap');

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          margin: 0;
          padding: 0;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        .app {
          min-height: 100vh;
          background: linear-gradient(135deg, #f5f1e8 0%, #e8e3d6 100%);
          font-family: 'Work Sans', sans-serif;
          color: #3a3a32;
          padding: 0;
          position: relative;
          overflow-x: hidden;
        }

        .app::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-image: 
            radial-gradient(circle at 20% 30%, rgba(139, 127, 102, 0.03) 0%, transparent 50%),
            radial-gradient(circle at 80% 70%, rgba(139, 127, 102, 0.03) 0%, transparent 50%);
          pointer-events: none;
        }

        .nav {
          display: flex;
          justify-content: center;
          gap: 0;
          padding: 2rem 1rem 1rem;
          position: relative;
          z-index: 10;
        }

        .nav-btn {
          background: transparent;
          border: none;
          padding: 0.75rem 2rem;
          font-family: 'Work Sans', sans-serif;
          font-size: 0.9rem;
          font-weight: 400;
          letter-spacing: 0.5px;
          text-transform: lowercase;
          color: #8b7f66;
          cursor: pointer;
          position: relative;
          transition: all 0.3s ease;
        }

        .nav-btn.active {
          color: #3a3a32;
          font-weight: 500;
        }

        .nav-btn::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 0;
          height: 2px;
          background: #8b7f66;
          transition: width 0.3s ease;
        }

        .nav-btn.active::after {
          width: 60%;
        }

        .container {
          max-width: 500px;
          margin: 0 auto;
          padding: 2rem 1.5rem;
          position: relative;
          z-index: 5;
        }

        /* Timer View */
        .timer-view {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 3rem;
          padding-top: 2rem;
        }

        .timer-circle {
          position: relative;
          width: 300px;
          height: 300px;
        }

        .timer-svg {
          transform: rotate(-90deg);
          width: 100%;
          height: 100%;
        }

        .timer-bg {
          fill: none;
          stroke: rgba(139, 127, 102, 0.1);
          stroke-width: 8;
        }

        .timer-progress {
          fill: none;
          stroke: #8b7f66;
          stroke-width: 8;
          stroke-linecap: round;
          transition: stroke-dashoffset 0.3s ease;
        }

        .timer-content {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          text-align: center;
        }

        .timer-time {
          font-family: 'Crimson Pro', serif;
          font-size: 4rem;
          font-weight: 300;
          color: #3a3a32;
          letter-spacing: -2px;
        }

        .timer-label {
          font-size: 0.85rem;
          color: #8b7f66;
          text-transform: lowercase;
          letter-spacing: 1px;
          margin-top: 0.5rem;
        }

        .timer-controls {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .duration-controls {
          margin-top: 2rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          align-items: center;
        }

        .duration-presets {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
          justify-content: center;
        }

        .preset-btn {
          background: rgba(255, 255, 255, 0.5);
          border: 1px solid rgba(139, 127, 102, 0.3);
          padding: 0.5rem 1rem;
          border-radius: 20px;
          font-family: 'Work Sans', sans-serif;
          font-size: 0.85rem;
          color: #8b7f66;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .preset-btn:hover {
          background: rgba(139, 127, 102, 0.1);
          border-color: #8b7f66;
        }

        .preset-btn.active {
          background: #8b7f66;
          color: #f5f1e8;
          border-color: #8b7f66;
        }

        .custom-input-container {
          display: flex;
          gap: 0.5rem;
          align-items: center;
        }

        .custom-input {
          width: 80px;
          padding: 0.5rem;
          border: 1px solid rgba(139, 127, 102, 0.3);
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.5);
          font-family: 'Work Sans', sans-serif;
          font-size: 0.9rem;
          color: #3a3a32;
          text-align: center;
        }

        .custom-input:focus {
          outline: none;
          border-color: #8b7f66;
        }

        .custom-btn {
          background: transparent;
          border: 1px solid rgba(139, 127, 102, 0.3);
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-family: 'Work Sans', sans-serif;
          font-size: 0.85rem;
          color: #8b7f66;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .custom-btn:hover {
          background: rgba(139, 127, 102, 0.1);
          border-color: #8b7f66;
        }

        .custom-toggle {
          background: transparent;
          border: none;
          color: #8b7f66;
          font-family: 'Work Sans', sans-serif;
          font-size: 0.85rem;
          cursor: pointer;
          text-decoration: underline;
          padding: 0.5rem;
        }

        .control-btn {
          background: transparent;
          border: 2px solid #8b7f66;
          width: 64px;
          height: 64px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
          color: #8b7f66;
        }

        .control-btn:hover {
          background: #8b7f66;
          color: #f5f1e8;
          transform: scale(1.05);
        }

        .control-btn.primary {
          width: 80px;
          height: 80px;
          background: #8b7f66;
          color: #f5f1e8;
          border: none;
        }

        .control-btn.primary:hover {
          background: #6d6350;
          transform: scale(1.05);
        }

        .stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          margin-top: 2rem;
        }

        .stat-card {
          background: rgba(255, 255, 255, 0.5);
          backdrop-filter: blur(10px);
          padding: 1.5rem;
          border-radius: 16px;
          text-align: center;
          border: 1px solid rgba(139, 127, 102, 0.1);
        }

        .stat-value {
          font-family: 'Crimson Pro', serif;
          font-size: 2.5rem;
          font-weight: 400;
          color: #3a3a32;
        }

        .stat-label {
          font-size: 0.85rem;
          color: #8b7f66;
          text-transform: lowercase;
          letter-spacing: 0.5px;
          margin-top: 0.5rem;
        }

        /* Calendar View */
        .calendar-view {
          padding-top: 1rem;
        }

        .calendar-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .calendar-month {
          font-family: 'Crimson Pro', serif;
          font-size: 1.5rem;
          font-weight: 400;
          color: #3a3a32;
          text-transform: capitalize;
        }

        .month-nav {
          display: flex;
          gap: 0.5rem;
        }

        .month-btn {
          background: transparent;
          border: 1px solid rgba(139, 127, 102, 0.3);
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #8b7f66;
          transition: all 0.2s ease;
        }

        .month-btn:hover {
          background: rgba(139, 127, 102, 0.1);
          border-color: #8b7f66;
        }

        .weekdays {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }

        .weekday {
          text-align: center;
          font-size: 0.75rem;
          color: #8b7f66;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          padding: 0.5rem 0;
        }

        .calendar-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 0.5rem;
        }

        .calendar-day {
          aspect-ratio: 1;
          background: rgba(255, 255, 255, 0.4);
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.25rem;
          cursor: pointer;
          transition: all 0.2s ease;
          border: 2px solid transparent;
          position: relative;
        }

        .calendar-day:hover {
          background: rgba(255, 255, 255, 0.6);
          transform: scale(1.05);
        }

        .calendar-day.today {
          border-color: #8b7f66;
          background: rgba(139, 127, 102, 0.1);
        }

        .calendar-day.empty {
          background: transparent;
          cursor: default;
        }

        .calendar-day.empty:hover {
          transform: none;
        }

        .day-number {
          font-size: 0.9rem;
          font-weight: 400;
          color: #3a3a32;
        }

        .session-dots {
          display: flex;
          gap: 3px;
        }

        .dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: rgba(139, 127, 102, 0.2);
          transition: all 0.2s ease;
        }

        .dot.filled {
          background: #8b7f66;
          transform: scale(1.2);
        }

        .calendar-stats {
          margin-top: 2rem;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
        }

        .calendar-stat {
          background: rgba(255, 255, 255, 0.5);
          backdrop-filter: blur(10px);
          padding: 1rem;
          border-radius: 12px;
          text-align: center;
          border: 1px solid rgba(139, 127, 102, 0.1);
        }

        .calendar-stat-value {
          font-family: 'Crimson Pro', serif;
          font-size: 1.8rem;
          font-weight: 400;
          color: #3a3a32;
        }

        .calendar-stat-label {
          font-size: 0.75rem;
          color: #8b7f66;
          text-transform: lowercase;
          letter-spacing: 0.5px;
          margin-top: 0.25rem;
        }

        @media (max-width: 480px) {
          .timer-circle {
            width: 260px;
            height: 260px;
          }

          .timer-time {
            font-size: 3.5rem;
          }

          .control-btn.primary {
            width: 70px;
            height: 70px;
          }

          .control-btn {
            width: 56px;
            height: 56px;
          }

          .calendar-month {
            font-size: 1.2rem;
          }

          .stat-value {
            font-size: 2rem;
          }
        }
      `}</style>

      <nav className="nav">
        <button
          className={`nav-btn ${view === 'timer' ? 'active' : ''}`}
          onClick={() => setView('timer')}
        >
          meditare
        </button>
        <button
          className={`nav-btn ${view === 'calendar' ? 'active' : ''}`}
          onClick={() => setView('calendar')}
        >
          percorso
        </button>
      </nav>

      <div className="container">
        {view === 'timer' ? (
          <div className="timer-view">
            <div className="timer-circle">
              <svg className="timer-svg" viewBox="0 0 300 300">
                <circle
                  className="timer-bg"
                  cx="150"
                  cy="150"
                  r="140"
                />
                <circle
                  className="timer-progress"
                  cx="150"
                  cy="150"
                  r="140"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="timer-content">
                <div className="timer-time">{formatTime(time)}</div>
                <div className="timer-label">respira</div>
              </div>
            </div>

            <div className="timer-controls">
              <button className="control-btn" onClick={resetTimer}>
                <RotateCcw size={20} />
              </button>
              <button className="control-btn primary" onClick={toggleTimer}>
                {isRunning ? <Pause size={24} /> : <Play size={24} />}
              </button>
            </div>

            <div className="duration-controls">
              <div className="duration-presets">
                {presets.map(preset => (
                  <button
                    key={preset.value}
                    className={`preset-btn ${duration === preset.value ? 'active' : ''}`}
                    onClick={() => changeDuration(preset.value)}
                    disabled={isRunning}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {!showCustomInput ? (
                <button 
                  className="custom-toggle"
                  onClick={() => setShowCustomInput(true)}
                  disabled={isRunning}
                >
                  altro tempo...
                </button>
              ) : (
                <div className="custom-input-container">
                  <input
                    type="number"
                    className="custom-input"
                    placeholder="min"
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleCustomSubmit()}
                    min="1"
                    max="120"
                  />
                  <button className="custom-btn" onClick={handleCustomSubmit}>
                    OK
                  </button>
                  <button className="custom-btn" onClick={() => {
                    setShowCustomInput(false);
                    setCustomMinutes('');
                  }}>
                    ✕
                  </button>
                </div>
              )}
            </div>

            <div className="stats">
              <div className="stat-card">
                <div className="stat-value">{calculateStreak()}</div>
                <div className="stat-label">giorni consecutivi</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{getTotalSessions()}</div>
                <div className="stat-label">sessioni totali</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="calendar-view">
            <div className="calendar-header">
              <h2 className="calendar-month">
                {currentMonth.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })}
              </h2>
              <div className="month-nav">
                <button className="month-btn" onClick={prevMonth}>
                  <ChevronLeft size={18} />
                </button>
                <button className="month-btn" onClick={nextMonth}>
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div className="weekdays">
              {['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'].map(day => (
                <div key={day} className="weekday">{day}</div>
              ))}
            </div>

            <div className="calendar-grid">
              {renderCalendar()}
            </div>

            <div className="calendar-stats">
              <div className="calendar-stat">
                <div className="calendar-stat-value">{calculateStreak()}</div>
                <div className="calendar-stat-label">streak</div>
              </div>
              <div className="calendar-stat">
                <div className="calendar-stat-value">{getTotalSessions()}</div>
                <div className="calendar-stat-label">totale</div>
              </div>
              <div className="calendar-stat">
                <div className="calendar-stat-value">
                  {Object.keys(sessions).filter(date => sessions[date] === 2).length}
                </div>
                <div className="calendar-stat-label">giorni 2/2</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MeditationApp;
