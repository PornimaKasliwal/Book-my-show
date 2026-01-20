//  const authMiddleware = require ("../middlewares/auth");
//  const { createBooking, confirmPayment, listBookings, getOccupiedSeats,  deleteBooking, getBooking } = require("../controllers/bookingController");

//  const route = require("express").Router()

//  route
//  .post("/",authMiddleware, createBooking)
//  .get("/confirm-payment", confirmPayment)
//  .get("/", listBookings)
//  .get("/occupied", getOccupiedSeats)
//  .get("/my", authMiddleware, getBooking)
//  .delete("/:id", deleteBooking)

//  module.exports = route;

// // const express = require("express");
// // const authMiddleware = require("../middlewares/auth");
// // const {
// //   createBooking,
// //   confirmPayment,
// //   listBookings,
// //   getOccupiedSeats,
// //   getBookingById,
// //   deleteBooking,
// // } = require("../controllers/bookingController");

// // const router = express.Router();

// // router.post("/", authMiddleware, createBooking);
// // router.get("/confirm-payment", confirmPayment);
// // router.get("/", listBookings);
// // router.get("/occupied", getOccupiedSeats);
// // router.get("/my", authMiddleware, getBookingById);
// // router.delete("/:id", deleteBooking);

// // module.exports = router;

// const express = require("express");
// const { authMiddleware } = require("../middlewares/auth"); // <- destructure
// const {
//   createBooking,
//   confirmPayment,
//   listBookings,
//   getOccupiedSeats,
//   getBookingById,
//   deleteBooking,
// } = require("../controllers/bookingController");

// const router = express.Router();

// router.post("/", authMiddleware, createBooking);
// router.get("/confirm-payment", confirmPayment);
// router.get("/", listBookings);
// router.get("/occupied", getOccupiedSeats);
// router.get("/my", authMiddleware, getBookingById);
// router.delete("/:id", deleteBooking);

// module.exports = router;



// const express = require("express");
// const authMiddleware = require("../middlewares/auth"); // must export as a function
// const {
//   createBooking,
//   confirmPayment,
//   listBookings,
//   getOccupiedSeats,
//   getBookingById,
//   deleteBooking,
// } = require("../controllers/bookingController");

// const router = express.Router();

// // ---------------- Routes ----------------
// router.post("/", authMiddleware, createBooking);            // create booking
// router.get("/confirm-payment", confirmPayment);            // confirm payment
// router.get("/", authMiddleware, listBookings);             // list bookings
// router.get("/occupied", getOccupiedSeats);                 // get occupied seats
// router.get("/my/:id", authMiddleware, getBookingById);    // get single booking
// router.delete("/:id", authMiddleware, deleteBooking);      // delete booking

// module.exports = router;


const { authMiddleware } = require("../middlewares/auth");
const {
  createBooking,
  confirmPayment,
  listBookings,
  getOccupiedSeats,
  deleteBooking,
  getBooking
} = require("../controllers/bookingController");

const route = require("express").Router();

route.post("/", authMiddleware, createBooking);
route.get("/confirm-payment", confirmPayment);
route.get("/", listBookings);
route.get("/occupied", getOccupiedSeats);
route.get("/my", authMiddleware, getBooking);
route.delete("/:id", deleteBooking);

module.exports = route;
