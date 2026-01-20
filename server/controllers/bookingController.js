
const mongoose = require("mongoose");
const Booking = require("../models/bookingModel");
const Movie = require("../models/movieModel");
const Stripe = require("stripe");
const asyncHandler = require("express-async-handler");
require("dotenv").config();

const CLIENT_URL = "http://localhost:5173";
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
const STRIPE_API_VERSION = "2022-11-15";
const RECLINER_ROWS = new Set(["D", "E"]);
const BLOCKING_STATUSES = ["pending", "paid", "confirmed", "active", "upcoming"];

// Helper to get Stripe instance
function getStripeOrThrow() {
  if (!STRIPE_SECRET_KEY) throw new Error("Missing STRIPE_SECRET_KEY");
  return new Stripe(STRIPE_SECRET_KEY, { apiVersion: STRIPE_API_VERSION });
}

// Normalize showtime
function normalizeShowtimeToMinute(input) {
  let d = new Date(input);
  if (isNaN(d.getTime())) {
    try { d = new Date(decodeURIComponent(String(input))); } catch { d = new Date(String(input)); }
  }
  if (isNaN(d.getTime())) throw new Error("Invalid showtime");
  d.setSeconds(0, 0);
  return d;
}

// Compute total amount from seats
function computeTotalPaiseFromSeats(movie = {}, seats = []) {
  const standardPaise = Math.round((movie?.seatPrices?.standard ?? movie?.price ?? 0) * 100);
  const reclinerPaise = Math.round((movie?.seatPrices?.recliner ?? standardPaise * 1.5));
  let total = 0;
  seats.forEach(s => {
    if (!s || !s.seatId) return;
    const row = s.seatId.charAt(0).toUpperCase();
    total += RECLINER_ROWS.has(row) ? reclinerPaise : standardPaise;
  });
  return total;
}

// Normalize seats input
function normalizeSeatsFromInput(rawSeats = [], movie = {}) {
  const normalized = [];
  if (!Array.isArray(rawSeats)) return normalized;

  const derivePrice = row => RECLINER_ROWS.has(row)
    ? (movie?.seatPrices?.recliner ?? Math.round((movie?.seatPrices?.standard ?? movie?.price ?? 0) * 1.5))
    : (movie?.seatPrices?.standard ?? movie?.price ?? 0);

  rawSeats.forEach(s => {
    const seatId = String(s.seatId || s).trim().toUpperCase();
    if (!seatId) return;
    const row = seatId.charAt(0).toUpperCase();
    normalized.push({ seatId, type: RECLINER_ROWS.has(row) ? "recliner" : "standard", price: derivePrice(row) });
  });

  return normalized;
}

/* ---------------------------------
 CREATE BOOKING
----------------------------------*/
// const createBooking = asyncHandler(async (req, res) => {
//   if (!req.user) return res.status(401).json({ success: false, message: "Authentication required" });

//   const { movieId, seats: rawSeats = [], showtime } = req.body;
//   if (!movieId || !showtime || rawSeats.length === 0) return res.status(400).json({ success: false, message: "Missing required fields" });

//   const showtimeDate = normalizeShowtimeToMinute(showtime);
//   const movie = await Movie.findById(movieId).lean().exec();
//   if (!movie) return res.status(404).json({ success: false, message: "Movie not found" });

//   const normalizedSeats = normalizeSeatsFromInput(rawSeats, movie);
//   if (!normalizedSeats.length) return res.status(400).json({ success: false, message: "No valid seats provided" });

//   const totalPaise = computeTotalPaiseFromSeats(movie, normalizedSeats);
//   const totalAmount = Number((totalPaise / 100).toFixed(2));

//   const booking = await Booking.create({
//     userId: req.user._id,
//     movieId,
//     movieName: movie.title || movie.movieName,
//     showtime: showtimeDate,
//     seats: normalizedSeats,
//     amount: totalAmount,
//     amountPaise: totalPaise,
//     status: "pending",
//     paymentStatus: "pending"
//   });

//   res.status(201).json({ success: true, message: "Booking created", booking });
// });


const createBooking = asyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const {
    movieId,
    movie: movieFromBody,
    seats = [],
    showtime,
    auditorium = "Audi 1",
    customer,
    currency = "INR",
    paymentMethod = "card",
  } = req.body;

  if (!showtime || !Array.isArray(seats) || seats.length === 0) {
    return res.status(400).json({
      success: false,
      message: "showtime and seats are required",
    });
  }

  const showtimeDate = normalizeShowtimeToMinute(showtime);

  // ---------------- MOVIE RESOLUTION ----------------
  let movie = null;

  // 1️⃣ Try DB by ID
  if (movieId && mongoose.Types.ObjectId.isValid(movieId)) {
    movie = await Movie.findById(movieId).lean().exec();
  }

  // 2️⃣ Fallback to request payload snapshot
  if (!movie && movieFromBody) {
    movie = {
      _id: movieId,
      title: movieFromBody.title || "",
      poster: movieFromBody.poster || "",
      durationMins: movieFromBody.durationMins || 0,
      category: movieFromBody.category || "",
      year: movieFromBody.year || null,
      rating: movieFromBody.rating || null,
    };
  }

  // ❌ Do NOT block booking if movie missing
  if (!movie) {
    return res.status(400).json({
      success: false,
      message: "Movie data missing",
    });
  }

  // ---------------- SEAT NORMALIZATION ----------------
  const normalizedSeats = seats.map((s) => ({
    seatId: String(s.seatId).toUpperCase(),
    type: s.type || "standard",
    price: Number(s.price) || 0,
  }));

  // ---------------- AMOUNT ----------------
  const amountPaise = normalizedSeats.reduce(
    (sum, s) => sum + Math.round(Number(s.price || 0) * 100),
    0
  );

  const amount = Number((amountPaise / 100).toFixed(2));

  // ---------------- CREATE BOOKING ----------------
  const booking = await Booking.create({
    userId: req.user._id,
    customer: customer || req.user.name || "Guest",
    movieId: movieId || undefined,
    movie, // ✅ snapshot saved
    showtime: showtimeDate,
    auditorium,
    seats: normalizedSeats,
    amount,
    amountPaise,
    currency,
    status: "confirmed",
    paymentStatus: "paid",
    paymentMethod,
  });

  return res.status(201).json({
    success: true,
    message: "Booking created successfully",
    booking,
  });
});

/* ---------------------------------
 LIST BOOKINGS (USER)
----------------------------------*/
const listBookings = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const bookings = await Booking.find({ userId }).sort({ createdAt: -1 }).lean().exec();
  res.json({ success: true, count: bookings.length, bookings });
});

/* ---------------------------------
 GET SINGLE BOOKING
----------------------------------*/
const getBooking = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const booking = await Booking.findById(id).lean().exec();
  if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
  if (booking.userId.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: "Not authorized" });
  res.json({ success: true, booking });
});

/* ---------------------------------
 DELETE BOOKING
----------------------------------*/
const deleteBooking = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) return res.status(404).json({ success: false, message: "Invalid id" });
  const booking = await Booking.findByIdAndDelete(id).lean().exec();
  if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
  res.json({ success: true, message: "Booking deleted" });
});

/* ---------------------------------
 GET OCCUPIED SEATS
----------------------------------*/
const getOccupiedSeats = asyncHandler(async (req, res) => {
  const { movieId, showtime } = req.query;
  if (!showtime) return res.status(400).json({ success: false, message: "showtime required" });
  const parsed = normalizeShowtimeToMinute(showtime);

  const start = new Date(parsed);
  const end = new Date(start.getTime() + 60 * 1000);

  const query = { showtime: { $gte: start, $lt: end }, status: { $in: BLOCKING_STATUSES } };
  if (movieId && mongoose.Types.ObjectId.isValid(movieId)) query.movieId = movieId;

  const bookings = await Booking.find(query, { seats: 1 }).lean().exec();
  const occupied = new Set();
  bookings.forEach(b => {
    (b.seats || []).forEach(s => {
      const seatId = typeof s === "string" ? s.toUpperCase() : (s.seatId || "").toString().toUpperCase();
      if (seatId) occupied.add(seatId);
    });
  });

  res.json({ success: true, occupied: [...occupied] });
});

/* ---------------------------------
 CONFIRM PAYMENT
----------------------------------*/
const confirmPayment = asyncHandler(async (req, res) => {
  const { session_id } = req.query;
  if (!session_id) return res.status(400).json({ success: false, message: "session_id required" });

  const stripe = getStripeOrThrow();
  const session = await stripe.checkout.sessions.retrieve(session_id);
  if (!session || session.payment_status !== "paid") return res.status(400).json({ success: false, message: "Payment not completed" });

  const bookingId = session.metadata?.bookingId;
  if (!bookingId || !mongoose.Types.ObjectId.isValid(bookingId)) return res.status(400).json({ success: false, message: "Invalid bookingId in session" });

  const booking = await Booking.findByIdAndUpdate(
    bookingId,
    { paymentStatus: "paid", status: "confirmed", paymentIntentId: session.payment_intent || "" },
    { new: true }
  ).exec();

  if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
  res.json({ success: true, booking });
});

module.exports = {
  createBooking,
  getBooking,
  listBookings,
  deleteBooking,
  getOccupiedSeats,
  confirmPayment
};


 