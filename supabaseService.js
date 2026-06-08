const { createClient } = require('@supabase/supabase-js');

// Initialize client if env variables are present
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_KEY || '';
const supabase = (supabaseUrl && supabaseKey) ? createClient(supabaseUrl, supabaseKey) : null;

const supabaseService = {
  // Admins
  getAdmin: async (username) => {
    const { data, error } = await supabase
      .from('admins')
      .select('*')
      .eq('username', username)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  // Routes
  getRoutes: async () => {
    const { data, error } = await supabase
      .from('routes')
      .select('*')
      .order('id');
    if (error) throw error;
    return data;
  },
  createRoute: async (name, start, end) => {
    const { data, error } = await supabase
      .from('routes')
      .insert([{ route_name: name, start_location: start, end_location: end }])
      .select()
      .single();
    if (error) throw error;
    return { id: data.id };
  },
  updateRoute: async (id, name, start, end) => {
    const { error } = await supabase
      .from('routes')
      .update({ route_name: name, start_location: start, end_location: end })
      .eq('id', id);
    if (error) throw error;
    return { changes: 1 };
  },
  deleteRoute: async (id) => {
    const { error } = await supabase
      .from('routes')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return { changes: 1 };
  },

  // Drivers
  getDrivers: async () => {
    const { data, error } = await supabase
      .from('drivers')
      .select('id, name, phone, credits, route_id, routes(route_name)')
      .order('id');
    if (error) throw error;
    return data.map(d => ({
      id: d.id,
      name: d.name,
      phone: d.phone,
      credits: d.credits,
      route_id: d.route_id,
      route_name: d.routes ? d.routes.route_name : null
    }));
  },
  getLeaderboard: async () => {
    const { data, error } = await supabase
      .from('drivers')
      .select('id, name, credits')
      .order('credits', { ascending: false });
    if (error) throw error;
    return data;
  },
  createDriver: async (name, phone, password, route_id) => {
    const { data, error } = await supabase
      .from('drivers')
      .insert([{ name, phone, password, route_id: route_id || null, credits: 0 }])
      .select()
      .single();
    if (error) throw error;
    return { id: data.id };
  },
  updateDriver: async (id, name, phone, password, route_id, credits) => {
    const updateData = { name, phone, route_id: route_id || null, credits };
    if (password) updateData.password = password;

    const { error } = await supabase
      .from('drivers')
      .update(updateData)
      .eq('id', id);
    if (error) throw error;
    return { changes: 1 };
  },
  deleteDriver: async (id) => {
    const { error } = await supabase
      .from('drivers')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return { changes: 1 };
  },
  getDriverByPhone: async (phone) => {
    // Attempt standard check
    const { data: d1, error: err1 } = await supabase
      .from('drivers')
      .select('*')
      .eq('phone', phone)
      .maybeSingle();
    if (err1) throw err1;
    if (d1) return d1;

    // Fallback: strip dashes
    const { data: d2, error: err2 } = await supabase
      .from('drivers')
      .select('*')
      .eq('phone', phone.replace(/-/g, ''))
      .maybeSingle();
    if (err2) throw err2;
    return d2;
  },
  getDriverById: async (id) => {
    const { data, error } = await supabase
      .from('drivers')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  // Timetables
  getTimetables: async () => {
    const { data, error } = await supabase
      .from('timetables')
      .select('id, route_id, departure_time, arrival_time, stops, routes(route_name)')
      .order('id');
    if (error) throw error;
    return data.map(t => ({
      id: t.id,
      route_id: t.route_id,
      departure_time: t.departure_time,
      arrival_time: t.arrival_time,
      stops: typeof t.stops === 'string' ? JSON.parse(t.stops) : t.stops,
      route_name: t.routes ? t.routes.route_name : null
    }));
  },
  createTimetable: async (route_id, departure_time, arrival_time, stops) => {
    const stopsJson = Array.isArray(stops) ? stops : [stops];
    const { data, error } = await supabase
      .from('timetables')
      .insert([{ route_id, departure_time, arrival_time, stops: stopsJson }])
      .select()
      .single();
    if (error) throw error;
    return { id: data.id };
  },
  updateTimetable: async (id, route_id, departure_time, arrival_time, stops) => {
    const stopsJson = Array.isArray(stops) ? stops : [stops];
    const { error } = await supabase
      .from('timetables')
      .update({ route_id, departure_time, arrival_time, stops: stopsJson })
      .eq('id', id);
    if (error) throw error;
    return { changes: 1 };
  },
  deleteTimetable: async (id) => {
    const { error } = await supabase
      .from('timetables')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return { changes: 1 };
  },

  // Active Trips lifecycle
  getActiveTrip: async (driverId) => {
    const { data, error } = await supabase
      .from('active_trips')
      .select('*, timetables(departure_time, arrival_time, stops, routes(route_name, start_location, end_location))')
      .eq('driver_id', driverId)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;

    const t = data.timetables || {};
    const r = t.routes || {};
    return {
      id: data.id,
      driver_id: data.driver_id,
      timetable_id: data.timetable_id,
      start_time: data.start_time,
      status: data.status,
      delay_minutes: data.delay_minutes,
      current_stop_index: data.current_stop_index,
      max_delay_experienced: data.max_delay_experienced,
      departure_time: t.departure_time || 'N/A',
      arrival_time: t.arrival_time || 'N/A',
      stops: typeof t.stops === 'string' ? JSON.parse(t.stops) : (t.stops || []),
      route_name: r.route_name || 'N/A',
      start_location: r.start_location || 'N/A',
      end_location: r.end_location || 'N/A'
    };
  },
  
  startTrip: async (driverId, timetableId, isDepartureOnTime, routeName) => {
    // Create Active Trip record
    const { data: trip, error: tripErr } = await supabase
      .from('active_trips')
      .insert([{
        driver_id: driverId,
        timetable_id: timetableId,
        status: 'ON TIME',
        delay_minutes: 0,
        current_stop_index: 0,
        max_delay_experienced: 0
      }])
      .select()
      .single();
    if (tripErr) throw tripErr;

    if (isDepartureOnTime) {
      // Award credits
      const { data: dr } = await supabase.from('drivers').select('credits').eq('id', driverId).single();
      const newCredits = (dr ? dr.credits : 0) + 10;
      await supabase.from('drivers').update({ credits: newCredits }).eq('id', driverId);
      
      // Log history
      await supabase.from('credit_history').insert([{
        driver_id: driverId,
        points: 10,
        reason: `On-time departure bonus for Route ${routeName}`
      }]);
    }

    return trip;
  },

  updateCheckpoint: async (driverId, stopIndex, delayMinutes, newMaxDelay, newStatus, activeTripId, routeName) => {
    // Fetch current trip to read prevMaxDelay
    const { data: trip, error: fErr } = await supabase
      .from('active_trips')
      .select('max_delay_experienced')
      .eq('id', activeTripId)
      .single();
    if (fErr) throw fErr;

    const prevMaxDelay = trip ? trip.max_delay_experienced : 0;

    // Update active trip status
    const { error: upErr } = await supabase
      .from('active_trips')
      .update({
        current_stop_index: stopIndex,
        delay_minutes: delayMinutes,
        status: newStatus,
        max_delay_experienced: newMaxDelay
      })
      .eq('id', activeTripId);
    if (upErr) throw upErr;

    let penaltyApplied = false;
    if (delayMinutes > 10 && prevMaxDelay <= 10) {
      penaltyApplied = true;
      const { data: dr } = await supabase.from('drivers').select('credits').eq('id', driverId).single();
      const newCredits = (dr ? dr.credits : 0) - 10;
      await supabase.from('drivers').update({ credits: newCredits }).eq('id', driverId);

      await supabase.from('credit_history').insert([{
        driver_id: driverId,
        points: -10,
        reason: `Delay exceeded 10 mins (+${delayMinutes}m) on Route ${routeName}`
      }]);
    }

    return { success: true, penaltyApplied };
  },

  endTrip: async (driverId, bonusCredits, reasons, activeTripId) => {
    // Delete active trip record
    const { error: delErr } = await supabase
      .from('active_trips')
      .delete()
      .eq('id', activeTripId);
    if (delErr) throw delErr;

    // Delete tracking coordinate
    await supabase.from('tracking').delete().eq('driver_id', driverId);

    if (bonusCredits > 0) {
      const { data: dr } = await supabase.from('drivers').select('credits').eq('id', driverId).single();
      const newCredits = (dr ? dr.credits : 0) + bonusCredits;
      await supabase.from('drivers').update({ credits: newCredits }).eq('id', driverId);

      const inserts = reasons.map(r => ({
        driver_id: driverId,
        points: r.points,
        reason: r.text
      }));
      await supabase.from('credit_history').insert(inserts);
    }

    return { success: true };
  },

  // Tracking Coordinates
  updateTracking: async (driverId, latitude, longitude, status) => {
    // Clear old positions
    await supabase.from('tracking').delete().eq('driver_id', driverId);

    // Insert new
    const { data, error } = await supabase
      .from('tracking')
      .insert([{ driver_id: driverId, latitude, longitude, status }])
      .select()
      .single();
    if (error) throw error;
    return data.id;
  },

  getActiveBusesTracking: async () => {
    // Fetch tracking logs
    const { data: trRows, error: trErr } = await supabase
      .from('tracking')
      .select('*');
    if (trErr) throw trErr;

    // Fetch active trips with deep joins
    const { data: activeTrips, error: tripsErr } = await supabase
      .from('active_trips')
      .select(`
        driver_id, status, delay_minutes, current_stop_index,
        drivers (name, phone),
        timetables (stops, routes (route_name, start_location, end_location))
      `);
    if (tripsErr) throw tripsErr;

    return trRows.map(tr => {
      const trip = activeTrips.find(at => at.driver_id === tr.driver_id);
      if (!trip) return null;

      const d = trip.drivers || {};
      const t = trip.timetables || {};
      const r = t.routes || {};

      return {
        latitude: tr.latitude,
        longitude: tr.longitude,
        status: tr.status,
        timestamp: tr.timestamp,
        driver_name: d.name || 'N/A',
        driver_phone: d.phone || 'N/A',
        route_name: r.route_name || 'N/A',
        start_location: r.start_location || 'N/A',
        end_location: r.end_location || 'N/A',
        delay_minutes: trip.delay_minutes,
        current_stop_index: trip.current_stop_index,
        stops: typeof t.stops === 'string' ? JSON.parse(t.stops) : (t.stops || [])
      };
    }).filter(b => b !== null);
  },

  // Reports / Dashboard Stats
  getDashboardStats: async () => {
    // 1. Active buses count
    const { count: activeCount } = await supabase
      .from('active_trips')
      .select('*', { count: 'exact', head: true });

    // 2. Delayed count (>10 mins)
    const { count: delayedCount } = await supabase
      .from('active_trips')
      .select('*', { count: 'exact', head: true })
      .gt('delay_minutes', 10);

    // 3. Average delay
    const { data: avgRow } = await supabase
      .from('active_trips')
      .select('delay_minutes');
    const avgDelay = avgRow && avgRow.length > 0 
      ? Math.round((avgRow.reduce((sum, r) => sum + r.delay_minutes, 0) / avgRow.length) * 10) / 10
      : 0;

    // 4. Leaderboard rankings
    const { data: rankings } = await supabase
      .from('drivers')
      .select('id, name, credits')
      .order('credits', { ascending: false })
      .limit(5);

    // 5. Recent delay penalties
    const { data: recentDelays } = await supabase
      .from('credit_history')
      .select('id, timestamp, points, reason, drivers(name)')
      .lt('points', 0)
      .order('timestamp', { ascending: false })
      .limit(5);

    const mappedDelays = (recentDelays || []).map(log => ({
      id: log.id,
      timestamp: log.timestamp,
      points: log.points,
      reason: log.reason,
      driver_name: log.drivers ? log.drivers.name : 'N/A'
    }));

    return {
      activeBusesCount: activeCount || 0,
      delayedBusesCount: delayedCount || 0,
      averageDelay: avgDelay,
      driverRankings: rankings || [],
      recentDelays: mappedDelays
    };
  },

  getDriverCreditsHistory: async (driverId) => {
    const { data, error } = await supabase
      .from('credit_history')
      .select('*')
      .eq('driver_id', driverId)
      .order('timestamp', { ascending: false });
    if (error) throw error;
    return data;
  },

  getFullReports: async () => {
    // Driver Performance
    const { data: dList } = await supabase
      .from('drivers')
      .select('id, name, credits');
    
    // Fetch credit histories for count
    const { data: events } = await supabase
      .from('credit_history')
      .select('driver_id, points');

    const driverPerformance = (dList || []).map(d => {
      const drEvents = events.filter(e => e.driver_id === d.id);
      const positive = drEvents.filter(e => e.points > 0).length;
      const negative = drEvents.filter(e => e.points < 0).length;
      const total = positive + negative;
      const onTimeRate = total > 0 ? Math.round((positive / total) * 100) : 100;
      return { id: d.id, name: d.name, credits: d.credits, onTimeRate };
    }).sort((a,b) => b.credits - a.credits);

    // Delay logs
    const { data: recentDelays } = await supabase
      .from('credit_history')
      .select('timestamp, points, reason, drivers(name)')
      .lt('points', 0)
      .order('timestamp', { ascending: false });

    const delayLogs = (recentDelays || []).map(log => ({
      timestamp: log.timestamp,
      points: log.points,
      reason: log.reason,
      driver_name: log.drivers ? log.drivers.name : 'N/A'
    }));

    // Route Efficiency
    const { data: rList } = await supabase.from('routes').select('id, route_name');
    const { data: activeTrips } = await supabase.from('active_trips').select('delay_minutes, timetables(route_id)');
    
    const routeEfficiency = (rList || []).map(r => {
      const rTrips = activeTrips.filter(t => t.timetables && t.timetables.route_id === r.id);
      const activeCount = rTrips.length;
      const avg = activeCount > 0 ? rTrips.reduce((sum, t) => sum + t.delay_minutes, 0) / activeCount : 0;
      return {
        id: r.id,
        route_name: r.route_name,
        active_count: activeCount,
        current_avg_delay: Math.round(avg * 10) / 10
      };
    });

    // Credits history logs (50 rows)
    const { data: hLogs } = await supabase
      .from('credit_history')
      .select('id, timestamp, points, reason, drivers(name)')
      .order('timestamp', { ascending: false })
      .limit(50);

    const creditsHistory = (hLogs || []).map(h => ({
      id: h.id,
      timestamp: h.timestamp,
      points: h.points,
      reason: h.reason,
      driver_name: h.drivers ? h.drivers.name : 'N/A'
    }));

    return {
      driverPerformance,
      delayLogs,
      routeEfficiency,
      creditsHistory
    };
  }
};

module.exports = supabaseService;
