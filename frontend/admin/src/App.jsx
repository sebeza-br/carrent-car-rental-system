import React, { useEffect, useMemo, useState } from 'react';

import {
  getCars,
  createCar,
  updateCar,
  deleteCar,
  getCustomers,
  getBookings,
  getPayments,
  deleteBooking
} from './api.js';

const read = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

const money = value =>
  'RWF ' + (Number(value) || 0).toLocaleString('en-US');

function CarForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(
    initial || {
      name: '',
      image: '',
      category: 'SUV',
      price: '',
      year: new Date().getFullYear(),
      licensePlate: '',
      transmission: 'Automatic',
      seats: '5 Seats',
      fuel: 'Petrol',
      description: '',
      available: true
    }
  );

  const update = e =>
    setForm({ ...form, [e.target.name]: e.target.value });

  function submit(e) {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.licensePlate.trim() ||
      !Number.isInteger(Number(form.year)) ||
      Number(form.year) < 1990 ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) <= 0
    ) return;

    onSave({
      ...form,
      id: initial?.id ||
        `${form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'car'}-${Date.now().toString(36)}`,
      name: form.name.trim(),
      price: Number(form.price),
      year: Number(form.year),
      licensePlate: form.licensePlate.trim().toUpperCase(),
      available: initial ? form.available : true
    });
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={e =>
        e.target === e.currentTarget && onClose()
      }
    >
      <form className="modal" onSubmit={submit}>
        <div className="modal-heading">
          <div>
            <span className="eyebrow">FLEET MANAGEMENT</span>
            <h2>{initial ? 'Edit car' : 'Add a car'}</h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <label>
          Car name
          <input
            name="name"
            value={form.name}
            onChange={update}
            required
            placeholder="e.g. Honda CR-V"
          />
        </label>

        <div className="form-grid">
          <label>
            Daily price (RWF)
            <input
              name="price"
              type="number"
              min="1"
              step="1"
              value={form.price}
              onChange={update}
              required
            />
          </label>

          <label>
            Year
            <input
              name="year"
              type="number"
              min="1990"
              max={new Date().getFullYear() + 1}
              value={form.year}
              onChange={update}
              required
            />
          </label>
        </div>

        <label>
          Registration / license plate
          <input
            name="licensePlate"
            value={form.licensePlate || ''}
            onChange={update}
            required
            placeholder="e.g. RAC200B"
          />
        </label>

        <label>
          Image path
          <input
            name="image"
            value={form.image}
            onChange={update}
            required
            placeholder="images/car4.jpg"
          />
          <small>
            Use an image path from your project's public/images folder.
          </small>
        </label>

        <div className="form-grid">
          <label>
            Transmission
            <input
              name="transmission"
              value={form.transmission}
              onChange={update}
              required
            />
          </label>

          <label>
            Seats
            <input
              name="seats"
              value={form.seats}
              onChange={update}
              required
            />
          </label>
        </div>

        <label>
          Fuel type
          <input
            name="fuel"
            value={form.fuel}
            onChange={update}
            required
          />
        </label>

        <label>
          Description
          <textarea
            name="description"
            value={form.description}
            onChange={update}
            rows="3"
          />
        </label>

        <div className="modal-actions">
          <button
            className="button button-light"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>

          <button className="button button-primary" type="submit">
            {initial ? 'Save changes' : 'Add car'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function App() {
  const [user] = useState(() =>
    read('carRentCurrentUser', null)
  );

  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [paymentsLoading, setPaymentsLoading] = useState(true);
  const [cars, setCars] = useState([]);
  const [carsLoading, setCarsLoading] = useState(true);
  const [dbCustomers, setDbCustomers] = useState([]);
  const [notice, setNotice] = useState('');

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [carModal, setCarModal] = useState(null);
  const [active, setActive] = useState('overview');

  // Load cars from the database.
  useEffect(() => {
    let cancelled = false;

    async function loadCars() {
      try {
        const databaseCars = await getCars();

        if (!cancelled) {
          setCars(databaseCars);
        }
      } catch (error) {
        console.error('Could not load cars:', error);

        if (!cancelled) {
          setNotice(
            `Could not load vehicles from the database: ${error.message}`
          );
        }
      } finally {
        if (!cancelled) setCarsLoading(false);
      }
    }

    loadCars();

    return () => {
      cancelled = true;
    };
  }, []);

  // Load bookings from the database.
  useEffect(() => {
    let cancelled = false;

    async function loadBookings() {
      try {
        const data = await getBookings();

        if (!Array.isArray(data)) {
          throw new Error('Unexpected bookings API response.');
        }

        if (!cancelled) setBookings(data);
      } catch (error) {
        console.error('Could not load bookings:', error);

        if (!cancelled) {
          setNotice(`Could not load bookings: ${error.message}`);
        }
      }
    }

    loadBookings();

    return () => {
      cancelled = true;
    };
  }, []);

  // Load payments from the database.
  useEffect(() => {
    let cancelled = false;

    async function loadPayments() {
      try {
        const data = await getPayments();

        if (!Array.isArray(data)) {
          throw new Error('Unexpected payments API response.');
        }

        if (!cancelled) setPayments(data);
      } catch (error) {
        console.error('Could not load payments:', error);

        if (!cancelled) {
          setNotice(`Could not load payments: ${error.message}`);
        }
      } finally {
        if (!cancelled) setPaymentsLoading(false);
      }
    }

    loadPayments();

    return () => {
      cancelled = true;
    };
  }, []);

  // Load customers from the database.
  useEffect(() => {
    let cancelled = false;

    async function loadCustomers() {
      try {
        const databaseCustomers = await getCustomers();

        if (!cancelled) {
          setDbCustomers(databaseCustomers);
        }
      } catch (error) {
        console.error('Could not load customers:', error);

        if (!cancelled) {
          setNotice(
            `Could not load customers from the database: ${error.message}`
          );
        }
      }
    }

    loadCustomers();

    return () => {
      cancelled = true;
    };
  }, []);

  // Filter bookings by search text and status.
  const filteredBookings = useMemo(
    () =>
      bookings.filter(b => {
        const text = [
          b.reference,
          b.fullName,
          b.email,
          b.selectedCar,
          b.carName,
          b.id,
          b.customerId,
          b.carId
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        const state = String(
          b.status ||
          b.paymentStatus ||
          (b.paid ? 'Paid' : 'Pending')
        ).toLowerCase();

        const matchesStatus =
          status === 'all' ||
          (
            status === 'paid'
              ? ['paid', 'completed', 'confirmed'].includes(state)
              : ['pending', 'unpaid'].includes(state)
          );

        return text.includes(query.toLowerCase()) && matchesStatus;
      }),
    [bookings, query, status]
  );

  const customers = dbCustomers;

  // Calculate paid revenue and linked completed bookings.
  const completedPayments = payments.filter(
    payment =>
      String(payment.status || '').toUpperCase() === 'COMPLETED'
  );

  const completedRentalIds = new Set(
    completedPayments.map(payment => String(payment.rentalId))
  );

  const paidBookings = bookings.filter(
    booking => completedRentalIds.has(String(booking.id))
  );

  const revenue = completedPayments.reduce(
    (sum, payment) => sum + (Number(payment.amount) || 0),
    0
  );

  // Calculate statistics for the last six months.
  const monthlyStats = useMemo(() => {
    const now = new Date();

    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - 5 + index,
        1
      );

      return {
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: date.toLocaleDateString('en', { month: 'short' }),
        bookings: 0,
        revenue: 0
      };
    });

    const monthIndex = new Map(
      months.map((month, index) => [month.key, index])
    );

    bookings.forEach(booking => {
      const rawDate =
        booking.rentalDate ||
        booking.createdAt ||
        booking.bookingDate ||
        booking.date ||
        booking.pickupDate ||
        booking.startDate;

      if (!rawDate) return;

      const date = new Date(rawDate);

      if (Number.isNaN(date.getTime())) return;

      const index = monthIndex.get(
        `${date.getFullYear()}-${date.getMonth()}`
      );

      if (index === undefined) return;

      months[index].bookings += 1;

      const matchingPayments = payments.filter(
        payment =>
          String(payment.rentalId) === String(booking.id) &&
          String(payment.status || '').toUpperCase() === 'COMPLETED'
      );

      months[index].revenue += matchingPayments.reduce(
        (sum, payment) => sum + (Number(payment.amount) || 0),
        0
      );
    });

    return months;
  }, [bookings, payments]);

  const hasDatedBookings = monthlyStats.some(
    month => month.bookings > 0
  );

  const hasDatedRevenue = monthlyStats.some(
    month => month.revenue > 0
  );

  // Calculate booking status breakdown.
  const bookingBreakdown = useMemo(() => {
    const counts = {
      paid: 0,
      pending: 0,
      cancelled: 0,
      other: 0
    };

    bookings.forEach(booking => {
      const state = String(
        booking.status ||
        booking.paymentStatus ||
        (booking.paid ? 'paid' : 'pending')
      ).toLowerCase();

      if (state.includes('cancel')) {
        counts.cancelled += 1;
      } else if (
        state === 'paid' ||
        state.includes('complete') ||
        state.includes('confirm')
      ) {
        counts.paid += 1;
      } else if (
        state.includes('pending') ||
        state.includes('unpaid')
      ) {
        counts.pending += 1;
      } else {
        counts.other += 1;
      }
    });

    return counts;
  }, [bookings]);

  // Calculate vehicle category breakdown.
  const categoryBreakdown = useMemo(() => {
    const counts = {};

    cars.forEach(car => {
      const category = car.category || 'Uncategorized';
      counts[category] = (counts[category] || 0) + 1;
    });

    return Object.entries(counts).sort(
      (a, b) => b[1] - a[1]
    );
  }, [cars]);

  const paidRate = bookings.length
    ? Math.round((paidBookings.length / bookings.length) * 100)
    : 0;

  const averagePaidBooking = paidBookings.length
    ? revenue / paidBookings.length
    : 0;

  const availabilityRate = cars.length
    ? Math.round(
        (
          cars.filter(car => car.available !== false).length /
          cars.length
        ) * 100
      )
    : 0;

  // Save or update a car.
  const saveCar = async car => {
    try {
      const exists = cars.some(
        item => String(item.id) === String(car.id)
      );

      const saved = exists
        ? await updateCar(car.id, car)
        : await createCar(car);

      setCars(old =>
        exists
          ? old.map(item =>
              String(item.id) === String(car.id) ? saved : item
            )
          : [...old, saved]
      );

      setCarModal(null);

      setNotice(
        exists
          ? 'Car details updated in the database.'
          : 'Car added to the database.'
      );
    } catch (error) {
      setNotice(`Could not save car: ${error.message}`);
    }
  };

  // Change vehicle availability.
  const toggleCar = async car => {
    try {
      const updated = await updateCar(car.id, {
        ...car,
        available: car.available === false
      });

      setCars(old =>
        old.map(item =>
          String(item.id) === String(car.id) ? updated : item
        )
      );

      setNotice(
        `${car.name} availability updated in the database.`
      );
    } catch (error) {
      setNotice(
        `Could not update availability: ${error.message}`
      );
    }
  };

  // Delete a vehicle.
  const removeCar = async car => {
    if (!window.confirm(`Delete ${car.name} from the database?`)) {
      return;
    }

    try {
      await deleteCar(car.id);

      setCars(old =>
        old.filter(item => String(item.id) !== String(car.id))
      );

      setNotice(`${car.name} deleted from the database.`);
    } catch (error) {
      setNotice(`Could not delete car: ${error.message}`);
    }
  };

  // Delete a booking.
  const removeBooking = async booking => {
    const ref = booking.reference || booking.id;

    if (!window.confirm(`Delete booking ${ref || ''}?`)) {
      return;
    }

    try {
      await deleteBooking(booking.id);

      setBookings(old =>
        old.filter(item => item.id !== booking.id)
      );

      setNotice('Booking deleted successfully from the database.');
    } catch (error) {
      console.error('Could not delete booking:', error);
      setNotice(`Could not delete booking: ${error.message}`);
    }
  };

  const logout = () => {
    localStorage.removeItem('carRentCurrentUser');
    window.location.href = '/admin-login.html';
  };

  if (!user || user.role !== 'admin') {
    return (
      <main className="auth-message">
        <div className="auth-mark">
          <Icon name="car" />
        </div>
        <h1>Admin sign-in required</h1>
        <p>
          Sign in with your CarRent administrator account to open this dashboard.
        </p>
        <button
          className="button button-primary"
          onClick={() => {
            window.location.href = '/admin-login.html';
          }}
        >
          Go to admin login
        </button>
        <small>
          If your login page is outside this React project,
          copy it into the public folder first.
        </small>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview">
          <span className="brand-symbol">
            <BrandMark />
          </span>
          <span>
            CarRent
            <small>ADMIN CONSOLE</small>
          </span>
        </a>

        <div className="side-label">WORKSPACE</div>

        <nav className="side-nav">
          {[
            ['overview', 'grid', 'Overview'],
            ['cars', 'car', 'Car management'],
            ['bookings', 'calendar', 'Bookings'],
            ['payments', 'wallet', 'Payments'],
            ['customers', 'users', 'Customers']
          ].map(([id, icon, label]) => (
            <button
              key={id}
              className={
                active === id ? 'nav-item selected' : 'nav-item'
              }
              onClick={() => {
                setActive(id);
                setQuery('');
                setStatus('all');
                window.scrollTo({
                  top: 0,
                  behavior: 'smooth'
                });
              }}
            >
              <span>
                <Icon name={icon} />
              </span>
              {label}

              {id === 'bookings' && bookings.length > 0 && (
                <b>{bookings.length}</b>
              )}

              {id === 'payments' && payments.length > 0 && (
                <b>{payments.length}</b>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="avatar">
            {(user.name || 'A').slice(0, 1).toUpperCase()}
          </div>

          <div className="profile">
            <strong>{user.name || 'Administrator'}</strong>
            <small>Administrator</small>
          </div>

          <button
            className="logout-button"
            onClick={logout}
            title="Log out"
          >
            ↗
          </button>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="breadcrumb">
            CarRent <span>/</span> Admin
          </div>

          <div className="topbar-right">
            <span className="live-dot" />
            Local dashboard

            <a
              className="button button-outline"
              href="http://localhost:5173/"
              target="_blank"
              rel="noreferrer"
            >
              Customer website ↗
            </a>

            <div className="avatar avatar-small">
              {(user.name || 'A').slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>

        <section className="page-heading">
          <div>
            <span className="eyebrow">
              {active === 'overview'
                ? 'OVERVIEW'
                : active === 'cars'
                ? 'FLEET OPERATIONS'
                : active === 'bookings'
                ? 'RESERVATIONS'
                : active === 'payments'
                ? 'PAYMENTS'
                : 'PEOPLE'}
            </span>

            <h1>
              {active === 'overview'
                ? 'Overview'
                : active === 'cars'
                ? 'Car management'
                : active === 'bookings'
                ? 'Bookings'
                : active === 'payments'
                ? 'Payments'
                : 'Customers'}
            </h1>

            <p>
              {active === 'overview'
                ? 'Monitor your fleet, reservations and business performance.'
                : active === 'cars'
                ? 'Add vehicles, update details and manage availability.'
                : active === 'bookings'
                ? 'Review and manage customer reservations.'
                : active === 'payments'
                ? 'Review payments recorded for customer rentals.'
                : 'View registered customer accounts and their activity.'}
            </p>
          </div>

          {active === 'cars' && (
            <button
              className="button button-primary"
              onClick={() => setCarModal({ mode: 'add' })}
            >
              ＋ Add new car
            </button>
          )}
        </section>

        {notice && (
          <div className="notice" role="status">
            <span>✓</span>
            {notice}
            <button
              onClick={() => setNotice('')}
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
        )}

        {active === 'overview' && (
          <>
            <section className="stats-grid" aria-label="Business statistics">
              <Stat
                icon="calendar"
                label="Total bookings"
                value={bookings.length}
                note="All reservations"
              />

              <Stat
                icon="users"
                label="Customers"
                value={customers.length}
                note="Registered customers"
              />

              <Stat
                icon="wallet"
                label="Paid revenue"
                value={money(revenue)}
                note={`${paidBookings.length} paid booking${paidBookings.length === 1 ? '' : 's'}`}
              />

              <Stat
                icon="car"
                label="Cars in fleet"
                value={cars.length}
                note={`${cars.filter(c => c.available !== false).length} currently available`}
              />
            </section>

            <section className="analytics-intro">
              <div>
                <span className="eyebrow">BUSINESS INTELLIGENCE</span>
                <h2>Performance insights</h2>
                <p>
                  Understand reservations, revenue and fleet utilisation at a glance.
                </p>
              </div>

              <span className="analytics-period">
                <i /> Last 6 months
              </span>
            </section>

            <section
              className="overview-grid analytics-grid"
              aria-label="Business analytics"
            >
              <article className="overview-panel chart-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">RESERVATIONS</span>
                    <h2>Booking trends</h2>
                    <p>Monthly reservation volume across the last six months.</p>
                  </div>
                  <span className="panel-icon">▥</span>
                </div>

                <div className="chart-kpi">
                  <strong>
                    {monthlyStats.reduce(
                      (sum, month) => sum + month.bookings,
                      0
                    )}
                  </strong>
                  <span>bookings in this period</span>
                </div>

                {hasDatedBookings ? (
                  <div
                    className="bar-chart"
                    role="img"
                    aria-label="Monthly booking counts for the last six months"
                  >
                    {monthlyStats.map(month => (
                      <div className="bar-column" key={month.key}>
                        <strong>{month.bookings}</strong>
                        <div className="bar-track">
                          <span
                            className="bar-fill"
                            style={{
                              height: `${Math.max(
                                5,
                                month.bookings /
                                  Math.max(
                                    ...monthlyStats.map(item => item.bookings),
                                    1
                                  ) *
                                  100
                              )}%`
                            }}
                          />
                        </div>
                        <small>{month.label}</small>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="chart-empty compact">
                    <span className="chart-empty-icon">▥</span>
                    <strong>No dated bookings yet</strong>
                    <span>
                      Booking trends will appear when reservations include a booking or pickup date.
                    </span>
                  </div>
                )}
              </article>

              <article className="overview-panel chart-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">INCOME</span>
                    <h2>Paid revenue</h2>
                    <p>Monthly income from paid reservations.</p>
                  </div>
                  <span className="panel-icon">$</span>
                </div>

                <div className="chart-kpi">
                  <strong>
                    {money(
                      monthlyStats.reduce(
                        (sum, month) => sum + month.revenue,
                        0
                      )
                    )}
                  </strong>
                  <span>collected in this period</span>
                </div>

                {hasDatedRevenue ? (
                  <div className="bar-chart revenue-chart">
                    {monthlyStats.map(month => (
                      <div className="bar-column" key={month.key}>
                        <strong>{money(month.revenue)}</strong>
                        <div className="bar-track">
                          <span
                            className="bar-fill revenue-fill"
                            style={{
                              height: `${Math.max(
                                5,
                                month.revenue /
                                  Math.max(
                                    ...monthlyStats.map(item => item.revenue),
                                    1
                                  ) *
                                  100
                              )}%`
                            }}
                          />
                        </div>
                        <small>{month.label}</small>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="chart-empty compact">
                    <span className="chart-empty-icon">$</span>
                    <strong>No revenue trend yet</strong>
                    <span>
                      Paid booking revenue will be charted here when dated payments are recorded.
                    </span>
                  </div>
                )}
              </article>

              <article className="overview-panel breakdown-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">BOOKING HEALTH</span>
                    <h2>Reservation status</h2>
                    <p>How recorded reservations are progressing.</p>
                  </div>
                  <span className="panel-icon">◉</span>
                </div>

                {bookings.length ? (
                  <>
                    <div className="status-summary">
                      <strong>{bookings.length}</strong>
                      <span>total reservations</span>
                      <b>{paidRate}% paid / confirmed</b>
                    </div>

                    <div
                      className="stacked-track"
                      aria-label={`${bookingBreakdown.paid} paid or confirmed, ${bookingBreakdown.pending} pending, ${bookingBreakdown.cancelled} cancelled, ${bookingBreakdown.other} other`}
                    >
                      <span
                        className="stack-paid"
                        style={{
                          width: `${bookingBreakdown.paid / bookings.length * 100}%`
                        }}
                      />
                      <span
                        className="stack-pending"
                        style={{
                          width: `${bookingBreakdown.pending / bookings.length * 100}%`
                        }}
                      />
                      <span
                        className="stack-cancelled"
                        style={{
                          width: `${bookingBreakdown.cancelled / bookings.length * 100}%`
                        }}
                      />
                      <span
                        className="stack-other"
                        style={{
                          width: `${bookingBreakdown.other / bookings.length * 100}%`
                        }}
                      />
                    </div>

                    <div className="breakdown-list">
                      <div>
                        <i className="legend-dot available-dot" />
                        Paid / confirmed
                        <b>{bookingBreakdown.paid}</b>
                      </div>

                      <div>
                        <i className="legend-dot pending-dot" />
                        Pending
                        <b>{bookingBreakdown.pending}</b>
                      </div>

                      <div>
                        <i className="legend-dot unavailable-dot" />
                        Cancelled
                        <b>{bookingBreakdown.cancelled}</b>
                      </div>

                      {bookingBreakdown.other > 0 && (
                        <div>
                          <i className="legend-dot other-dot" />
                          Other statuses
                          <b>{bookingBreakdown.other}</b>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="chart-empty compact">
                    <strong>No reservations to analyse</strong>
                    <span>
                      Status distribution will appear when bookings are recorded.
                    </span>
                  </div>
                )}
              </article>

              <article className="overview-panel breakdown-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">FLEET MIX</span>
                    <h2>Vehicles by category</h2>
                    <p>How your current fleet is distributed.</p>
                  </div>
                  <span className="panel-icon">
                    <Icon name="categories" />
                  </span>
                </div>

                {cars.length ? (
                  <div className="category-breakdown">
                    {categoryBreakdown.map(([category, count]) => (
                      <div className="category-row" key={category}>
                        <div>
                          <span>{category}</span>
                          <b>{count}</b>
                        </div>
                        <div className="category-track">
                          <i
                            style={{
                              width: `${count / cars.length * 100}%`
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="chart-empty compact">
                    <strong>No vehicles in your fleet</strong>
                    <span>
                      Add vehicles to see the category breakdown.
                    </span>
                  </div>
                )}

                <div className="mini-metrics">
                  <div>
                    <span>Availability rate</span>
                    <strong>{availabilityRate}%</strong>
                  </div>
                  <div>
                    <span>Average paid booking</span>
                    <strong>{money(averagePaidBooking)}</strong>
                  </div>
                </div>
              </article>

              <article className="overview-panel performance-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">LATEST RESERVATIONS</span>
                    <h2>Recent booking activity</h2>
                    <p>
                      The latest reservations retrieved from the CarRent database.
                    </p>
                  </div>
                  <span className="panel-icon">↗</span>
                </div>

                {bookings.length === 0 ? (
                  <div className="chart-empty">
                    <span className="chart-empty-icon">▥</span>
                    <strong>No booking activity yet</strong>
                    <span>
                      New reservations will appear here once customers make bookings.
                    </span>
                  </div>
                ) : (
                  <div className="activity-list">
                    {[...bookings]
                      .sort((a, b) => {
                        const dateA = new Date(
                          a.rentalDate || a.createdAt || a.startDate || 0
                        ).getTime();

                        const dateB = new Date(
                          b.rentalDate || b.createdAt || b.startDate || 0
                        ).getTime();

                        return (
                          dateB - dateA ||
                          Number(b.id || 0) - Number(a.id || 0)
                        );
                      })
                      .slice(0, 5)
                      .map((booking, index) => {
                        const customer = dbCustomers.find(
                          c => String(c.id) === String(booking.customerId)
                        );

                        const car = cars.find(
                          c => String(c.id) === String(booking.carId)
                        );

                        const customerName = customer
                          ? `${customer.firstName || ''} ${customer.lastName || ''}`.trim()
                          : (
                              booking.customerId
                                ? `Customer #${booking.customerId}`
                                : 'Customer booking'
                            );

                        const carName =
                          car?.name ||
                          (
                            booking.carId
                              ? `Car #${booking.carId}`
                              : 'Vehicle not specified'
                          );

                        const total =
                          booking.totalCost ??
                          booking.total ??
                          booking.totalPrice ??
                          booking.amount;

                        return (
                          <div
                            className="activity-row"
                            key={booking.id || index}
                          >
                            <span className="activity-dot" />
                            <div>
                              <strong>{customerName}</strong>
                              <small>{carName}</small>
                            </div>
                            <b>{money(total)}</b>
                          </div>
                        );
                      })}
                  </div>
                )}
              </article>

              <article className="overview-panel fleet-panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">FLEET STATUS</span>
                    <h2>Vehicle availability</h2>
                    <p>Current status of your vehicles.</p>
                  </div>
                  <span className="panel-icon">
                    <Icon name="fleet" />
                  </span>
                </div>

                <div className="fleet-total">
                  <strong>{cars.length}</strong>
                  <span>vehicles in fleet</span>
                </div>

                <div className="fleet-track">
                  <span
                    className="fleet-available"
                    style={{
                      width: `${
                        cars.length
                          ? (
                              cars.filter(car => car.available !== false).length /
                              cars.length
                            ) * 100
                          : 0
                      }%`
                    }}
                  />
                  <span
                    className="fleet-unavailable"
                    style={{
                      width: `${
                        cars.length
                          ? (
                              cars.filter(car => car.available === false).length /
                              cars.length
                            ) * 100
                          : 0
                      }%`
                    }}
                  />
                </div>

                <div className="fleet-legend">
                  <span>
                    <i className="legend-dot available-dot" />
                    Available
                    <b>
                      {cars.filter(car => car.available !== false).length}
                    </b>
                  </span>

                  <span>
                    <i className="legend-dot unavailable-dot" />
                    Unavailable
                    <b>
                      {cars.filter(car => car.available === false).length}
                    </b>
                  </span>
                </div>

                <button
                  className="text-link"
                  onClick={() => {
                    setActive('cars');
                    window.scrollTo({
                      top: 0,
                      behavior: 'smooth'
                    });
                  }}
                >
                  Manage fleet <span>→</span>
                </button>
              </article>
            </section>
          </>
        )}

        {active === 'cars' && (
          <section className="section-card" id="cars">
            <div className="section-heading">
              <div>
                <span className="eyebrow">FLEET</span>
                <h2>Car management</h2>
                <p>
                  Add, update availability, edit details, or remove a vehicle.
                </p>
              </div>

              <button
                className="button button-outline"
                onClick={() => setCarModal({ mode: 'add' })}
              >
                ＋ Add car
              </button>
            </div>

            {carsLoading ? (
              <div className="empty-state">
                <h3>Loading fleet…</h3>
                <p>Retrieving vehicles from the CarRent database.</p>
              </div>
            ) : cars.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">▣</div>
                <h3>Your fleet is empty</h3>
                <p>Add your first car to start building your fleet.</p>
                <button
                  className="button button-primary"
                  onClick={() => setCarModal({ mode: 'add' })}
                >
                  Add your first car
                </button>
              </div>
            ) : (
              <div className="car-grid">
                {cars.map(car => (
                  <article className="car-card" key={car.id}>
                    <div className="car-image-wrap">
                      <img
                        src={car.image || '/images/car1.jpg'}
                        alt={car.name}
                        onError={e => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = '/images/car2.jpg';
                        }}
                      />

                      <span
                        className={
                          car.available === false
                            ? 'status-pill unavailable'
                            : 'status-pill available'
                        }
                      >
                        <i />
                        {car.available === false
                          ? 'Unavailable'
                          : 'Available'}
                      </span>

                      <span className="category-pill">
                        {car.category || 'Uncategorized'}
                      </span>
                    </div>

                    <div className="car-body">
                      <div className="car-title-row">
                        <h3>{car.name}</h3>
                        <div className="car-price">
                          {money(car.price)}
                          <small>/day</small>
                        </div>
                      </div>

                     <div className="spec-list">
  <span><Icon name="settings" /> {car.transmission || '—'}</span>
  <span><Icon name="users" /> {car.seats || '—'}</span>
  <span><Icon name="fuel" /> {car.fuel || '—'}</span>
</div>

                      <p className="car-description">
                        {car.description || 'No description provided.'}
                      </p>

                      <div className="car-actions">
                        <button
                          className="button button-light"
                          onClick={() => setCarModal(car)}
                        >
                          Edit
                        </button>

                        <button
                          className={
                            car.available === false
                              ? 'button button-available'
                              : 'button button-unavailable'
                          }
                          onClick={() => toggleCar(car)}
                        >
                          {car.available === false
                            ? 'Mark available'
                            : 'Mark unavailable'}
                        </button>

                        <button
                          className="button button-delete"
                          onClick={() => removeCar(car)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {active === 'bookings' && (
          <section className="section-card" id="bookings">
            <div className="section-heading">
              <div>
                <span className="eyebrow">RESERVATIONS</span>
                <h2>Booking management</h2>
                <p>Search reservations and filter by payment status.</p>
              </div>
              <span className="count-chip">
                {filteredBookings.length} results
              </span>
            </div>

            <div className="table-controls">
              <div className="search-field">
                <span>⌕</span>
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search customer, car or reference…"
                  aria-label="Search bookings"
                />
              </div>

              <select
                value={status}
                onChange={e => setStatus(e.target.value)}
                aria-label="Filter booking status"
              >
                <option value="all">All statuses</option>
                <option value="paid">Paid / confirmed</option>
                <option value="pending">Pending</option>
              </select>
            </div>

            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Customer</th>
                    <th>Car</th>
                    <th>Dates</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredBookings.map((b, i) => {
                    const customer = dbCustomers.find(
                      c => String(c.id) === String(b.customerId)
                    );

                    const car = cars.find(
                      c => String(c.id) === String(b.carId)
                    );

                    const customerName = customer
                      ? `${customer.firstName || ''} ${customer.lastName || ''}`.trim()
                      : (
                          b.fullName ||
                          b.name ||
                          (b.customerId
                            ? `Customer #${b.customerId}`
                            : '—')
                        );

                    const carName = car
                      ? (
                          car.name ||
                          `${car.brand || ''} ${car.model || ''}`.trim()
                        )
                      : (
                          b.selectedCar ||
                          b.carName ||
                          b.car ||
                          (b.carId ? `Car #${b.carId}` : '—')
                        );

                    const state = String(
                      b.status ||
                      b.paymentStatus ||
                      (b.paid ? 'Paid' : 'Pending')
                    );

                    return (
                      <tr key={b.reference || b.id || i}>
                        <td>
                          <strong>
                            {b.reference || b.id || `Booking ${i + 1}`}
                          </strong>
                        </td>

                        <td>
                          {customerName}
                          <small className="cell-sub">
                            {customer?.email || b.email || ''}
                          </small>
                        </td>

                        <td>{carName}</td>

                        <td>
                          {b.pickupDate || b.startDate || '—'}
                          <small className="cell-sub">
                            to {b.returnDate || b.endDate || '—'}
                          </small>
                        </td>

                        <td>
                          {money(
                            b.totalCost ??
                            b.total ??
                            b.totalPrice ??
                            b.amount
                          )}
                        </td>

                        <td>
                          <span
                            className={
                              ['paid', 'completed', 'confirmed'].includes(
                                state.toLowerCase()
                              )
                                ? 'table-status paid'
                                : 'table-status pending'
                            }
                          >
                            {state}
                          </span>
                        </td>

                        <td>
                          <button
                            className="text-danger"
                            onClick={() => removeBooking(b)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredBookings.length === 0 && (
                    <tr>
                      <td colSpan="7">
                        <div className="table-empty">
                          No bookings match your search.
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {active === 'payments' && (
          <section className="section-card" id="payments">
            <div className="section-heading">
              <div>
                <span className="eyebrow">TRANSACTIONS</span>
                <h2>Payment management</h2>
                <p>Payments retrieved from the CarRent database.</p>
              </div>

              <span className="count-chip">
                {payments.length} payments
              </span>
            </div>

            {paymentsLoading ? (
              <div className="empty-state">
                <h3>Loading payments…</h3>
                <p>Retrieving payment records from the database.</p>
              </div>
            ) : (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Transaction</th>
                      <th>Rental ID</th>
                      <th>Customer</th>
                      <th>Amount</th>
                      <th>Method</th>
                      <th>Payment date</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {payments.map((payment, index) => {
                      const rental = bookings.find(
                        item =>
                          String(item.id) === String(payment.rentalId)
                      );

                      const customer = rental
                        ? dbCustomers.find(
                            item =>
                              String(item.id) === String(rental.customerId)
                          )
                        : null;

                      const customerName = customer
                        ? `${customer.firstName || ''} ${customer.lastName || ''}`.trim()
                        : (
                            rental?.customerId
                              ? `Customer #${rental.customerId}`
                              : '—'
                          );

                      const paymentStatus = String(
                        payment.status || 'UNKNOWN'
                      );

                      return (
                        <tr
                          key={
                            payment.id ||
                            payment.transactionId ||
                            index
                          }
                        >
                          <td>
                            <strong>
                              {payment.transactionId ||
                                `Payment #${payment.id}`}
                            </strong>
                          </td>

                          <td>{payment.rentalId ?? '—'}</td>
                          <td>{customerName}</td>
                          <td>{money(payment.amount)}</td>

                          <td>
                            {String(payment.method || '—').replaceAll(
                              '_',
                              ' '
                            )}
                          </td>

                          <td>
                            {payment.paymentDate
                              ? new Date(
                                  payment.paymentDate
                                ).toLocaleString()
                              : '—'}
                          </td>

                          <td>
                            <span
                              className={
                                paymentStatus.toUpperCase() === 'COMPLETED'
                                  ? 'table-status paid'
                                  : 'table-status pending'
                              }
                            >
                              {paymentStatus}
                            </span>
                          </td>
                        </tr>
                      );
                    })}

                    {payments.length === 0 && (
                      <tr>
                        <td colSpan="7">
                          <div className="table-empty">
                            No payments have been recorded yet.
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {active === 'customers' && (
          <section className="section-card" id="customers">
            <div className="section-heading">
              <div>
                <span className="eyebrow">PEOPLE</span>
                <h2>Customer management</h2>
                <p>
                  Registered customers retrieved from the CarRent database.
                </p>
              </div>

              <span className="count-chip">
                {customers.length} customers
              </span>
            </div>

            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Email</th>
                    <th>Customer ID</th>
                    <th>Bookings</th>
                    <th>Role</th>
                  </tr>
                </thead>

                <tbody>
                  {customers.map((c, i) => {
                    const count = bookings.filter(b => {
                      if (b.customerId != null) {
                        return String(b.customerId) === String(c.id);
                      }

                      return (
                        (b.email || '').toLowerCase() ===
                        (c.email || '').toLowerCase()
                      );
                    }).length;

                    const customerName =
                      `${c.firstName || ''} ${c.lastName || ''}`.trim() ||
                      'Customer';

                    return (
                      <tr key={c.id || c.email || i}>
                        <td>
                          <div className="customer-name">
                            <span className="customer-avatar">
                              {customerName.slice(0, 1).toUpperCase()}
                            </span>
                            <strong>{customerName}</strong>
                          </div>
                        </td>

                        <td>{c.email || '—'}</td>
                        <td>{c.id || c.userId || '—'}</td>
                        <td>{count}</td>

                        <td>
                          <span className="role-pill">Customer</span>
                        </td>
                      </tr>
                    );
                  })}

                  {customers.length === 0 && (
                    <tr>
                      <td colSpan="5">
                        <div className="table-empty">
                          No customers registered yet.
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <footer className="footer">
          © 2026 CarRent
          <span>Admin dashboard · Connected to CarRent database</span>
        </footer>
      </main>

      {carModal && (
        <CarForm
          initial={carModal.mode === 'add' ? null : carModal}
          onSave={saveCar}
          onClose={() => setCarModal(null)}
        />
      )}
    </div>
  );
}

function Icon({ name }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true
  };

  const paths = {
    settings: (
  <>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.7 1.7-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.2h-2.4v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-1.7-1.7.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H6.7v-2.4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9L8 8.6l1.7-1.7.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5v-.2h2.4v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.7 1.7-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2V14h-.2a1.7 1.7 0 0 0-1.5 1z" />
  </>
),
fuel: (
  <>
    <path d="M4 21V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16" />
    <path d="M4 21h13M7 7h7v5H7zM17 10h2l2 2v6a2 2 0 0 1-4 0v-5" />
  </>
),
    car: (
      <>
        <path d="M5 11l1.4-4.2A2 2 0 0 1 8.3 5.5h7.4a2 2 0 0 1 1.9 1.3L19 11" />
        <path d="M3.5 11.5h17v6h-17z" />
        <path d="M5.5 17.5v1.5M18.5 17.5v1.5M3.5 14.5h2M18.5 14.5h2M7 11l1-3h8l1 3" />
      </>
    ),

    calendar: (
      <>
        <rect x="4" y="5.5" width="16" height="15" rx="2" />
        <path d="M8 3.5v4M16 3.5v4M4 9.5h16M8 13h2M14 13h2M8 16.5h2" />
      </>
    ),

    users: (
      <>
        <path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20" />
        <circle cx="10" cy="8" r="3.2" />
        <path d="M16 4.9a3.2 3.2 0 0 1 0 6.2M17 15h.5a3 3 0 0 1 3 3v2" />
      </>
    ),

    wallet: (
      <>
        <rect x="3.5" y="6" width="17" height="14" rx="2" />
        <path d="M3.5 9h17M15.5 14h5M6.5 6V4.5h12" />
      </>
    ),

    grid: (
      <>
        <rect x="4" y="4" width="7" height="7" rx="1" />
        <rect x="13" y="4" width="7" height="7" rx="1" />
        <rect x="4" y="13" width="7" height="7" rx="1" />
        <rect x="13" y="13" width="7" height="7" rx="1" />
      </>
    ),

    fleet: (
      <>
        <path d="M3 13.5l1.6-4.8A2.5 2.5 0 0 1 7 7h10a2.5 2.5 0 0 1 2.4 1.7l1.6 4.8" />
        <path d="M3 13.5h18v4H3z" />
        <path d="M6 17.5v2M18 17.5v2M6 13.5l1.5-3h9l1.5 3" />
        <circle cx="7" cy="15.5" r=".7" fill="currentColor" />
        <circle cx="17" cy="15.5" r=".7" fill="currentColor" />
      </>
    ),

    categories: (
      <>
        <rect x="4" y="4" width="7" height="7" rx="1.5" />
        <rect x="13" y="4" width="7" height="7" rx="1.5" />
        <rect x="4" y="13" width="7" height="7" rx="1.5" />
        <path d="M14 16.5h5M16.5 14v5" />
      </>
    )
  };

  return <svg {...common}>{paths[name] || paths.grid}</svg>;
}

function BrandMark() {
  return (
    <svg viewBox="0 0 48 48" role="img" aria-label="CarRent logo">
      <rect
        x="1"
        y="1"
        width="46"
        height="46"
        rx="14"
        fill="none"
        stroke="currentColor"
        strokeOpacity=".24"
      />

      <path
        d="M25.5 10.5a14 14 0 1 0 0 27"
        fill="none"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
      />

      <path
        d="M24 13h8.2a7 7 0 0 1 0 14H24V13Zm0 14 10 10"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M8 24h6M34 24h6"
        stroke="#DDE9DE"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Stat({ icon, label, value, note }) {
  return (
    <article className="stat-card">
      <div className="stat-icon">
        <Icon name={icon} />
      </div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </article>
  );
}