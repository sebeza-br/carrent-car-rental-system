
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCars } from '../api';
import '../App.css';

export default function CarsPage() {
  const [cars, setCars] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadCars() {
      try {
        setLoading(true);
        setError('');

        const data = await getCars();
        setCars(data);
      } catch (err) {
        setError(err.message || 'Unable to load vehicles.');
      } finally {
        setLoading(false);
      }
    }

    loadCars();
  }, []);

  const filteredCars = cars.filter((car) => {
    const matchesSearch = car.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === 'All' || car.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="app">
      <header className="navbar">
        <Link className="logo" to="/">
          CARRENT<span>.</span>
        </Link>

        <nav>
          <Link to="/">Home</Link>
          <Link to="/cars">Our Cars</Link>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>

        <Link className="login" to="/cars">
          Find a Car
        </Link>
      </header>

      <section className="hero" id="home">
        <div className="hero-content">
          <span className="eyebrow">YOUR JOURNEY STARTS HERE</span>
          <h1>Find the perfect car for your next journey.</h1>
          <p>
            Comfort, freedom, and reliability. Choose your car
            and let the road lead you somewhere great.
          </p>
          <a className="primary-button" href="#cars">
            Explore Our Cars ↗
          </a>
        </div>
      </section>

      <main>
        <section className="fleet" id="cars">
          <div className="section-heading">
            <div>
              <span className="eyebrow">OUR FLEET</span>
              <h2>Choose your ride</h2>
              <p>Find a car that fits your journey and budget.</p>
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
            >
              <option value="All">All</option>
              {[
                ...new Set(
                  cars.map((car) => car.category).filter(Boolean)
                ),
              ].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="car-grid">
            {loading && <p>Loading vehicles...</p>}

            {!loading && error && (
              <p role="alert">Could not load vehicles: {error}</p>
            )}

            {!loading && !error && filteredCars.map((car) => (
              <article className="car-card" key={car.id}>
                <img src={car.image} alt={car.name} />

                <div className="car-info">
                  <span className="category">{car.category}</span>
                  <h3>{car.name}</h3>

                  <div className="price">
                    RWF {car.price.toLocaleString()}
                    <small> / day</small>
                  </div>

                  <p>
                    {car.available ? 'Available' : 'Currently unavailable'}
                  </p>

                  {car.available && (
                    <Link
                      className="book-button"
                      to={`/booking?car=${encodeURIComponent(car.name)}&price=${car.price}`}
                    >
                      Book this car →
                    </Link>
                  )}
                </div>
              </article>
            ))}

            {!loading && !error && filteredCars.length === 0 && (
              <p>No cars match your search.</p>
            )}
          </div>
        </section>

        <section className="about" id="about">
          <span className="eyebrow">WHY CARRENT?</span>
          <h2>Your journey. Your freedom.</h2>
          <p>
            Discover convenient car rentals for business,
            family trips, and everyday travel.
          </p>
        </section>

        <section className="contact" id="contact">
          <h2>Ready to hit the road?</h2>
          <p>Contact our team to arrange your next rental.</p>
          <a
            className="primary-button"
            href="mailto:info@carrent.example"
          >
            Contact CarRent
          </a>
        </section>
      </main>

      <footer>© 2026 CarRent. Drive your journey.</footer>
    </div>
  );
}
