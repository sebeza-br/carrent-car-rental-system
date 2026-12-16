
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const CAR_DETAILS_KEY = 'carRentCarDetails';

function getCarDetails() {
  try {
    return JSON.parse(localStorage.getItem(CAR_DETAILS_KEY)) || {};
  } catch {
    return {};
  }
}

function saveCarDetails(id, car) {
  const details = getCarDetails();

  details[id] = {
    image: car.image || '',
    category: car.category || 'Uncategorized',
    transmission: car.transmission || 'Automatic',
    seats: car.seats || '5 Seats',
    fuel: car.fuel || 'Petrol',
  };

  localStorage.setItem(CAR_DETAILS_KEY, JSON.stringify(details));
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const responseText = response.status === 204 ? '' : await response.text();

  if (!response.ok) {
    let message = responseText || `API request failed (${response.status})`;

    try {
      const parsed = JSON.parse(responseText);
      message = parsed.message || parsed.error || message;
    } catch {
      // Keep the server's plain-text error.
    }

    throw new Error(`${response.status}: ${message}`);
  }

  if (response.status === 204 || !responseText) return null;

  try {
    return JSON.parse(responseText);
  } catch {
    throw new Error('The server returned an invalid JSON response.');
  }
}

function defaultImage(car) {
  const name = `${car.brand || ''} ${car.model || ''}`.toLowerCase();

  if (name.includes('rav4')) return '/images/rav4.jpg';
  if (name.includes('corolla')) return '/images/corolla.jpg';
  if (name.includes('tucson')) return '/images/tucson.jpg';

  return '/images/car1.jpg';
}

function normalizeCar(car) {
  const saved = getCarDetails()[car.id] || {};

  return {
    ...car,
    name: `${car.brand || ''} ${car.model || ''}`.trim() || `Car #${car.id}`,
    price: Number(car.dailyRate ?? 0),
    available: String(car.status || '').toUpperCase() === 'AVAILABLE',

    image: saved.image || defaultImage(car),
    category: saved.category || 'Uncategorized',
    transmission: saved.transmission || 'Automatic',
    seats: saved.seats || '5 Seats',
    fuel: saved.fuel || 'Petrol',

    year: car.year,
    licensePlate: car.licensePlate,
    description: car.description || '',
  };
}

function toCarPayload(car) {
  const parts = String(car.name || '').trim().split(/\s+/);

  return {
    brand: parts.shift() || 'Unknown',
    model: parts.join(' ') || 'Vehicle',
    year: Number(car.year),
    licensePlate: String(car.licensePlate || '').trim().toUpperCase(),
    dailyRate: Number(car.price),
    status: car.available === false ? 'MAINTENANCE' : 'AVAILABLE',
    branchId: 1,
    description: car.description || '',
  };
}

// CARS
export async function getCars() {
  const cars = await request('/cars');

  if (!Array.isArray(cars)) {
    throw new Error('The cars API returned an unexpected response.');
  }

  return cars.map(normalizeCar);
}

export async function createCar(car) {
  const result = await request('/cars', {
    method: 'POST',
    body: JSON.stringify(toCarPayload(car)),
  });

  saveCarDetails(result.id, car);
  return normalizeCar(result);
}

export async function updateCar(id, car) {
  const result = await request(`/cars/${id}`, {
    method: 'PUT',
    body: JSON.stringify(toCarPayload(car)),
  });

  saveCarDetails(id, car);
  return normalizeCar(result);
}

export async function deleteCar(id) {
  const result = await request(`/cars/${id}`, {
    method: 'DELETE',
  });

  const details = getCarDetails();
  delete details[id];
  localStorage.setItem(CAR_DETAILS_KEY, JSON.stringify(details));

  return result;
}

// CUSTOMERS
export async function getCustomers() {
  return request('/customers');
}

export async function createCustomer(customer) {
  return request('/customers', {
    method: 'POST',
    body: JSON.stringify(customer),
  });
}

export async function updateCustomer(id, customer) {
  return request(`/customers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(customer),
  });
}

export async function deleteCustomer(id) {
  return request(`/customers/${id}`, {
    method: 'DELETE',
  });
}

export async function registerCustomer(customer) {
  return request('/customers/register', {
    method: 'POST',
    body: JSON.stringify(customer),
  });
}

export async function loginCustomer(credentials) {
  return request('/customers/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

// ADMIN LOGIN
export async function loginAdmin(credentials) {
  return request('/admin/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}
// BOOKINGS
export async function getBookings() {
  return request('/rentals');
}

export async function createBooking(booking) {
  return request('/rentals', {
    method: 'POST',
    body: JSON.stringify(booking),
  });
}

export async function updateBooking(id, booking) {
  return request(`/rentals/${id}`, {
    method: 'PUT',
    body: JSON.stringify(booking),
  });
}

export async function deleteBooking(id) {
  return request(`/rentals/${id}`, {
    method: 'DELETE',
  });
}

// PAYMENTS
export async function getPayments() {
  return request('/payments');
}

export async function getPayment(id) {
  return request(`/payments/${id}`);
}

export async function createPayment(payment) {
  return request('/payments', {
    method: 'POST',
    body: JSON.stringify(payment),
  });
}

export async function updatePayment(id, payment) {
  return request(`/payments/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payment),
  });
}

export async function deletePayment(id) {
  return request(`/payments/${id}`, {
    method: 'DELETE',
  });
}
