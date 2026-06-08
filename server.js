const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const path = require('path');
const dbService = require('./dbService');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: 'smart-bus-secret-key-129837192',
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Helper middleware: Auth check
function checkAuth(role) {
  return (req, res, next) => {
    if (!req.session.role) {
      return res.status(401).json({ error: 'Unauthorized. Please login.' });
    }
    if (role && req.session.role !== role) {
      return res.status(403).json({ error: 'Forbidden. Insufficient permissions.' });
    }
    next();
  };
}

// ==========================================
// AUTHENTICATION APIs
// ==========================================

// Login API
app.post('/api/login', async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password || !role) {
    return res.status(400).json({ error: 'Please provide username/phone, password and role.' });
  }

  try {
    if (role === 'admin') {
      const admin = await dbService.getAdmin(username);
      if (!admin) return res.status(401).json({ error: 'Admin username not found.' });

      const match = bcrypt.compareSync(password, admin.password);
      if (!match) return res.status(401).json({ error: 'Invalid password.' });

      req.session.role = 'admin';
      req.session.user = { id: 0, username: admin.username };
      return res.json({ success: true, role: 'admin', user: req.session.user });
    } else if (role === 'driver') {
      const driver = await dbService.getDriverByPhone(username);
      if (!driver) return res.status(401).json({ error: 'Driver phone number not found.' });

      const match = bcrypt.compareSync(password, driver.password);
      if (!match) return res.status(401).json({ error: 'Invalid password.' });

      req.session.role = 'driver';
      req.session.user = {
        id: driver.id,
        name: driver.name,
        phone: driver.phone,
        route_id: driver.route_id,
        credits: driver.credits
      };
      return res.json({ success: true, role: 'driver', user: req.session.user });
    } else {
      return res.status(400).json({ error: 'Invalid role.' });
    }
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Logout API
app.post('/api/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ error: 'Could not log out.' });
    return res.json({ success: true });
  });
});

// Check Session API
app.get('/api/session', async (req, res) => {
  if (req.session.role) {
    if (req.session.role === 'driver') {
      try {
        // Fetch fresh credit balance
        const driver = await dbService.getDriverById(req.session.user.id);
        if (driver) {
          req.session.user.credits = driver.credits;
          req.session.user.route_id = driver.route_id;
        }
        res.json({ loggedIn: true, role: req.session.role, user: req.session.user });
      } catch (err) {
        res.json({ loggedIn: true, role: req.session.role, user: req.session.user });
      }
    } else {
      res.json({ loggedIn: true, role: req.session.role, user: req.session.user });
    }
  } else {
    res.json({ loggedIn: false });
  }
});

// ==========================================
// ROUTE MANAGEMENT APIs
// ==========================================

app.get('/api/routes', async (req, res) => {
  try {
    const rows = await dbService.getRoutes();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/routes', checkAuth('admin'), async (req, res) => {
  const { route_name, start_location, end_location } = req.body;
  if (!route_name || !start_location || !end_location) {
    return res.status(400).json({ error: 'Missing route details.' });
  }
  try {
    const result = await dbService.createRoute(route_name, start_location, end_location);
    res.status(201).json({ id: result.id, route_name, start_location, end_location });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/routes/:id', checkAuth('admin'), async (req, res) => {
  const { route_name, start_location, end_location } = req.body;
  const { id } = req.params;
  try {
    await dbService.updateRoute(parseInt(id), route_name, start_location, end_location);
    res.json({ message: 'Route updated successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/routes/:id', checkAuth('admin'), async (req, res) => {
  const { id } = req.params;
  try {
    await dbService.deleteRoute(parseInt(id));
    res.json({ message: 'Route deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// DRIVER MANAGEMENT APIs
// ==========================================

app.get('/api/drivers', async (req, res) => {
  try {
    const rows = await dbService.getDrivers();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/drivers/leaderboard', async (req, res) => {
  try {
    const rows = await dbService.getLeaderboard();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/drivers', checkAuth('admin'), async (req, res) => {
  const { name, phone, password, route_id } = req.body;
  if (!name || !phone || !password) {
    return res.status(400).json({ error: 'Missing name, phone, or password.' });
  }
  try {
    const hash = bcrypt.hashSync(password, 10);
    const result = await dbService.createDriver(name, phone, hash, route_id ? parseInt(route_id) : null);
    res.status(201).json({ id: result.id, name, phone, route_id });
  } catch (err) {
    if (err.message.includes('UNIQUE') || err.message.includes('duplicate')) {
      return res.status(400).json({ error: 'Phone number already registered.' });
    }
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/drivers/:id', checkAuth('admin'), async (req, res) => {
  const { name, phone, password, route_id, credits } = req.body;
  const { id } = req.params;

  try {
    const hash = password ? bcrypt.hashSync(password, 10) : null;
    await dbService.updateDriver(parseInt(id), name, phone, hash, route_id ? parseInt(route_id) : null, parseInt(credits) || 0);
    res.json({ message: 'Driver updated successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/drivers/:id', checkAuth('admin'), async (req, res) => {
  const { id } = req.params;
  try {
    await dbService.deleteDriver(parseInt(id));
    res.json({ message: 'Driver deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// TIMETABLE MANAGEMENT APIs
// ==========================================

app.get('/api/timetables', async (req, res) => {
  try {
    const parsed = await dbService.getTimetables();
    res.json(parsed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/timetables', checkAuth('admin'), async (req, res) => {
  const { route_id, departure_time, arrival_time, stops } = req.body;
  if (!route_id || !departure_time || !arrival_time || !stops) {
    return res.status(400).json({ error: 'Missing schedule parameters.' });
  }
  try {
    const result = await dbService.createTimetable(parseInt(route_id), departure_time, arrival_time, stops);
    res.status(201).json({ id: result.id, route_id, departure_time, arrival_time, stops });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/timetables/:id', checkAuth('admin'), async (req, res) => {
  const { route_id, departure_time, arrival_time, stops } = req.body;
  const { id } = req.params;
  try {
    await dbService.updateTimetable(parseInt(id), parseInt(route_id), departure_time, arrival_time, stops);
    res.json({ message: 'Timetable updated successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/timetables/:id', checkAuth('admin'), async (req, res) => {
  const { id } = req.params;
  try {
    await dbService.deleteTimetable(parseInt(id));
    res.json({ message: 'Timetable deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// ACTIVE TRIP & REWARD APIs
// ==========================================

// Get active trip details for driver
app.get('/api/trip/active', checkAuth('driver'), async (req, res) => {
  const driverId = req.session.user.id;
  try {
    const trip = await dbService.getActiveTrip(driverId);
    if (!trip) return res.json({ active: false });
    res.json({ active: true, trip });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start a trip
app.post('/api/trip/start', checkAuth('driver'), async (req, res) => {
  const driverId = req.session.user.id;
  const { timetableId, simulatedPunctuality } = req.body;

  if (!timetableId) {
    return res.status(400).json({ error: 'Timetable ID required.' });
  }

  try {
    // Ensure no existing active trip
    const activeTrip = await dbService.getActiveTrip(driverId);
    if (activeTrip) {
      return res.status(400).json({ error: 'You already have an active trip. End it first.' });
    }

    const timetables = await dbService.getTimetables();
    const timetable = timetables.find(t => t.id === parseInt(timetableId));
    if (!timetable) return res.status(404).json({ error: 'Timetable schedule not found.' });

    const isDepartureOnTime = simulatedPunctuality === 'on-time';
    const creditsAwarded = isDepartureOnTime ? 10 : 0;

    const newTrip = await dbService.startTrip(driverId, parseInt(timetableId), isDepartureOnTime, timetable.route_name);

    res.json({
      success: true,
      message: isDepartureOnTime ? 'Trip started! Earned +10 credits for on-time departure.' : 'Trip started (late departure).',
      creditsAwarded,
      trip: newTrip
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update checkpoint/stop during trip
app.post('/api/trip/checkpoint', checkAuth('driver'), async (req, res) => {
  const driverId = req.session.user.id;
  const { stopIndex, simulatedDelay } = req.body;

  try {
    const activeTrip = await dbService.getActiveTrip(driverId);
    if (!activeTrip) return res.status(404).json({ error: 'No active trip found.' });

    const delayMinutes = parseInt(simulatedDelay) || 0;
    const prevMaxDelay = activeTrip.max_delay_experienced;
    const newMaxDelay = Math.max(prevMaxDelay, delayMinutes);
    const newStatus = delayMinutes > 10 ? 'DELAYED' : 'ON TIME';

    const { penaltyApplied } = await dbService.updateCheckpoint(
      driverId,
      parseInt(stopIndex),
      delayMinutes,
      newMaxDelay,
      newStatus,
      activeTrip.id,
      activeTrip.route_name
    );

    res.json({
      success: true,
      status: newStatus,
      delayMinutes,
      penaltyApplied,
      message: penaltyApplied ? 'Delay exceeded 10 minutes. -10 credits penalty applied.' : 'Checkpoint updated successfully.'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// End trip
app.post('/api/trip/end', checkAuth('driver'), async (req, res) => {
  const driverId = req.session.user.id;
  const { simulatedArrivalPunctuality } = req.body;

  try {
    const activeTrip = await dbService.getActiveTrip(driverId);
    if (!activeTrip) return res.status(404).json({ error: 'No active trip found to end.' });

    const arrivalOnTime = simulatedArrivalPunctuality === 'on-time';
    const noDelays = activeTrip.max_delay_experienced <= 10;

    let bonusCredits = 0;
    let reasons = [];

    if (arrivalOnTime) {
      bonusCredits += 20;
      reasons.push({ points: 20, text: `On-time arrival bonus for Route ${activeTrip.route_name}` });
    }
    if (noDelays && arrivalOnTime) {
      bonusCredits += 50;
      reasons.push({ points: 50, text: `Entire route on schedule bonus for Route ${activeTrip.route_name}` });
    }

    await dbService.endTrip(driverId, bonusCredits, reasons, activeTrip.id);

    res.json({
      success: true,
      message: 'Trip completed successfully!',
      summary: {
        arrivalOnTime,
        noDelays,
        creditsAwarded: bonusCredits,
        bonuses: reasons
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// TRACKING APIs (Live coordinates)
// ==========================================

app.post('/api/tracking/update', checkAuth('driver'), async (req, res) => {
  const driverId = req.session.user.id;
  const { latitude, longitude } = req.body;

  if (!latitude || !longitude) {
    return res.status(400).json({ error: 'Coordinates required.' });
  }

  try {
    const activeTrip = await dbService.getActiveTrip(driverId);
    const status = (activeTrip && activeTrip.status) || 'ON TIME';

    const trackingId = await dbService.updateTracking(driverId, parseFloat(latitude), parseFloat(longitude), status);
    res.json({ success: true, trackingId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/tracking/active', async (req, res) => {
  try {
    const rows = await dbService.getActiveBusesTracking();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// REPORTS & DASHBOARD STATISTICS APIs
// ==========================================

app.get('/api/reports/dashboard-stats', async (req, res) => {
  try {
    const stats = await dbService.getDashboardStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/drivers/:id/credits', async (req, res) => {
  const driverId = req.params.id;
  try {
    const rows = await dbService.getDriverCreditsHistory(parseInt(driverId));
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/reports/full', checkAuth('admin'), async (req, res) => {
  try {
    const reports = await dbService.getFullReports();
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser`);
});
