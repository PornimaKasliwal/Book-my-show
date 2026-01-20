// // const express = require("express")
// // const multer = require("multer")
// // const path = require("path")
// // const { createMovie, getMovies, getMovieById, deleteMovie } = require("../controllers/movieController")

// // const router = require("express").Router()

// // const storage = multer.diskStorage({
// //     destination:(req, file, cb)=>{
// //         cb(null, path.join(process.cwd(), 'uploads'))
// //     },
// //     filename:(req,file,cb)=>{
// //         const unique = Date.now() +'-'+Math.round(Math.random()* 1e5);
// //         const ext = path.extname(file.originalname);
// //         cb(null,`movie-${unique}${ext}`)
// //     },
// // })

// // const upload = multer({storage}).fields([
// //      { name: "poster", maxCount: 1 },
// //   { name: "trailerUrl", maxCount: 1 },
// //   { name: "videoUrl", maxCount: 1 },
// //   { name: "ltThumbnail", maxCount: 1 },
// //   { name: "castFiles", maxCount: 20 },
// //   { name: "directorFiles", maxCount: 20 },
// //   { name: "producerFiles", maxCount: 20 },
// //   { name: "ltDirectorFiles", maxCount: 20 },
// //   { name: "ltProducerFiles", maxCount: 20 },
// //   { name: "ltSingerFiles", maxCount: 20 },
// // ])

// // .post("/", upload,createMovie)
// // .get("/", getMovies)
// // .get("/:id", getMovieById)
// // .delete("/:id", deleteMovie)

// // module.exports = router


// const express = require("express");
// const multer = require("multer");
// const path = require("path");
// const {
//   createMovie,
//   getMovies,
//   getMovieById,
//   deleteMovie,
// } = require("../controllers/movieController");

// const router = express.Router();

// // ---------- Multer Storage ----------
// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, path.join(process.cwd(), "uploads"));
//   },
//   filename: function (req, file, cb) {
//     const unique = Date.now() + "-" + Math.round(Math.random() * 1e5);
//     const ext = path.extname(file.originalname);
//     cb(null, "movie-" + unique + ext);
//   },
// });

// // ---------- Multer Middleware ----------
// const upload = multer({ storage: storage }).fields([
//   { name: "poster", maxCount: 1 },
//   { name: "trailerUrl", maxCount: 1 },
//   { name: "videoUrl", maxCount: 1 },
//   { name: "ltThumbnail", maxCount: 1 },
//   { name: "castFiles", maxCount: 20 },
//   { name: "directorFiles", maxCount: 20 },
//   { name: "producerFiles", maxCount: 20 },
//   { name: "ltDirectorFiles", maxCount: 20 },
//   { name: "ltProducerFiles", maxCount: 20 },
//   { name: "ltSingerFiles", maxCount: 20 },
// ]);

// // ---------- Routes ----------
// router.post("/", upload, createMovie);
// router.get("/", getMovies);
// router.get("/:id", getMovieById);
// router.delete("/:id", deleteMovie);

// module.exports = router;


const express = require("express");
const multer = require("multer");
const path = require("path");
const asyncHandler = require("express-async-handler");
const {
  createMovie,
  getMovies,
  getMovieById,
  deleteMovie,
} = require("../controllers/movieController");

const router = express.Router();

/* ---------- Multer Storage ---------- */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(process.cwd(), "uploads"));
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e5);
    const ext = path.extname(file.originalname);
    cb(null, `movie-${unique}${ext}`);
  },
});

/* ---------- Multer Middleware ---------- */
const upload = multer({ storage }).fields([
  { name: "poster", maxCount: 1 },
  { name: "trailerUrl", maxCount: 1 },
  { name: "videoUrl", maxCount: 1 },
  { name: "ltThumbnail", maxCount: 1 },
  { name: "castFiles", maxCount: 20 },
  { name: "directorFiles", maxCount: 20 },
  { name: "producerFiles", maxCount: 20 },
  { name: "ltDirectorFiles", maxCount: 20 },
  { name: "ltProducerFiles", maxCount: 20 },
  { name: "ltSingerFiles", maxCount: 20 },
]);

/* ---------- Routes ---------- */
router.post("/", upload, asyncHandler(createMovie));
router.get("/", asyncHandler(getMovies));
router.get("/:id", asyncHandler(getMovieById));
router.delete("/:id", asyncHandler(deleteMovie));

module.exports = router;
