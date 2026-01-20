// const mongoose = require ("mongoose")

// const personSchema = new mongoose.Schema({
//     name:{type:String, required:true, default:""},
//     role:{type:String, required:true, default:""}, // used for cast
//     file:{type:String, required:true, default:null},// for url
// },{
//     _id:false
// })

//  const slotSchema = new mongoose.Schema({
//     date:{type:String, default:""},
//     time:{type:String, default:""},
//     ampm:{type:String, enum:["AM", "PM"] ,default:"AM"},

//  },
// {
//     _id:false
// })

// const latesTrailerSchema = new mongoose.Schema({
//     title:{type:String, required:true},
//     genres:[{type:String}],
//     duratiom:{
//         hours:{type:Number, default:0},
//         minutes:{type:Number, default:0},
//     },
//     year:{type:Number},
//     description:{type:String, required:true},
//     thumbnail:{type:String, required:true}, // filename or url
//     videoId:{type:String, required:true}, //storing the url

//     directors:[personSchema],
//     producers:[personSchema],
//     singers:[personSchema]

// },{
//     _id:false
// })

// const movieSchema = new mongoose.Schema({
//     type:{
//         type:String,
//         enum:["normal", "featured", "releaseSoon","latestTrailers"],
//         default:"normal"
//     },

//     movieName:{type:String, required:true},
//     categories:[{type:String}],
//     poster:{type:String, required:true}, // url or filename
//     trailerUrl:{type:String, required:true},
//     videoUrl:{type:String, required:true},
//     rating:{type:Number, default:0},
//     duration:{type:Number, default:0}, // total minutes

//     // for pricing
//     slots:[slotSchema],
//     seatPrices:{
//         standard:{type:Number, default:0},
//     recliner:{type:Number, default:0}
//     },
//     auditorium:{type:String, required:true, default:"Audi 1"}, // audi selection

//     // people details
//     cast:[personSchema],
//     directors:[personSchema],
//     producers:[personSchema],

//     story:{type:String, required:true},
//     latesTrailerSchema:latesTrailerSchema
// },
// {
//     timestamps:true
// })

// const Movie = mongoose.model.Movie || mongoose.model("Movie",movieSchema)
// module.export = Movie

//
// const mongoose = require("mongoose");

// const personSchema = new mongoose.Schema(
//   {
//     name: { type: String, required: true, trim: true },
//     role: { type: String, trim: true },
//     file: { type: String },
//   },
//   { _id: false }
// );

// const slotSchema = new mongoose.Schema(
//   {
//     date: { type: String },
//     time: { type: String },
//     ampm: { type: String, enum: ["AM", "PM"], default: "AM" },
//   },
//   { _id: false }
// );

// const latestTrailerSchema = new mongoose.Schema(
//   {
//     title: { type: String, required: true },
//     genres: [{ type: String }],
//     duration: {
//       hours: { type: Number, default: 0 },
//       minutes: { type: Number, default: 0 },
//     },
//     year: { type: Number },
//     description: { type: String, required: true },
//     thumbnail: { type: String, required: true },
//     videoId: { type: String, required: true },

//     directors: [personSchema],
//     producers: [personSchema],
//     singers: [personSchema],
//   },
//   { _id: false }
// );

// const movieSchema = new mongoose.Schema(
//   {
//     type: {
//       type: String,
//       enum: ["normal", "featured", "releaseSoon", "latestTrailers"],
//       default: "normal",
//     },

//     movieName: { type: String, required: true, trim: true },
//     categories: [{ type: String }],
//     poster: { type: String, required: true },
//     trailerUrl: { type: String, required: true },
//     videoUrl: { type: String, required: true },

//     rating: { type: Number, default: 0 },
//     duration: { type: Number, default: 0 },

//     slots: [slotSchema],

//     seatPrices: {
//       standard: { type: Number, default: 0 },
//       recliner: { type: Number, default: 0 },
//     },

//     auditorium: { type: String, default: "Audi 1" },

//     cast: [personSchema],
//     directors: [personSchema],
//     producers: [personSchema],

//     story: { type: String, required: true },

//     latestTrailer: latestTrailerSchema,
//   },
//   { timestamps: true }
// );

// const Movie = mongoose.models.Movie || mongoose.model("Movie", movieSchema);
// module.exports = Movie;


const mongoose = require("mongoose");

// ---------- Person ----------
const personSchema = new mongoose.Schema(
  {
    name: { type: String, default: "" },
    role: { type: String, default: "" },
    file: { type: String, default: null },
  },
  { _id: false }
);

// ---------- Slot ----------
const slotSchema = new mongoose.Schema(
  {
    date: { type: String, default: "" },
    time: { type: String, default: "" },
    ampm: { type: String, enum: ["AM", "PM"], default: "AM" },
  },
  { _id: false }
);

// ---------- Latest Trailer ----------
const latestTrailerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    genres: [String],
    duration: {
      hours: { type: Number, default: 0 },
      minutes: { type: Number, default: 0 },
    },
    year: Number,
    description: { type: String, required: true },
    thumbnail: { type: String, required: true },
    videoId: { type: String, required: true },

    directors: [personSchema],
    producers: [personSchema],
    singers: [personSchema],
  },
  { _id: false }
);

// ---------- Movie ----------
const movieSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["normal", "featured", "releaseSoon", "latestTrailers"],
      default: "normal",
    },

    movieName: { type: String, required: true },
    categories: [String],

    poster: { type: String, required: true },
    trailerUrl: { type: String, required: true },
    videoUrl: { type: String, required: true },

    rating: { type: Number, default: 0 },
    duration: { type: Number, default: 0 },

    slots: [slotSchema],

    seatPrices: {
      standard: { type: Number, default: 0 },
      recliner: { type: Number, default: 0 },
    },

    auditorium: { type: String, default: "Audi 1" },

    cast: [personSchema],
    directors: [personSchema],
    producers: [personSchema],

    story: { type: String, required: true },

    latestTrailer: latestTrailerSchema,
  },
  { timestamps: true }
);

// ---------- Model Export ----------
const Movie = mongoose.models.Movie || mongoose.model("Movie", movieSchema);
module.exports = Movie;

