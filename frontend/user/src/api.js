
const API_BASE =
  import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const responseText =
    response.status === 204 ? '' : await response.text();

  if (!response.ok) {
    let message =
      responseText || `API request failed (${response.status})`;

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

function normalizeCar(car) {
  const brand = car.brand || '';
  const model = car.model || '';

  const vehicleName = `${brand} ${model}`.trim();
  const normalizedName = vehicleName.toLowerCase();

  let image = '/images/corolla.jpg';
  let category = 'Economy';

  if (normalizedName.includes('rav4')) {
    image = '/images/rav4.jpg';
    category = 'SUV';
  } else if (
    normalizedName.includes('tucson')
  ) {
    image = '/images/tucson.jpg';
    category = 'SUV';
  }

  return {
    ...car,
    name: vehicleName || `Car #${car.id}`,
    price: Number(car.dailyRate ?? 0),
    available:
      String(car.status || '').toUpperCase() === 'AVAILABLE',
    image,
    category,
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
    licensePlate: String(car.licensePlate || '')
      .trim()
      .toUpperCase(),
    dailyRate: Number(car.price),
    status: car.available === false
      ? 'MAINTENANCE'
      : 'AVAILABLE',
    branchId: 1,
    description: car.description || '',
  };
}

export async function getCars() {
  const cars = await request('/cars');

  if (!Array.isArray(cars)) {
    throw new Error('The cars API returned an unexpected response.');
  }

  return cars.map(normalizeCar);
}

export async function createCar(car) {
  return normalizeCar(
    await request('/cars', {
      method: 'POST',
      body: JSON.stringify(toCarPayload(car)),
    })
  );
}

export async function updateCar(id, car) {
  return normalizeCar(
    await request(`/cars/${id}`, {
      method: 'PUT',
      body: JSON.stringify(toCarPayload(car)),
    })
  );
}

export async function deleteCar(id) {
  return request(`/cars/${id}`, { method: 'DELETE' });
}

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
  return request(`/customers/${id}`, { method: 'DELETE' });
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
  return request(`/rentals/${id}`, { method: 'DELETE' });
}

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
  return request(`/payments/${id}`, { method: 'DELETE' });
}

export async function getUnavailableDates(carId, startDate, endDate) {
  const params = new URLSearchParams({
    carId: String(carId),
    startDate,
    endDate,
  });

  return request(`/rentals/availability?${params.toString()}`);
}
