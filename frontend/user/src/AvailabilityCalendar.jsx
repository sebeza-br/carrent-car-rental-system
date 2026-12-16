
import { useEffect, useMemo, useState } from 'react';
import { getUnavailableDates } from './api';
import './AvailabilityCalendar.css';

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function monthStart(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date, amount) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

export default function AvailabilityCalendar({
  carId,
  pickupDate,
  returnDate,
  onChange,
}) {
  const [todayDate] = useState(() => new Date());

const today = formatDate(todayDate);

const [visibleMonth, setVisibleMonth] = useState(
  () => monthStart(todayDate)
);
  const [unavailableDates, setUnavailableDates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  

  useEffect(() => {
    let cancelled = false;

    async function loadAvailability() {
      setLoading(true);
      setError('');

      const start = formatDate(monthStart(visibleMonth));
      const end = formatDate(addMonths(visibleMonth, 1));

      try {
        const dates = await getUnavailableDates(carId, start, end);

        if (!cancelled) {
          setUnavailableDates(dates || []);
        }
      } catch (err) {
        console.error('Could not load availability:', err);

        if (!cancelled) {
          setUnavailableDates([]);
          setError('Could not load availability. Please try again.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAvailability();

    return () => {
      cancelled = true;
    };
  }, [carId, visibleMonth]);

  const unavailableSet = useMemo(
    () => new Set(unavailableDates),
    [unavailableDates]
  );

  const firstDay = monthStart(visibleMonth);
  const daysInMonth = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth() + 1,
    0
  ).getDate();

  const calendarCells = [
    ...Array(firstDay.getDay()).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  function isRangeAvailable(start, end) {
    if (!start || !end || end <= start) return false;

    const current = new Date(`${start}T00:00:00`);
    const finalDate = new Date(`${end}T00:00:00`);

    while (current < finalDate) {
      if (unavailableSet.has(formatDate(current))) return false;
      current.setDate(current.getDate() + 1);
    }

    return true;
  }

  function chooseDate(date) {
    if (error || loading) return;

    if (!pickupDate || (pickupDate && returnDate)) {
      if (unavailableSet.has(date)) return;

      onChange({
        pickupDate: date,
        returnDate: '',
      });

      return;
    }

    if (date <= pickupDate) return;

    if (!isRangeAvailable(pickupDate, date)) {
      return;
    }

    onChange({
      pickupDate,
      returnDate: date,
    });
  }

  function isDisabled(date) {
    if (!date || date < today || loading || error) return true;

    if (!pickupDate || returnDate) {
      return unavailableSet.has(date);
    }

    if (date <= pickupDate) return true;

    return !isRangeAvailable(pickupDate, date);
  }

  const monthLabel = visibleMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="availability-calendar">
      <div className="calendar-heading">
        <div>
          <span className="eyebrow">VEHICLE AVAILABILITY</span>
          <h3>Select your rental dates</h3>
        </div>

        <div className="calendar-navigation">
          <button
            type="button"
            onClick={() => setVisibleMonth(addMonths(visibleMonth, -1))}
            disabled={
              monthStart(visibleMonth) <= monthStart(todayDate)
            }
            aria-label="Previous month"
          >
            ‹
          </button>

          <strong>{monthLabel}</strong>

          <button
            type="button"
            onClick={() => setVisibleMonth(addMonths(visibleMonth, 1))}
            aria-label="Next month"
          >
            ›
          </button>
        </div>
      </div>

      <div className="calendar-legend">
        <span><i className="legend-available" /> Available</span>
        <span><i className="legend-booked" /> Booked</span>
        <span><i className="legend-selected" /> Selected</span>
      </div>

      {loading && <p>Checking vehicle availability...</p>}

      {error && <p className="calendar-error">{error}</p>}

      <div className="calendar-grid">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div className="calendar-weekday" key={day}>{day}</div>
        ))}

        {calendarCells.map((day, index) => {
          if (!day) {
            return <div key={`empty-${index}`} />;
          }

          const date = formatDate(
            new Date(
              visibleMonth.getFullYear(),
              visibleMonth.getMonth(),
              day
            )
          );

          const disabled = isDisabled(date);
          const selected = date === pickupDate || date === returnDate;
          const booked = unavailableSet.has(date);

          return (
            <button
              key={date}
              type="button"
              className={[
                'calendar-day',
                booked ? 'booked' : '',
                selected ? 'selected' : '',
                disabled ? 'disabled' : '',
              ].join(' ')}
              disabled={disabled}
              onClick={() => chooseDate(date)}
              aria-label={`${date}${booked ? ', booked' : ''}`}
              title={booked ? 'Already booked' : 'Select date'}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="calendar-selection">
        <div>
          <small>Pickup date</small>
          <strong>{pickupDate || 'Not selected'}</strong>
        </div>

        <div>
          <small>Return date</small>
          <strong>{returnDate || 'Not selected'}</strong>
        </div>
      </div>

      <p className="calendar-instruction">
        {!pickupDate
          ? 'Choose an available pickup date.'
          : !returnDate
            ? 'Now choose an available return date.'
            : 'Your selected rental dates are available.'}
      </p>
    </div>
  );
}
