const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to database:', err.message);
  }
});

// Helper DB run/get/all wrappers in Promises
function runQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

function getQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function allQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// Database Initialization & Seeding
function initDb() {
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS routes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      route_name TEXT NOT NULL,
      start_location TEXT NOT NULL,
      end_location TEXT NOT NULL
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS drivers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      route_id INTEGER,
      credits INTEGER DEFAULT 0,
      FOREIGN KEY (route_id) REFERENCES routes (id) ON DELETE SET NULL
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS timetables (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      route_id INTEGER,
      departure_time TEXT NOT NULL,
      arrival_time TEXT NOT NULL,
      stops TEXT NOT NULL,
      FOREIGN KEY (route_id) REFERENCES routes (id) ON DELETE CASCADE
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS tracking (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      driver_id INTEGER,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      status TEXT DEFAULT 'ON TIME',
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (driver_id) REFERENCES drivers (id) ON DELETE CASCADE
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS credit_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      driver_id INTEGER,
      points INTEGER NOT NULL,
      reason TEXT NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (driver_id) REFERENCES drivers (id) ON DELETE CASCADE
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS active_trips (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      driver_id INTEGER UNIQUE,
      timetable_id INTEGER,
      start_time DATETIME NOT NULL,
      status TEXT DEFAULT 'ON TIME',
      delay_minutes INTEGER DEFAULT 0,
      current_stop_index INTEGER DEFAULT 0,
      max_delay_experienced INTEGER DEFAULT 0,
      FOREIGN KEY (driver_id) REFERENCES drivers (id) ON DELETE CASCADE,
      FOREIGN KEY (timetable_id) REFERENCES timetables (id) ON DELETE CASCADE
    )`);

    // Seed Admin
    db.get("SELECT COUNT(*) as count FROM admins", (err, row) => {
      if (row && row.count === 0) {
        const adminHash = bcrypt.hashSync('admin123', 10);
        db.run("INSERT INTO admins (username, password) VALUES (?, ?)", ['Admin', adminHash]);
      }
    });

    // Seed Routes & Timetables & Drivers
    db.get("SELECT COUNT(*) as count FROM routes", (err, row) => {
      if (row && row.count === 0) {
        db.run("INSERT INTO routes (route_name, start_location, end_location) VALUES (?, ?, ?)", ['42B Express', 'Central Station', 'North Harbor Terminal'], function() {
          const stops1 = JSON.stringify(["Central Station", "Park Avenue", "Madison Sq. Garden", "North Harbor Terminal"]);
          db.run("INSERT INTO timetables (route_id, departure_time, arrival_time, stops) VALUES (?, ?, ?, ?)", [this.lastID, '08:30', '10:15', stops1]);
          
          const driverHash = bcrypt.hashSync('driver123', 10);
          db.run("INSERT INTO drivers (name, phone, password, route_id, credits) VALUES (?, ?, ?, ?, ?)", ['Michael Scott', '123-456-7890', driverHash, this.lastID, 1250]);
          db.run("INSERT INTO drivers (name, phone, password, route_id, credits) VALUES (?, ?, ?, ?, ?)", ['Marcus J.', '222-333-4444', driverHash, this.lastID, 982], function() {
            db.run("INSERT INTO credit_history (driver_id, points, reason, timestamp) VALUES (?, 500, 'Starting Reward Package', datetime('now', '-5 days'))", [1]);
            db.run("INSERT INTO credit_history (driver_id, points, reason, timestamp) VALUES (?, 100, 'Excellent Punctuality Route 42B', datetime('now', '-4 days'))", [1]);
            db.run("INSERT INTO credit_history (driver_id, points, reason, timestamp) VALUES (?, 50, 'Entire route on schedule', datetime('now', '-3 days'))", [1]);
            
            db.run("INSERT INTO credit_history (driver_id, points, reason, timestamp) VALUES (?, 500, 'Starting Reward Package', datetime('now', '-5 days'))", [2]);
            db.run("INSERT INTO credit_history (driver_id, points, reason, timestamp) VALUES (?, 100, 'Excellent Punctuality Route 42B', datetime('now', '-4 days'))", [2]);
            db.run("INSERT INTO credit_history (driver_id, points, reason, timestamp) VALUES (?, 50, 'Entire route on schedule', datetime('now', '-3 days'))", [2]);
          });
        });

        db.run("INSERT INTO routes (route_name, start_location, end_location) VALUES (?, ?, ?)", ['15 Local', 'South Station', 'East Side Hub'], function() {
          const stops2 = JSON.stringify(["South Station", "Main Street", "Shopping Center", "East Side Hub"]);
          db.run("INSERT INTO timetables (route_id, departure_time, arrival_time, stops) VALUES (?, ?, ?, ?)", [this.lastID, '11:00', '12:45', stops2]);
          
          const driverHash = bcrypt.hashSync('driver123', 10);
          db.run("INSERT INTO drivers (name, phone, password, route_id, credits) VALUES (?, ?, ?, ?, ?)", ['Elena R.', '555-666-7777', driverHash, this.lastID, 945], function() {
            db.run("INSERT INTO credit_history (driver_id, points, reason, timestamp) VALUES (?, 500, 'Starting Reward Package', datetime('now', '-5 days'))", [3]);
            db.run("INSERT INTO credit_history (driver_id, points, reason, timestamp) VALUES (?, 100, 'Excellent Punctuality Route 15', datetime('now', '-4 days'))", [3]);
            db.run("INSERT INTO credit_history (driver_id, points, reason, timestamp) VALUES (?, 50, 'Entire route on schedule', datetime('now', '-3 days'))", [3]);
          });
        });

        db.run("INSERT INTO routes (route_name, start_location, end_location) VALUES (?, ?, ?)", ['10 Downtown', 'Westside Hub', 'Central Station'], function() {
          const stops3 = JSON.stringify(["Westside Hub", "Broad St", "Central Station"]);
          db.run("INSERT INTO timetables (route_id, departure_time, arrival_time, stops) VALUES (?, ?, ?, ?)", [this.lastID, '14:30', '15:15', stops3]);
          
          const driverHash = bcrypt.hashSync('driver123', 10);
          db.run("INSERT INTO drivers (name, phone, password, route_id, credits) VALUES (?, ?, ?, ?, ?)", ['David L.', '888-999-0000', driverHash, this.lastID, 912], function() {
            db.run("INSERT INTO credit_history (driver_id, points, reason, timestamp) VALUES (?, 500, 'Starting Reward Package', datetime('now', '-5 days'))", [4]);
            db.run("INSERT INTO credit_history (driver_id, points, reason, timestamp) VALUES (?, 100, 'Excellent Punctuality Route 10', datetime('now', '-4 days'))", [4]);
            db.run("INSERT INTO credit_history (driver_id, points, reason, timestamp) VALUES (?, 50, 'Entire route on schedule', datetime('now', '-3 days'))", [4]);
          });
        });
      }
    });
  });
}

// Service Layer functions mapping to backend APIs
const sqliteService = {
  // Admins
  getAdmin: (username) => getQuery("SELECT * FROM admins WHERE username = ?", [username]),

  // Routes
  getRoutes: () => allQuery("SELECT * FROM routes"),
  createRoute: (name, start, end) => runQuery("INSERT INTO routes (route_name, start_location, end_location) VALUES (?, ?, ?)", [name, start, end]),
  updateRoute: (id, name, start, end) => runQuery("UPDATE routes SET route_name = ?, start_location = ?, end_location = ? WHERE id = ?", [name, start, end, id]),
  deleteRoute: (id) => runQuery("DELETE FROM routes WHERE id = ?", [id]),

  // Drivers
  getDrivers: () => allQuery(`SELECT d.id, d.name, d.phone, d.credits, d.route_id, r.route_name 
                               FROM drivers d LEFT JOIN routes r ON d.route_id = r.id`),
  getLeaderboard: () => allQuery("SELECT id, name, credits FROM drivers ORDER BY credits DESC"),
  createDriver: (name, phone, password, route_id) => runQuery("INSERT INTO drivers (name, phone, password, route_id, credits) VALUES (?, ?, ?, ?, 0)", [name, phone, password, route_id || null]),
  updateDriver: (id, name, phone, password, route_id, credits) => {
    if (password) {
      return runQuery("UPDATE drivers SET name = ?, phone = ?, password = ?, route_id = ?, credits = ? WHERE id = ?", [name, phone, password, route_id || null, credits, id]);
    } else {
      return runQuery("UPDATE drivers SET name = ?, phone = ?, route_id = ?, credits = ? WHERE id = ?", [name, phone, route_id || null, credits, id]);
    }
  },
  deleteDriver: (id) => runQuery("DELETE FROM drivers WHERE id = ?", [id]),
  getDriverByPhone: (phone) => getQuery("SELECT * FROM drivers WHERE phone = ? OR REPLACE(phone, '-', '') = ?", [phone, phone.replace(/-/g, '')]),
  getDriverById: (id) => getQuery("SELECT * FROM drivers WHERE id = ?", [id]),

  // Timetables
  getTimetables: () => allQuery(`SELECT t.id, t.route_id, t.departure_time, t.arrival_time, t.stops, r.route_name 
                                  FROM timetables t LEFT JOIN routes r ON t.route_id = r.id`).then(rows => {
    return rows.map(r => ({ ...r, stops: r.stops ? JSON.parse(r.stops) : [] }));
  }),
  createTimetable: (route_id, departure_time, arrival_time, stops) => {
    const stopsStr = Array.isArray(stops) ? JSON.stringify(stops) : JSON.stringify([stops]);
    return runQuery("INSERT INTO timetables (route_id, departure_time, arrival_time, stops) VALUES (?, ?, ?, ?)", [route_id, departure_time, arrival_time, stopsStr]);
  },
  updateTimetable: (id, route_id, departure_time, arrival_time, stops) => {
    const stopsStr = Array.isArray(stops) ? JSON.stringify(stops) : JSON.stringify([stops]);
    return runQuery("UPDATE timetables SET route_id = ?, departure_time = ?, arrival_time = ?, stops = ? WHERE id = ?", [route_id, departure_time, arrival_time, stopsStr, id]);
  },
  deleteTimetable: (id) => runQuery("DELETE FROM timetables WHERE id = ?", [id]),

  // Active Trips lifecycle
  getActiveTrip: (driverId) => getQuery(`SELECT a.*, t.departure_time, t.arrival_time, t.stops, r.route_name, r.start_location, r.end_location 
                                          FROM active_trips a
                                          JOIN timetables t ON a.timetable_id = t.id
                                          JOIN routes r ON t.route_id = r.id
                                          WHERE a.driver_id = ?`, [driverId]).then(row => {
    if (!row) return null;
    return { ...row, stops: JSON.parse(row.stops) };
  }),
  
  startTrip: (driverId, timetableId, isDepartureOnTime, routeName) => {
    return new Promise((resolve, reject) => {
      db.serialize(() => {
        db.run("BEGIN TRANSACTION");
        db.run(`INSERT INTO active_trips (driver_id, timetable_id, start_time, status, delay_minutes, current_stop_index, max_delay_experienced) 
                VALUES (?, ?, datetime('now'), 'ON TIME', 0, 0, 0)`, [driverId, timetableId]);

        if (isDepartureOnTime) {
          db.run("UPDATE drivers SET credits = credits + 10 WHERE id = ?", [driverId]);
          db.run("INSERT INTO credit_history (driver_id, points, reason) VALUES (?, 10, ?)", [driverId, `On-time departure bonus for Route ${routeName}`]);
        }

        db.run("COMMIT", (err) => {
          if (err) {
            db.run("ROLLBACK");
            reject(err);
          } else {
            getQuery("SELECT * FROM active_trips WHERE driver_id = ?", [driverId])
              .then(resolve)
              .catch(reject);
          }
        });
      });
    });
  },

  updateCheckpoint: (driverId, stopIndex, delayMinutes, newMaxDelay, newStatus, activeTripId, routeName) => {
    return new Promise((resolve, reject) => {
      db.serialize(() => {
        db.run("BEGIN TRANSACTION");
        db.run(`UPDATE active_trips 
                SET current_stop_index = ?, delay_minutes = ?, status = ?, max_delay_experienced = ? 
                WHERE id = ?`, [stopIndex, delayMinutes, newStatus, newMaxDelay, activeTripId]);

        let penaltyApplied = false;
        // Fetch active trip first to check old max delay inside the transaction
        getQuery("SELECT max_delay_experienced FROM active_trips WHERE id = ?", [activeTripId])
          .then(row => {
            const prevMaxDelay = row ? row.max_delay_experienced : 0;
            if (delayMinutes > 10 && prevMaxDelay <= 10) {
              penaltyApplied = true;
              db.run("UPDATE drivers SET credits = credits - 10 WHERE id = ?", [driverId]);
              db.run("INSERT INTO credit_history (driver_id, points, reason) VALUES (?, -10, ?)", [driverId, `Delay exceeded 10 mins (+${delayMinutes}m) on Route ${routeName}`]);
            }
            
            db.run("COMMIT", (err) => {
              if (err) {
                db.run("ROLLBACK");
                reject(err);
              } else {
                resolve({ success: true, penaltyApplied });
              }
            });
          })
          .catch(err => {
            db.run("ROLLBACK");
            reject(err);
          });
      });
    });
  },

  endTrip: (driverId, bonusCredits, reasons, activeTripId) => {
    return new Promise((resolve, reject) => {
      db.serialize(() => {
        db.run("BEGIN TRANSACTION");
        db.run("DELETE FROM active_trips WHERE id = ?", [activeTripId]);
        db.run("DELETE FROM tracking WHERE driver_id = ?", [driverId]);

        if (bonusCredits > 0) {
          db.run("UPDATE drivers SET credits = credits + ? WHERE id = ?", [bonusCredits, driverId]);
          reasons.forEach(r => {
            db.run("INSERT INTO credit_history (driver_id, points, reason) VALUES (?, ?, ?)", [driverId, r.points, r.text]);
          });
        }

        db.run("COMMIT", (err) => {
          if (err) {
            db.run("ROLLBACK");
            reject(err);
          } else {
            resolve({ success: true });
          }
        });
      });
    });
  },

  // Tracking Coordinates
  updateTracking: (driverId, latitude, longitude, status) => {
    return new Promise((resolve, reject) => {
      db.serialize(() => {
        db.run("DELETE FROM tracking WHERE driver_id = ?", [driverId]);
        db.run("INSERT INTO tracking (driver_id, latitude, longitude, status) VALUES (?, ?, ?, ?)", [driverId, latitude, longitude, status], function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        });
      });
    });
  },

  getActiveBusesTracking: () => allQuery(`SELECT tr.latitude, tr.longitude, tr.status, tr.timestamp,
                                                 d.name as driver_name, d.phone as driver_phone,
                                                 r.route_name, r.start_location, r.end_location,
                                                 a.delay_minutes, a.current_stop_index, t.stops
                                          FROM tracking tr
                                          JOIN drivers d ON tr.driver_id = d.id
                                          JOIN active_trips a ON d.id = a.driver_id
                                          JOIN timetables t ON a.timetable_id = t.id
                                          JOIN routes r ON t.route_id = r.id`).then(rows => {
    return rows.map(r => ({ ...r, stops: r.stops ? JSON.parse(r.stops) : [] }));
  }),

  // Reports / Dashboard Stats
  getDashboardStats: async () => {
    const active = await getQuery("SELECT COUNT(*) as count FROM active_trips");
    const delayed = await getQuery("SELECT COUNT(*) as count FROM active_trips WHERE delay_minutes > 10");
    const avgDelay = await getQuery("SELECT COALESCE(AVG(delay_minutes), 0) as avg_delay FROM active_trips");
    const rankings = await allQuery("SELECT id, name, credits FROM drivers ORDER BY credits DESC LIMIT 5");
    const recentDelays = await allQuery(`SELECT h.*, d.name as driver_name 
                                         FROM credit_history h 
                                         JOIN drivers d ON h.driver_id = d.id 
                                         WHERE h.points < 0 
                                         ORDER BY h.timestamp DESC LIMIT 5`);
    return {
      activeBusesCount: active.count,
      delayedBusesCount: delayed.count,
      averageDelay: Math.round(avgDelay.avg_delay * 10) / 10,
      driverRankings: rankings,
      recentDelays: recentDelays
    };
  },

  getDriverCreditsHistory: (driverId) => allQuery("SELECT * FROM credit_history WHERE driver_id = ? ORDER BY timestamp DESC", [driverId]),

  getFullReports: async () => {
    const driversPerf = await allQuery(`SELECT d.id, d.name, d.credits,
                                        (SELECT COUNT(*) FROM credit_history WHERE driver_id = d.id AND points > 0) as positive_events,
                                        (SELECT COUNT(*) FROM credit_history WHERE driver_id = d.id AND points < 0) as negative_events
                                        FROM drivers d ORDER BY d.credits DESC`);
    const driverPerformance = driversPerf.map(r => {
      const total = r.positive_events + r.negative_events;
      const onTimeRate = total > 0 ? Math.round((r.positive_events / total) * 100) : 100;
      return { id: r.id, name: r.name, credits: r.credits, onTimeRate };
    });

    const delayLogs = await allQuery(`SELECT h.timestamp, d.name as driver_name, h.reason, h.points
                                      FROM credit_history h
                                      JOIN drivers d ON h.driver_id = d.id
                                      WHERE h.points < 0
                                      ORDER BY h.timestamp DESC`);

    const routesEff = await allQuery(`SELECT r.id, r.route_name,
                                      COALESCE(AVG(a.delay_minutes), 0) as current_avg_delay,
                                      (SELECT COUNT(*) FROM active_trips at JOIN timetables t ON at.timetable_id = t.id WHERE t.route_id = r.id) as active_count
                                      FROM routes r
                                      LEFT JOIN timetables t ON t.route_id = r.id
                                      LEFT JOIN active_trips a ON a.timetable_id = t.id
                                      GROUP BY r.id`);
    const routeEfficiency = routesEff.map(r => ({ ...r, current_avg_delay: Math.round(r.current_avg_delay * 10) / 10 }));

    const creditsHistory = await allQuery(`SELECT h.id, h.timestamp, d.name as driver_name, h.points, h.reason 
                                           FROM credit_history h
                                           JOIN drivers d ON h.driver_id = d.id
                                           ORDER BY h.timestamp DESC LIMIT 50`);
    return {
      driverPerformance,
      delayLogs,
      routeEfficiency,
      creditsHistory
    };
  }
};

module.exports = {
  db,
  initDb,
  sqliteService
};

if (require.main === module) {
  initDb();
}
