
import { useState, useEffect } from 'react';
import {
  getCars,
  getCustomers,
  createCustomer,
  createBooking,
  getBookings,
  getPayments,
  createPayment,
  registerCustomer,
  loginCustomer,
  getUnavailableDates,
} from './api';
import './App.css';
import AvailabilityCalendar from './AvailabilityCalendar';

const digitsOnlyPhone = (value) => value.replace(/\D/g, '').slice(0, 10);

export default function App() {
  const [cars, setCars] = useState([]);
  const [carsLoading, setCarsLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [customerBookings, setCustomerBookings] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedCar, setSelectedCar] = useState(null);

  const [booking, setBooking] = useState({
    name: '',
    email: '',
    phone: '',
    licenseNumber: '',
    pickupDate: '',
    returnDate: '',
    location: '',
  });

  const [confirmation, setConfirmation] = useState('');
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('MTN MoMo');
  const [paymentPhone, setPaymentPhone] = useState('');
  const [pendingReservation, setPendingReservation] = useState(null);
  const [page, setPage] = useState('home');

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('carRentCurrentUser') || 'null');
    } catch {
      return null;
    }
  });

  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
  });

  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    phone: '',
    licenseNumber: '',
    password: '',
    confirmPassword: '',
  });

  const [authMessage, setAuthMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  useEffect(() => {
    getCars()
      .then((data) => {
        setCars(data);
        setApiError('');
      })
      .catch((error) => {
        console.error('Could not load vehicles:', error);
        setApiError(
          'Could not load vehicles. Please check that the backend is running.'
        );
      })
      .finally(() => setCarsLoading(false));
  }, []);

  useEffect(() => {
    if (page !== 'history' || !currentUser?.email) return;

    let cancelled = false;

    async function loadCustomerBookings() {
      setHistoryLoading(true);

      try {
        const [customers, rentals, payments] = await Promise.all([
          getCustomers(),
          getBookings(),
          getPayments(),
        ]);

        const customer = customers.find(
          (item) =>
            String(item.email || '').toLowerCase() ===
            String(currentUser.email).toLowerCase()
        );

        const records = customer
          ? rentals
              .filter(
                (rental) =>
                  Number(rental.customerId) === Number(customer.id)
              )
              .map((rental) => ({
                ...rental,
                carName:
                  cars.find(
                    (car) => Number(car.id) === Number(rental.carId)
                  )?.name || `Car #${rental.carId}`,
                payment:
                  payments.find(
                    (payment) =>
                      Number(payment.rentalId) === Number(rental.id)
                  ) || null,
              }))
          : [];

        if (!cancelled) setCustomerBookings(records);
      } catch (error) {
        console.error('Could not load customer bookings:', error);
        if (!cancelled) setCustomerBookings([]);
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    }

    loadCustomerBookings();

    return () => {
      cancelled = true;
    };
  }, [page, currentUser, cars]);

  const isCustomer = Boolean(
    currentUser &&
      currentUser.role !== 'admin' &&
      !/administrator/i.test(currentUser.name || '')
  );

  const customerDisplayName = isCustomer
    ? (
        currentUser.name ||
        currentUser.email?.split('@')[0] ||
        'Customer'
      )
        .trim()
        .split(/\s+/)[0]
    : '';

  const filteredCars = cars.filter((car) => {
    const matchesSearch = car.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === 'All' || car.category === category;

    return matchesSearch && matchesCategory;
  });

  const rentalDays =
    booking.pickupDate && booking.returnDate
      ? Math.ceil(
          (new Date(`${booking.returnDate}T00:00:00`) -
            new Date(`${booking.pickupDate}T00:00:00`)) /
            (1000 * 60 * 60 * 24)
        )
      : 0;

  const totalPrice =
    selectedCar && rentalDays > 0
      ? selectedCar.price * rentalDays
      : 0;

  function openBooking(car) {
    if (!car.available) {
      setConfirmation(`${car.name} is currently unavailable for booking.`);
      setPage('fleet');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!currentUser) {
      setSelectedCar(car);
      setAuthMessage('Please log in before booking a car.');
      setPage('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSelectedCar(car);
    setConfirmation('');
    setPendingReservation(null);
    setPaymentPhone('');
    setPaymentMethod('MTN MoMo');
    setPage('booking');

    setBooking({
      name: currentUser.name || '',
      email: currentUser.email || '',
      phone: currentUser.phone || '',
      licenseNumber: currentUser.licenseNumber || '',
      pickupDate: '',
      returnDate: '',
      location: '',
    });

    setTimeout(() => {
      document.getElementById('booking')?.scrollIntoView({
        behavior: 'smooth',
      });
    }, 0);
  }

  async function handleLogin(event) {
    event.preventDefault();

    const email = loginForm.email.trim().toLowerCase();
    const password = loginForm.password;

    if (!email || !password) {
      setAuthMessage('Please enter your email and password.');
      return;
    }

    try {
      setAuthMessage('Signing in...');

      const user = await loginCustomer({ email, password });

      localStorage.setItem(
        'carRentCurrentUser',
        JSON.stringify(user)
      );

      setCurrentUser(user);
      setLoginForm({ email: '', password: '' });
      setAuthMessage('');
      setPage(selectedCar ? 'booking' : 'home');

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Login failed:', error);
      setAuthMessage(
        'Login failed. Please check your email and password.'
      );
    }
  }

  async function handleRegister(event) {
    event.preventDefault();

    const nameParts = registerForm.name.trim().split(/\s+/);
    const email = registerForm.email.trim().toLowerCase();
    const password = registerForm.password;

    if (
      !registerForm.name.trim() ||
      !email ||
      !registerForm.phone.trim() ||
      !registerForm.licenseNumber.trim() ||
      !password
    ) {
      setAuthMessage('Please complete all fields.');
      return;
    }

    if (password.length < 6) {
      setAuthMessage(
        'Password must contain at least 6 characters.'
      );
      return;
    }

    if (password !== registerForm.confirmPassword) {
      setAuthMessage('The passwords do not match.');
      return;
    }

    try {
      setAuthMessage('Creating your account...');

      const user = await registerCustomer({
        firstName: nameParts[0],
        lastName: nameParts.slice(1).join(' ') || nameParts[0],
        email,
        phone: registerForm.phone.trim(),
        licenseNumber: registerForm.licenseNumber.trim(),
        password,
      });

      localStorage.setItem(
        'carRentCurrentUser',
        JSON.stringify(user)
      );

      setCurrentUser(user);

      setRegisterForm({
        name: '',
        email: '',
        phone: '',
        licenseNumber: '',
        password: '',
        confirmPassword: '',
      });

      setAuthMessage('');
      setPage(selectedCar ? 'booking' : 'home');

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Registration failed:', error);

      setAuthMessage(
        error.message.includes('409')
          ? 'This email or driving licence is already registered.'
          : 'Registration failed. Please check your details and try again.'
      );
    }
  }

  function handleLogout() {
    localStorage.removeItem('carRentCurrentUser');
    setCurrentUser(null);
    setPage('home');
    setSelectedCar(null);
    setPendingReservation(null);
    setConfirmation('');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleBookingSubmit(event) {
    event.preventDefault();

    if (!selectedCar) return;

    if (!/^\d{10}$/.test(booking.phone)) {
      setConfirmation('Phone number must contain exactly 10 digits.');
      return;
    }

    if (!booking.pickupDate || !booking.returnDate) {
      setConfirmation('Please select both pickup and return dates.');
      return;
    }

    if (rentalDays < 1) {
      setConfirmation('Please choose a return date after your pickup date.');
      return;
    }

    try {
      setCheckingAvailability(true);
      setConfirmation('Checking vehicle availability...');

      const unavailableDates = await getUnavailableDates(
        selectedCar.id,
        booking.pickupDate,
        booking.returnDate
      );

      if (!Array.isArray(unavailableDates)) {
        throw new Error('The availability service returned an unexpected response.');
      }

      // Rental dates include pickup day but exclude the return day.
      const bookedDate = unavailableDates.find(
        (date) => date >= booking.pickupDate && date < booking.returnDate
      );

      if (bookedDate) {
        setConfirmation(
          `Sorry, this vehicle is already booked on ${bookedDate}. Please select different dates.`
        );
        return;
      }

      const reservation = {
        reference: `CR-${Date.now().toString().slice(-8)}`,
        car: selectedCar.name,
        dailyRate: selectedCar.price,
        rentalDays,
        totalPrice,
        ...booking,
        status: 'Pending',
        paymentStatus: 'Not paid',
        paymentMethod,
        createdAt: new Date().toISOString(),
      };

      setPendingReservation(reservation);
      setConfirmation('');
      setPage('payment');

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Availability check failed:', error);
      setConfirmation(
        `We could not verify availability. Please try again. ${error.message}`
      );
    } finally {
      setCheckingAvailability(false);
    }
  }

  async function handleDemoPayment(event) {
    event.preventDefault();

    if (!pendingReservation || !selectedCar) return;

    if (!/^\d{10}$/.test(paymentPhone)) {
      setConfirmation('Mobile Money number must contain exactly 10 digits.');
      return;
    }

    if (paymentMethod === 'Airtel Money' && !/^07[23]\d{7}$/.test(paymentPhone)) {
      setConfirmation('Airtel Money numbers must start with 072 or 073 and contain exactly 10 digits.');
      return;
    }

    if (paymentMethod === 'MTN MoMo' && !/^078\d{7}$/.test(paymentPhone)) {
      setConfirmation('MTN MoMo numbers must start with 078 and contain exactly 10 digits.');
      return;
    }

    try {
      setConfirmation('Saving your booking and payment...');

      const customers = await getCustomers();
      const email = booking.email.trim().toLowerCase();

      let customer = customers.find(
        (item) =>
          String(item.email || '').toLowerCase() === email
      );

      if (!customer) {
        const nameParts = booking.name.trim().split(/\s+/);

        customer = await createCustomer({
          firstName: nameParts[0] || '',
          lastName: nameParts.slice(1).join(' ') || '',
          email,
          phone: booking.phone.trim(),
          licenseNumber: booking.licenseNumber.trim(),
          addressId: null,
        });
      }

      const rental = await createBooking({
        customerId: customer.id,
        carId: selectedCar.id,
        branchId: selectedCar.branchId || 1,
        startDate: booking.pickupDate,
        endDate: booking.returnDate,
        rentalDate: new Date().toISOString().slice(0, 19),
        actualReturnDate: null,
        status: 'CONFIRMED',
        totalCost: Number(pendingReservation.totalPrice),
      });

      // Demo payment only. No real MTN or Airtel transaction is made.
      const payment = await createPayment({
        amount: Number(pendingReservation.totalPrice),
        method: 'BANK_TRANSFER',
        paymentDate: new Date().toISOString().slice(0, 19),
        status: 'COMPLETED',
        transactionId: `CR-${rental.id}-${Date.now()}`,
        rentalId: rental.id,
      });

      const completedReservation = {
        ...pendingReservation,
        reference: `CR-${rental.id}`,
        rentalId: rental.id,
        paymentId: payment.id,
        paymentMethod,
        paymentPhone,
        status: 'CONFIRMED',
        paymentStatus: 'COMPLETED (DEMO)',
        paidAt: new Date().toISOString(),
      };

      setPendingReservation(completedReservation);
      setConfirmation('');
      setPage('success');

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Booking/payment error:', error);
      setConfirmation(
        `Could not save booking: ${error.message}`
      );
    }
  }

  function closeBooking() {
    setSelectedCar(null);
    setConfirmation('');
    setPendingReservation(null);
    setPaymentPhone('');
    setPage('fleet');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="app">
      <header className="navbar">
        <a
          className="logo"
          href="#home"
          onClick={(event) => {
            event.preventDefault();
            setPage('home');
          }}
        >
          <span className="logo-mark" aria-hidden="true">
            <svg viewBox="0 0 48 48" role="img" aria-hidden="true">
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
          </span>

          <span className="logo-word">
            CarRent
            <small>DRIVE WITH CONFIDENCE</small>
          </span>
        </a>

        <nav>
          <a
            href="#home"
            onClick={(event) => {
              event.preventDefault();
              setPage('home');
            }}
          >
            Home
          </a>

          <a
            href="#fleet"
            onClick={(event) => {
              event.preventDefault();
              setPage('fleet');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            Fleet
          </a>

          <button
            type="button"
            className="nav-page-link"
            onClick={() => {
              setPage('about');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            About
          </button>

          <button
            type="button"
            className="nav-page-link"
            onClick={() => {
              setPage('contact');
              setContactSubmitted(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            Contact
          </button>

          {isCustomer && (
            <>
              <button
                type="button"
                className="nav-page-link"
                onClick={() => setPage('history')}
              >
                My Account
              </button>

              <span className="customer-greeting">
                Hi, {customerDisplayName}
              </span>
            </>
          )}
        </nav>

        {isCustomer ? (
          <button
            type="button"
            className="login"
            onClick={handleLogout}
          >
            Log out
          </button>
        ) : (
          <button
            type="button"
            className="login"
            onClick={() => {
              setAuthMessage('');
              setPage('login');
            }}
          >
            Login
          </button>
        )}
      </header>

      {page === 'history' && isCustomer && (
        <section className="account-page">
          <div className="account-heading">
            <span className="eyebrow">YOUR ACCOUNT</span>
            <h1>My Account</h1>
            <p>
              Review your reservations and their associated payment records.
            </p>
          </div>

          {historyLoading ? (
            <p>Loading your bookings...</p>
          ) : customerBookings.length ? (
            <div className="account-table-wrap">
              <table className="account-table">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Vehicle</th>
                    <th>Rental dates</th>
                    <th>Total</th>
                    <th>Booking status</th>
                    <th>Payment method</th>
                    <th>Payment status</th>
                  </tr>
                </thead>

                <tbody>
                  {customerBookings.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>CR-{item.id}</strong>
                      </td>
                      <td>{item.carName}</td>
                      <td>
                        {item.startDate} – {item.endDate}
                      </td>
                      <td>
                        RWF{' '}
                        {Number(item.totalCost || 0).toLocaleString('en-US')}
                      </td>
                      <td>
                        <span className="account-status">
                          {item.status || 'Pending'}
                        </span>
                      </td>
                      <td>{item.payment?.method || '—'}</td>
                      <td>
                        <span className="account-status">
                          {item.payment?.status || 'Not paid'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="account-empty">
              <span>▤</span>
              <h2>No bookings yet</h2>
              <p>
                Your reservations will appear here after you book a vehicle.
              </p>
              <button
                className="primary-button"
                onClick={() => setPage('fleet')}
              >
                Explore the fleet
              </button>
            </div>
          )}
        </section>
      )}

      {(page === 'login' || page === 'register') && (
        <>
          <section className="hero" style={{ minHeight: 230 }}>
            <div className="hero-content">
              <span className="eyebrow">CARRENT ACCOUNT</span>
              <h1 style={{ fontSize: 42 }}>
                {page === 'login' ? 'Welcome Back' : 'Create Account'}
              </h1>
              <p>
                {page === 'login'
                  ? 'Log in to continue with your CarRent booking.'
                  : 'Register to book cars and manage your reservations.'}
              </p>
            </div>
          </section>

          <section className="fleet">
            <form
              className="booking-form"
              onSubmit={
                page === 'login' ? handleLogin : handleRegister
              }
            >
              <h2 style={{ gridColumn: '1 / -1', marginTop: 0 }}>
                {page === 'login' ? 'Login' : 'Register'}
              </h2>

              {page === 'register' && (
                <>
                  <label>
                    Full name
                    <input
                      required
                      autoComplete="name"
                      value={registerForm.name}
                      onChange={(e) =>
                        setRegisterForm({
                          ...registerForm,
                          name: e.target.value,
                        })
                      }
                      placeholder="Enter your full name"
                    />
                  </label>

                  <label>
                    Phone number
                    <input
                      required
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{10}"
                      minLength={10}
                      maxLength={10}
                      autoComplete="tel"
                      value={registerForm.phone}
                      onChange={(e) =>
                        setRegisterForm({
                          ...registerForm,
                          phone: digitsOnlyPhone(e.target.value),
                        })
                      }
                      title="Enter exactly 10 digits"
                      placeholder="e.g. 0780000000"
                    />
                  </label>

                  <label>
                    Driving licence number
                    <input
                      required
                      value={registerForm.licenseNumber}
                      onChange={(e) =>
                        setRegisterForm({
                          ...registerForm,
                          licenseNumber: e.target.value,
                        })
                      }
                      placeholder="Enter your driving licence number"
                    />
                  </label>
                </>
              )}

              <label>
                Email address
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={
                    page === 'login'
                      ? loginForm.email
                      : registerForm.email
                  }
                  onChange={(e) =>
                    page === 'login'
                      ? setLoginForm({
                          ...loginForm,
                          email: e.target.value,
                        })
                      : setRegisterForm({
                          ...registerForm,
                          email: e.target.value,
                        })
                  }
                  placeholder="you@example.com"
                />
              </label>

              <label>
                Password
                <input
                  required
                  type="password"
                  autoComplete={
                    page === 'login'
                      ? 'current-password'
                      : 'new-password'
                  }
                  value={
                    page === 'login'
                      ? loginForm.password
                      : registerForm.password
                  }
                  onChange={(e) =>
                    page === 'login'
                      ? setLoginForm({
                          ...loginForm,
                          password: e.target.value,
                        })
                      : setRegisterForm({
                          ...registerForm,
                          password: e.target.value,
                        })
                  }
                  placeholder={
                    page === 'login'
                      ? 'Enter your password'
                      : 'Create a password (6+ characters)'
                  }
                />
              </label>

              {page === 'register' && (
                <label>
                  Confirm password
                  <input
                    required
                    type="password"
                    autoComplete="new-password"
                    value={registerForm.confirmPassword}
                    onChange={(e) =>
                      setRegisterForm({
                        ...registerForm,
                        confirmPassword: e.target.value,
                      })
                    }
                    placeholder="Confirm your password"
                  />
                </label>
              )}

              {authMessage && (
                <p
                  className="demo-notice"
                  role="alert"
                  style={{ gridColumn: '1 / -1' }}
                >
                  {authMessage}
                </p>
              )}

              {page === 'login' && (
                <div
                  style={{
                    gridColumn: '1 / -1',
                    marginTop: 8,
                    padding: '14px 16px',
                    border: '1px solid #dce6dd',
                    borderRadius: 12,
                    background: '#f5f8f4',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <strong
                      style={{
                        display: 'block',
                        color: '#263b31',
                        fontSize: 13,
                      }}
                    >
                      Staff access
                    </strong>
                    <span style={{ color: '#68776e', fontSize: 12 }}>
                      Are you a CarRent administrator?
                    </span>
                  </div>

                  <a
                    href="http://localhost:5174/admin-login.html"
                    style={{
                      color: '#365d48',
                      fontWeight: 700,
                      fontSize: 13,
                      textDecoration: 'none',
                      padding: '9px 12px',
                      border: '1px solid #dce6dd',
                      borderRadius: 8,
                    }}
                  >
                    Admin portal →
                  </a>
                </div>
              )}

              <button
                type="submit"
                className="primary-button"
                style={{ gridColumn: '1 / -1' }}
              >
                {page === 'login' ? 'Login' : 'Create account'}
              </button>

              <p style={{ gridColumn: '1 / -1', textAlign: 'center' }}>
                {page === 'login'
                  ? "Don't have an account? "
                  : 'Already have an account? '}

                <button
                  type="button"
                  className="text-link"
                  onClick={() => {
                    setAuthMessage('');
                    setPage(
                      page === 'login' ? 'register' : 'login'
                    );
                  }}
                >
                  {page === 'login' ? 'Register' : 'Login'}
                </button>
              </p>
            </form>
          </section>
        </>
      )}

      <main>
        {page === 'home' && (
          <>
            <section className="hero">
              <div className="hero-content">
                <span className="eyebrow">WELCOME TO CARRENT</span>
                <h1>
                  Your journey.
                  <br />
                  <em>Your way.</em>
                </h1>
                <p>
                  Discover a vehicle that fits your plans. Browse our fleet,
                  compare daily rates and reserve your next ride.
                </p>
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => {
                    setPage('fleet');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Explore the fleet ↗
                </button>
              </div>
            </section>

            <section className="home-featured">
              <div className="home-section-heading">
                <div>
                  <span className="eyebrow">
                    A FEW CUSTOMER FAVOURITES
                  </span>
                  <h2>Find a car that fits your plans.</h2>
                  <p>
                    Explore a selection from the CarRent fleet, with
                    straightforward daily rates.
                  </p>
                </div>

                <button
                  type="button"
                  className="text-link"
                  onClick={() => {
                    setPage('fleet');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  View the full fleet ↗
                </button>
              </div>

              <div className="home-featured-grid">
                {cars.filter((car) => car.available).map((car) => (
                  <article
                    className="home-car-card"
                    key={car.id ?? car.name}
                  >
                    <img src={car.image} alt={car.name} />

                    <div className="home-car-copy">
                      <span className="category">{car.category}</span>
                      <h3>{car.name}</h3>
                      <span className={car.available ? 'account-status' : 'account-status unavailable'}>
                        {car.available ? 'Available' : 'Under maintenance'}
                      </span>

                      <div className="price">
                        RWF{' '}
                        {Number(car.price).toLocaleString('en-US')}
                        <small> / day</small>
                      </div>

                      <button
                        type="button"
                        className="text-link"
                        onClick={() => {
                          setPage('fleet');
                          window.scrollTo({
                            top: 0,
                            behavior: 'smooth',
                          });
                        }}
                      >
                        View vehicle →
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="home-how" id="why-carrent">
              <div className="home-how-copy">
                <span className="eyebrow">
                  A SIMPLE WAY TO GET MOVING
                </span>
                <h2>
                  From choosing a car to getting on the road.
                </h2>
                <p>
                  We keep the rental journey clear, so you can focus on
                  where you are going.
                </p>

                <button
                  type="button"
                  className="primary-button"
                  onClick={() => {
                    setPage('fleet');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Start exploring ↗
                </button>
              </div>

              <div className="home-steps">
                <article>
                  <strong>01</strong>
                  <div>
                    <h3>Choose your vehicle</h3>
                    <p>
                      Compare available cars, categories and daily rates.
                    </p>
                  </div>
                </article>

                <article>
                  <strong>02</strong>
                  <div>
                    <h3>Share your trip details</h3>
                    <p>
                      Select rental dates and provide your pickup information.
                    </p>
                  </div>
                </article>

                <article>
                  <strong>03</strong>
                  <div>
                    <h3>Confirm your reservation</h3>
                    <p>
                      Review your booking and follow the payment step.
                    </p>
                  </div>
                </article>
              </div>
            </section>

            <section className="home-final-cta">
              <span className="eyebrow">
                YOUR NEXT JOURNEY STARTS HERE
              </span>
              <h2>Ready to find your ride?</h2>
              <p>
                Explore the fleet and choose the vehicle that works for you.
              </p>
              <button
                type="button"
                className="primary-button"
                onClick={() => {
                  setPage('fleet');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Explore the fleet ↗
              </button>
            </section>
          </>
        )}

        {page === 'fleet' && (
          <>
            <section className="fleet-intro">
              <div className="fleet-intro-inner">
                <span className="eyebrow">THE CARRENT FLEET</span>
                <h1>
                  Find the right car
                  <br />
                  <em>for every road ahead.</em>
                </h1>
                <p>
                  Compare our available vehicles, explore categories and
                  choose the one that fits your plans.
                </p>

                <div className="fleet-intro-meta">
                  <span>Browse by vehicle type</span>
                  <span>Clear daily rates</span>
                  <span>Simple booking process</span>
                </div>
              </div>
            </section>

            <section className="fleet" id="fleet">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">OUR FLEET</span>
                  <h2>Choose your ride</h2>
                  <p>
                    Find a car that fits your journey and budget.
                  </p>
                </div>
              </div>

              <div className="filters">
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search cars..."
                  aria-label="Search cars"
                />

                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  aria-label="Filter by category"
                >
                  <option value="All">All Categories</option>
                  <option value="Economy">Economy</option>
                  <option value="Luxury">Luxury</option>
                  <option value="SUV">SUV</option>
                </select>

                <button
                  type="button"
                  className="primary-button"
                  onClick={() => {
                    setSearch('');
                    setCategory('All');
                  }}
                >
                  Clear filters
                </button>
              </div>

              {apiError && (
                <p className="demo-notice" role="alert">
                  {apiError}
                </p>
              )}

              {carsLoading && (
                <p>Loading vehicles from CarRent database...</p>
              )}

              <div className="car-grid">
                {filteredCars.map((car) => (
                  <article
                    className="car-card"
                    key={car.id ?? car.name}
                  >
                    <img src={car.image} alt={car.name} />

                    <div className="car-info">
                      <span className="category">{car.category}</span>
                      <h3>{car.name}</h3>

                      <div className="price">
                        RWF{' '}
                        {Number(car.price).toLocaleString('en-US')}
                        <small> / day</small>
                      </div>

                      {car.available ? (
                        <button
                          type="button"
                          className="book-button"
                          onClick={() => openBooking(car)}
                        >
                          Book this car →
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="book-button"
                          disabled
                          aria-disabled="true"
                          title="This vehicle cannot be booked right now"
                        >
                          {String(car.status || '').toUpperCase() === 'MAINTENANCE'
                            ? 'Under Maintenance'
                            : 'Currently Unavailable'}
                        </button>
                      )}
                    </div>
                  </article>
                ))}

                {!carsLoading && filteredCars.length === 0 && (
                  <p>
                    No cars match your search. Try another name or category.
                  </p>
                )}
              </div>
            </section>
          </>
        )}

        {page === 'booking' && selectedCar && (
          <section className="fleet" id="booking">
            <div className="section-heading">
              <div>
                <span className="eyebrow">RESERVATION</span>
                <h2>Book your {selectedCar.name}</h2>
                <p>
                  Daily rate: RWF{' '}
                  {Number(selectedCar.price).toLocaleString('en-US')}.
                  Complete the form to save your booking request.
                </p>
              </div>
            </div>

            {confirmation && (
              <p className="demo-notice" role="alert">
                {confirmation}
              </p>
            )}

            <form
              className="booking-form"
              onSubmit={handleBookingSubmit}
            >
              <label>
                Full name
                <input
                  required
                  value={booking.name}
                  onChange={(event) =>
                    setBooking({
                      ...booking,
                      name: event.target.value,
                    })
                  }
                  placeholder="Enter your full name"
                />
              </label>

              <label>
                Email address
                <input
                  required
                  type="email"
                  value={booking.email}
                  onChange={(event) =>
                    setBooking({
                      ...booking,
                      email: event.target.value,
                    })
                  }
                  placeholder="you@example.com"
                />
              </label>

              <label>
                Phone number
                <input
                  required
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{10}"
                  minLength={10}
                  maxLength={10}
                  value={booking.phone}
                  onChange={(event) =>
                    setBooking({
                      ...booking,
                      phone: digitsOnlyPhone(event.target.value),
                    })
                  }
                  title="Enter exactly 10 digits"
                  placeholder="e.g. 0780000000"
                />
              </label>

              <label>
                Driver's licence number
                <input
                  required
                  value={booking.licenseNumber}
                  onChange={(event) =>
                    setBooking({
                      ...booking,
                      licenseNumber: event.target.value,
                    })
                  }
                  placeholder="Enter your driver's licence number"
                />
              </label>

              <label>
                Pickup location
                <input
                  required
                  value={booking.location}
                  onChange={(event) =>
                    setBooking({
                      ...booking,
                      location: event.target.value,
                    })
                  }
                  placeholder="Where will you pick up the car?"
                />
              </label>

              <div style={{ gridColumn: '1 / -1' }}>
                <AvailabilityCalendar
                  carId={selectedCar.id}
                  pickupDate={booking.pickupDate}
                  returnDate={booking.returnDate}
                  onChange={({ pickupDate, returnDate }) =>
                    setBooking((previous) => ({
                      ...previous,
                      pickupDate,
                      returnDate,
                    }))
                  }
                />
              </div>

              <div className="booking-total">
                <span>Estimated total</span>
                <strong>
                  RWF {totalPrice.toLocaleString('en-US')}
                </strong>
                <small>
                  {rentalDays > 0
                    ? `${rentalDays} rental day(s)`
                    : 'Select valid pickup and return dates'}
                </small>
              </div>

              <div className="booking-actions">
                <button
                  type="submit"
                  className="primary-button"
                  disabled={checkingAvailability}
                >
                  {checkingAvailability
                    ? 'Checking availability...'
                    : 'Continue to payment'}
                </button>

                <button
                  type="button"
                  className="cancel-button"
                  onClick={closeBooking}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {page === 'payment' && pendingReservation && (
          <section className="fleet" id="payment">
            <div className="section-heading">
              <span className="eyebrow">DEMO CHECKOUT</span>
              <h2>Mobile Money payment</h2>
              <p>
                Choose MTN MoMo or Airtel Money to simulate payment
                for your booking.
              </p>
            </div>

            <form
              className="payment-page"
              onSubmit={handleDemoPayment}
            >
              <h2>Booking summary</h2>

              <div className="success-details">
                <div>
                  <strong>Car:</strong> {pendingReservation.car}
                </div>
                <div>
                  <strong>Reference:</strong>{' '}
                  {pendingReservation.reference}
                </div>
                <div>
                  <strong>Rental period:</strong>{' '}
                  {pendingReservation.rentalDays} day(s)
                </div>
                <div>
                  <strong>Total:</strong> RWF{' '}
                  {Number(
                    pendingReservation.totalPrice
                  ).toLocaleString('en-US')}
                </div>
              </div>

              <p>
                <strong>Select payment method</strong>
              </p>

              <div className="payment-methods">
                <button
                  type="button"
                  className={`payment-method ${
                    paymentMethod === 'MTN MoMo' ? 'selected' : ''
                  }`}
                  aria-pressed={paymentMethod === 'MTN MoMo'}
                  onClick={() => setPaymentMethod('MTN MoMo')}
                >
                  <strong>MTN MoMo</strong>
                  <br />
                  <span>MTN Mobile Money</span>
                </button>

                <button
                  type="button"
                  className={`payment-method ${
                    paymentMethod === 'Airtel Money' ? 'selected' : ''
                  }`}
                  aria-pressed={paymentMethod === 'Airtel Money'}
                  onClick={() => setPaymentMethod('Airtel Money')}
                >
                  <strong>Airtel Money</strong>
                  <br />
                  <span>Airtel mobile wallet</span>
                </button>
              </div>

              <label>
                Mobile Money phone number
                <input
                  type="text"
                  inputMode="numeric"
                  pattern={paymentMethod === 'Airtel Money' ? '07[23][0-9]{7}' : '078[0-9]{7}'}
                  minLength={10}
                  maxLength={10}
                  required
                  value={paymentPhone}
                  onChange={(event) =>
                    setPaymentPhone(digitsOnlyPhone(event.target.value))
                  }
                  title={paymentMethod === 'Airtel Money' ? 'Airtel numbers must start with 072 or 073 and contain 10 digits' : 'MTN MoMo numbers must start with 078 and contain 10 digits'}
                  placeholder={paymentMethod === 'Airtel Money' ? '072xxxxxxx or 073xxxxxxx' : '078xxxxxxx'}
                />
              </label>

              <div className="demo-notice">
                <strong>Demo only:</strong> this simulates a successful
                payment in your browser. It does not contact MTN or
                Airtel and does not charge real money.
              </div>

              {confirmation && (
                <p role="alert">{confirmation}</p>
              )}

              <div className="booking-actions">
                <button type="submit" className="primary-button">
                  Confirm demo payment
                </button>

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => {
                    setConfirmation('');
                    setPage('booking');
                  }}
                >
                  Back to booking
                </button>
              </div>
            </form>
          </section>
        )}

        {page === 'success' && pendingReservation && (
          <section className="success-page" role="status">
            <div className="success-icon">✓</div>
            <span className="eyebrow">BOOKING COMPLETE</span>
            <h2>Booking successful!</h2>
            <p>
              Your booking has been saved and the demo payment was
              marked successful.
            </p>

            <div className="success-details">
              <div>
                <strong>Booking reference:</strong>{' '}
                {pendingReservation.reference}
              </div>
              <div>
                <strong>Car:</strong> {pendingReservation.car}
              </div>
              <div>
                <strong>Customer:</strong> {pendingReservation.name}
              </div>
              <div>
                <strong>Rental dates:</strong>{' '}
                {pendingReservation.pickupDate} to{' '}
                {pendingReservation.returnDate}
              </div>
              <div>
                <strong>Payment method:</strong>{' '}
                {pendingReservation.paymentMethod}
              </div>
              <div>
                <strong>Payment phone:</strong>{' '}
                {pendingReservation.paymentPhone}
              </div>
              <div>
                <strong>Total:</strong> RWF{' '}
                {Number(
                  pendingReservation.totalPrice
                ).toLocaleString('en-US')}
              </div>
              <div>
                <strong>Payment status:</strong> Demo successful —
                no real money charged
              </div>
            </div>

            <div
              className="booking-actions"
              style={{ justifyContent: 'center' }}
            >
              <button
                type="button"
                className="primary-button"
                onClick={closeBooking}
              >
                Back to fleet
              </button>
            </div>
          </section>
        )}

        {page === 'about' && (
          <section className="info-page about-info-page">
            <div className="info-hero about-hero">
              <span className="eyebrow">ABOUT CARRENT</span>
              <h1>
                Making every journey
                <br />
                <em>feel more straightforward.</em>
              </h1>
              <p>
                CarRent helps customers find a vehicle that fits their
                plans, understand the daily rate and make a reservation
                through a simple process.
              </p>

              <button
                type="button"
                className="primary-button about-hero-button"
                onClick={() => {
                  setPage('fleet');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Explore our fleet ↗
              </button>
            </div>

            <div className="info-split">
              <div>
                <span className="eyebrow">OUR APPROACH</span>
                <h2>Clear choices. Confident journeys.</h2>
              </div>

              <p>
                We bring vehicle options, rental information and booking
                steps together in one place. Whether you need a practical
                everyday car or a spacious vehicle for a longer trip,
                our goal is to make choosing and requesting a rental easier.
              </p>
            </div>

            <div className="info-values">
              <article>
                <strong>01</strong>
                <h3>Clarity</h3>
                <p>
                  Vehicle categories and daily rates are presented clearly.
                </p>
              </article>

              <article>
                <strong>02</strong>
                <h3>Convenience</h3>
                <p>
                  Browse the fleet and send a booking request in a few steps.
                </p>
              </article>

              <article>
                <strong>03</strong>
                <h3>Care</h3>
                <p>
                  We aim to make the rental experience welcoming and
                  straightforward.
                </p>
              </article>
            </div>

            <div className="about-services">
              <div>
                <span className="eyebrow">WHAT WE OFFER</span>
                <h2>Everything you need to plan the drive.</h2>
                <p>
                  CarRent brings vehicle selection, reservation details
                  and pickup preferences together in one simple rental
                  experience.
                </p>
              </div>

              <div className="about-service-list">
                <article>
                  <span>01</span>
                  <div>
                    <h3>Vehicle rentals</h3>
                    <p>
                      Explore economy, SUV and luxury options with clear
                      daily rates.
                    </p>
                  </div>
                </article>

                <article>
                  <span>02</span>
                  <div>
                    <h3>Flexible reservations</h3>
                    <p>
                      Choose pickup and return dates that match your
                      travel plans.
                    </p>
                  </div>
                </article>

                <article>
                  <span>03</span>
                  <div>
                    <h3>Pickup arrangements</h3>
                    <p>
                      Share your preferred pickup location when submitting
                      a booking request.
                    </p>
                  </div>
                </article>
              </div>
            </div>

            <button
              type="button"
              className="primary-button"
              onClick={() => {
                setPage('fleet');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              Explore our fleet ↗
            </button>
          </section>
        )}

        {page === 'contact' && (
          <section className="info-page contact-page">
            <div className="info-hero">
              <span className="eyebrow">GET IN TOUCH</span>
              <h1>
                Let's plan your
                <br />
                <em>next journey.</em>
              </h1>
              <p>
                Have a question about a vehicle or a reservation?
                Send us a message and our team can follow up.
              </p>
            </div>

            <div className="contact-layout">
              <div className="contact-details">
                <h2>Contact CarRent</h2>
                <p>
                  Use the form to ask about vehicle options, booking
                  details or general enquiries.
                </p>

                <div className="contact-detail">
                  <strong>Email</strong>
                  <span>
                    Use the contact form to send your enquiry.
                  </span>
                </div>

                <div className="contact-detail">
                  <strong>Reservations</strong>
                  <span>
                    Browse the Fleet page to select a vehicle and submit
                    a booking request.
                  </span>
                </div>
              </div>

              <form
                className="contact-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  setContactSubmitted(true);
                }}
              >
                <label>
                  Your name
                  <input
                    required
                    name="contactName"
                    placeholder="Enter your name"
                  />
                </label>

                <label>
                  Email address
                  <input
                    required
                    type="email"
                    name="contactEmail"
                    placeholder="you@example.com"
                  />
                </label>

                <label>
                  What can we help with?
                  <select
                    name="contactTopic"
                    defaultValue="General enquiry"
                  >
                    <option>General enquiry</option>
                    <option>Vehicle availability</option>
                    <option>Existing reservation</option>
                    <option>Payment question</option>
                  </select>
                </label>

                <label>
                  Message
                  <textarea
                    required
                    name="contactMessage"
                    rows="5"
                    placeholder="Write your message..."
                  />
                </label>

                {contactSubmitted && (
                  <p className="contact-success" role="status">
                    Thank you. Your message has been prepared in this
                    demo. It has not been sent to a server yet.
                  </p>
                )}

                <button type="submit" className="primary-button">
                  Submit enquiry
                </button>

                <small className="form-note">
                  Demo form: messages are not sent or stored until
                  the backend contact service is connected.
                </small>
              </form>
            </div>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <span>© 2026 CarRent. Drive your journey.</span>

        <nav aria-label="Footer navigation">
          <button
            type="button"
            onClick={() => {
              setPage('about');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            About
          </button>

          <button
            type="button"
            onClick={() => {
              setPage('contact');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            Contact
          </button>
        </nav>
      </footer>
    </div>
  );
}
