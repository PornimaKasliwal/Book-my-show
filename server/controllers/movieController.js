// const mongoose = require ("mongoose")
// const Movie = require ("../models/movieModel")
// const path = require("path")
// const fs = require ("fs")

// const API_BASE = 'http://localhost:5000'

// // --------------------small helpers ----------------------------*/
// // Builds a full upload URL from a filename or returns null if invalid
// const getUploadUrl = (val)=>{
//     if(!val) return null;
//     if(typeof val === "string" && /^(http?:\/\/)/.test(val))return val;
//     const cleaned = String(val).replace(/^upload\//, "");
//     if(!cleaned) return null;
//     return `${API_BASE}/uploads/${cleaned}`
// }

// // Extracts the filename from a URL or upload path 
//  const extractFilenameFromURL =(u)=>{
//     if(!u || typeof u !=="string") return null;
//     const parts = u.split("/uploads");
//     if(parts[1]) return parts [1];
//     if(u.startsWith("uploads/")) return u.replace(/^uploads\//,"")
//        return /^[^\/]+\.[a-zA-Z0-9]+$/.test(u) ? u : null
//  }

// //   Delete a file from the upload folder if it exists
// const tryUnlinkUploadUrl = (urlOrFilename) =>{
//     const fn = extractFilenameFromURL(urlOrFilename)
//     if(!fn) return 
//     const filepath = Path2D.join (process.cwd(),"uploads", fn);
//     fs.unlink(filepath,(err)=>{
//         if(err) console.warn("Failed to unlink file", filepath, err ?.message || err);
        
//     })
// }

// //  Safely parses JSON and returns null on failure
//  const safeParseJSON =(v)=>{
//     if(!v) return null;
//     if(typeof v === "object") return v;
//     try{return JSON.parse(v);}
//     catch{return null}
//  }

// //  Normalizes a person file value to a simple filename
//  const normalizeLatestPersonFileName = (value) =>{
//     if(!value) return null ;
//     if(typeof value === "string"){
//         const fn = extractFilenameFromURL(value);
//         return fn || value
//     }
//     if(typeof value ==="object"){
//         const candidate = value.filename || value. path || value.file || value.image || value.preview || null ;
//         return candidate ? normalizeLatestPersonFileName(candidate) : null;
//     }
//     return null
//  }

// // Converts a person object into a {name, role, preview}  format
// const personToPreview =(p) =>{
//     if(!p) return{name:"", role:"", preview:nulls};
//     const candidate = p.preview || p.file || p.image || p.url || null;
//     return {name:p.name ||  "", role:p.role || "", preview :candidate ? getUploadUrl (candidate):null}
// }

// //-------------------------Shared transformers-------------------//
//  const buildLatestTrailerPeople = (arr=[])=>
//  (arr || []).map((p)=>({
//     name:(p && p.name) || "",
// role:(p && p.role) ||"",
// file:normalizeLatestPersonFileName (p && (p.file || p.preview || p.url || p.image))
//  }))

//  const enrichLatestTrailerForOutput = (lt={})=>{
//     const copy = {...lt};
//     copy. thumbnail = copy.thumbnail ? getUploadUrl (copy.thumbnail) : copy.thumbnail || null ;
//     const mapPerson = (p) =>{
//          const c = {...(p || {})};
//          c.preview = c.file ? getUploadUrl (c.file) : (c.preview ? getUploadUrl(c.preview) :null)
//          c.name = c.name || "";
//          c.role = c.role || ""
//          return c
//     }
//     copy.directors = (copy.directors || []).map(mapPerson)
//     copy.producers = (copy.producers || []).map(mapPerson)
//     copy.singers = (copy.singers || []).map(mapPerson)
//     return copy
//  } 
//   const normalizeItemForOutput =(it = {}) =>{
//     const obj = {...it};
//     obj.thumbnail= it.latestTrailer?.thumbnail ?getUploadUrl(it.latestTrailer.thumbnail) : (it.poster ? getUploadUrl(it.poster) : null)
//     obj.trailerUrl = it.trailerUrl || (it.latestTrailer ?.url || it.latestTrailer ?.videoId) || null;

//     if(it.type ==="latestTrailers" && it.latestTrailer){
//         const lt = it.latestTrailer;
//         obj.genres = obj.genres || lt.genres || [];
//         obj.year = obj.year || lt.year || null;
//         obj.rating = obj.rating || link.rating || null;
//         obj.duration = obj.duration || lt.duration || null;
//         obj.description = obj.description || lt.description || lt.excerpt || "";
//     }
//      obj.cast = (it.cast || []).map(personToPreview);
//      obj.directors = (it.directors ||[]).map(personToPreview);
//      obj.producers = (it.producers ||[]).map(personToPreview)

//      if(it.latestTrailer) obj.latestTrailer = enrichLatestTrailerForOutput(it.latestTrailer);

//     //   NEW:include auditorium in normalized output (keep null if not present)
//     obj.auditorium = it.auditorium || null;

//     return obj
//   }

//   //    CREATE A Movie
//   export async function createMovie(req, res){
//   try {
//     const body = req.body;
  
//     const posterUrl = req.files?.poster?.[0]?.filename ? getUploadUrl(req.files.poster[0].filename) : (body.poster || null);
//       const trailerUrl = req.files?.trailerUrl?.[0]?.filename ? getUploadUrl(req.files.trailerUrl[0].filename) : (body.trailerUrl || null);
//       const videoUrl = req.files?.videoUrl?.[0]?.filename ? getUploadUrl(req.files.videoUrl[0].filename) : (body.videoUrl || null);
  
//       const categories = safeParseJSON(body.categories) || (body.categories ? String(body.categories).split(",").map(s => s.trim()).filter(Boolean) : []);
//       const slots = safeParseJSON(body.slots) || [];
//       const seatPrices = safeParseJSON(body.seatPrices) || { standard: Number(body.standard || 0), recliner: Number(body.recliner || 0) };
  
//       const cast = safeParseJSON(body.cast) || [];
//       const directors = safeParseJSON(body.directors) || [];
//       const producers = safeParseJSON(body.producers) || [];
  
//       const attachFiles = (filesArrName, targetArr, toFilename = (f) => getUploadUrl(f)) => {
//         if (!req.files?.[filesArrName]) return;
//         req.files[filesArrName].forEach((file, idx) => {
//           if (targetArr[idx]) targetArr[idx].file = toFilename(file.filename);
//           else targetArr[idx] = { name: "", file: toFilename(file.filename) };
//         });
//       };
//       attachFiles("castFiles", cast);
//       attachFiles("directorFiles", directors);
//       attachFiles("producerFiles", producers);
  
//       // latest trailer
//       const latestTrailerBody = safeParseJSON(body.latestTrailer) || {};
//       if (req.files?.ltThumbnail?.[0]?.filename) latestTrailerBody.thumbnail = req.files.ltThumbnail[0].filename;
//       else if (body.ltThumbnail) {
//         const fn = extractFilenameFromUrl(body.ltThumbnail);
//         latestTrailerBody.thumbnail = fn ? fn : body.ltThumbnail;
//       }
//       if (body.ltVideoUrl) latestTrailerBody.videoId = body.ltVideoUrl;
//       if (body.ltUrl) latestTrailerBody.url = body.ltUrl;
//       if (body.ltTitle) latestTrailerBody.title = body.ltTitle;
  
//       latestTrailerBody.directors = latestTrailerBody.directors || [];
//       latestTrailerBody.producers = latestTrailerBody.producers || [];
//       latestTrailerBody.singers = latestTrailerBody.singers || [];
  
//       const attachLtFiles = (fieldName, arrName) => {
//         if (!req.files?.[fieldName]) return;
//         req.files[fieldName].forEach((file, idx) => {
//           const filename = file.filename;
//           if (latestTrailerBody[arrName][idx]) latestTrailerBody[arrName][idx].file = filename;
//           else latestTrailerBody[arrName][idx] = { name: "", file: filename };
//         });
//       };
//       attachLtFiles("ltDirectorFiles", "directors");
//       attachLtFiles("ltProducerFiles", "producers");
//       attachLtFiles("ltSingerFiles", "singers");
  
//       latestTrailerBody.directors = buildLatestTrailerPeople(latestTrailerBody.directors);
//       latestTrailerBody.producers = buildLatestTrailerPeople(latestTrailerBody.producers);
//       latestTrailerBody.singers = buildLatestTrailerPeople(latestTrailerBody.singers);
  
//       const auditoriumValue = (typeof body.auditorium === "string" && body.auditorium.trim()) ? String(body.auditorium).trim() : "Audi 1";
  
//       const doc = new Movie({
//         _id: new mongoose.Types.ObjectId(),
//         type: body.type || "normal",
//         movieName: body.movieName || body.title || "",
//         categories,
//         poster: posterUrl,
//         trailerUrl,
//         videoUrl,
//         rating: Number(body.rating) || 0,
//         duration: Number(body.duration) || 0,
//         slots,
//         seatPrices,
//         cast,
//         directors,
//         producers,
//         story: body.story || "",
//         latestTrailer: latestTrailerBody,
//         auditorium: auditoriumValue,
//       });
//    const saved = await doc.save()
//    return res.status(201).json({
//     success:true,
//     message:"Movie Created Successfully .",
//     data:saved
//    })
//   }
//   catch (err){
//     console.error("CreateMovie Error", err);
//     return res.status(500).json({
//       success:false,
//       message:'Server Error'
//     })
    
//   }
//  }

// //  GET MOVIES (ALL)
// export async function getMovies(req,res) {
//   try {
//     const {category, type, sort='-createAt', page = 1 , limit = 12, search, latestTrailer}= req.query;
//     let filter = {};
//     if (typeof category === "string" && category.trim()) filter.categories = { $in: [category.trim()] };
//     if (typeof type === "string" && type.trim()) filter.type = type.trim();
//     if (typeof search === "string" && search.trim()) {
//       const q = search.trim();
//       filter.$or = [
//         { movieName: { $regex: q, $options: "i" } },
//         { "latestTrailer.title": { $regex: q, $options: "i" } },
//         { story: { $regex: q, $options: "i" } },
//       ];
//     }
//     if(latestTrailer && String(latestTrailer).toLowerCase()!== 'false'){
//       filter = Object.keys(filter).length === 0 ? {
//         type:'latestTrailers'
//       }:{
//         $and:[filter, {type:'latestTrailers'}]
//       }
//     }

//  const pg = Math.max(1, parseInt(page, 10) || 1);
//     const lim = Math.min(200, parseInt(limit, 10) || 12);
//     const skip = (pg - 1) * lim;

//     const total = await Movie.countDocuments(filter); // Total number of movies
//     const items = await Movie.find(filter).sort(sort).skip(skip).limit(lim).lean();

//     const normalized = (items || []).map(normalizeItemForOutput)
//     return res.json({
//       success :true,
//       total,
//       page:pg,
//       limit:lim,
//       items:normalized
//     })
    
//   } catch (error) {
//     console.error("Getmovies Error :", err);
//     return res. status(500).json({
//       success:false,
//       message:"Server Error"
//     })
    
//   }
// }

// // GET A MOVIE USING ID
//  export async function getMovieById(req,res) {
//   try {
//      const {id} = req.params;
//      if(!id) return res.status(400).json({
//       success:false,
//       message:"ID is required ."
//      })

//       const item = await Movie.findById(id).lean();
//       if(!item) return res.status(404).json({
//         success:false,
//         message:"Movie not found"
//       });

//        const obj = normalizeItemForOutput(item);
//         if (item.type === "latestTrailers" && item.latestTrailer) {
//       const lt = item.latestTrailer;
//       obj.genres = obj.genres || lt.genres || [];
//       obj.year = obj.year || lt.year || null;
//       obj.rating = obj.rating || lt.rating || null;
//       obj.duration = obj.duration || lt.duration || null;
//       obj.description = obj.description || lt.description || lt.excerpt || obj.description || "";
//     }
//      return res.json({success:true, item:obj})

//    } catch (error) {
//     console.error("GetmoviesById Error :", err);
//     return res. status(500).json({
//       success:false,
//       message:"Server Error"
//     })
    
//   }
//  }

//   //  DELETE A MOVIE AND UNLINK THE IMG
//  export async function deleteMovie(req,res) {
//   try {
//     const {id} = req.params;
//      if(!id) return res.status(400).json({
//       success:false,
//       message:"ID is required ."
//      })

//       const m = await Movie.findById(id).lean();
//       if(!m) return res.status(404).json({
//         success:false,
//         message:"Movie not found"
//       })

//       // unlink main assets
//       if(m.poster) tryUnlinkUploadUrl(m.poster);
//       if(m.latestTrailer && m.latestTrailer.thumbnail) tryUnlinkUploadUrl(m.latestTrailer.thumbnail)

//         // unlink person files
//     [(m.cast || []), (m.directors || []), (m.producers || [])].forEach(arr =>
//       arr.forEach(p => { if (p && p.file) tryUnlinkUploadUrl(p.file); })
//     );

//     if (m.latestTrailer) {
//       ([...(m.latestTrailer.directors || []), ...(m.latestTrailer.producers || []), ...(m.latestTrailer.singers || [])])
//         .forEach(p => { if (p && p.file) tryUnlinkUploadUrl(p.file); });
//     }
//     await Movie.findByIdAndDelete(id);
//     return res.json({
//       success:true,
//       message:"Movie Deleted ."
//     })
//  } catch (error) {
//     console.error("DeleteMovie Error :", err);
//     return res. status(500).json({
//       success:false,
//       message:"Server Error"
//     })
    
//   }
//  }
  
//   export default {createMovie, getMovies, getMovieById, deleteMovie}

const mongoose = require("mongoose");
const Movie = require("../models/movieModel");
const fs = require("fs");
const path = require("path");
const asyncHandler = require("express-async-handler");

const API_BASE = "http://localhost:5000";

// --- helpers ---
const getUploadUrl = (val) => {
  if (!val) return null;
  if (/^https?:\/\//.test(val)) return val;
  return `${API_BASE}/uploads/${val}`;
};

const safeParseJSON = (v) => {
  if (!v) return null;
  if (typeof v === "object") return v;
  try { return JSON.parse(v); } catch { return null; }
};

const tryUnlinkUploadUrl = (filename) => {
  if (!filename) return;
  const filepath = path.join(process.cwd(), "uploads", filename);
  fs.unlink(filepath, () => {});
};

// normalize person object
const personToPreview = (p = {}) => ({
  name: p.name || "",
  role: p.role || "",
  preview: p.file ? getUploadUrl(p.file) : null,
});

// normalize movie output
const normalizeItemForOutput = (it = {}) => {
  const obj = { ...it };
  obj.poster = it.poster ? getUploadUrl(it.poster) : null;
  obj.videoUrl = it.videoUrl || null;
  obj.trailerUrl = it.trailerUrl || null;
  obj.cast = (it.cast || []).map(personToPreview);
  obj.directors = (it.directors || []).map(personToPreview);
  obj.producers = (it.producers || []).map(personToPreview);
  if (it.latestTrailer) {
    const lt = { ...it.latestTrailer };
    lt.thumbnail = lt.thumbnail ? getUploadUrl(lt.thumbnail) : null;
    lt.directors = (lt.directors || []).map(personToPreview);
    lt.producers = (lt.producers || []).map(personToPreview);
    lt.singers = (lt.singers || []).map(personToPreview);
    obj.latestTrailer = lt;
  }
  return obj;
};

// --- CONTROLLERS ---
const createMovie = asyncHandler(async (req, res) => {
  const body = req.body;

  // setup latestTrailer safely
  let latestTrailer = safeParseJSON(body.latestTrailer) || {};
  latestTrailer.title = latestTrailer.title || body.ltTitle || "Untitled Trailer";
  latestTrailer.videoId = latestTrailer.videoId || body.ltVideoUrl || "no-video";
  latestTrailer.description = latestTrailer.description || body.ltDescription || "No description";
  if (req.files?.ltThumbnail?.[0]?.filename) latestTrailer.thumbnail = req.files.ltThumbnail[0].filename;
  if (!latestTrailer.thumbnail) latestTrailer.thumbnail = "no-thumbnail.png";
  latestTrailer.directors = latestTrailer.directors || [];
  latestTrailer.producers = latestTrailer.producers || [];
  latestTrailer.singers = latestTrailer.singers || [];

  const movie = new Movie({
    type: body.type || "normal",
    movieName: body.movieName || "",
    categories: safeParseJSON(body.categories) || (body.categories ? body.categories.split(",").map(c => c.trim()) : []),
    poster: req.files?.poster?.[0]?.filename || body.poster || null,
    trailerUrl: req.files?.trailerUrl?.[0]?.filename || body.trailerUrl || null,
    videoUrl: req.files?.videoUrl?.[0]?.filename || body.videoUrl || null,
    rating: Number(body.rating) || 0,
    duration: Number(body.duration) || 0,
    slots: safeParseJSON(body.slots) || [],
    seatPrices: safeParseJSON(body.seatPrices) || { standard: Number(body.standard || 0), recliner: Number(body.recliner || 0) },
    cast: safeParseJSON(body.cast) || [],
    directors: safeParseJSON(body.directors) || [],
    producers: safeParseJSON(body.producers) || [],
    story: body.story || "",
    latestTrailer,
    auditorium: body.auditorium || "Audi 1",
  });

  const saved = await movie.save();
  res.status(201).json({ success: true, message: "Movie created successfully", data: saved });
});

const getMovies = asyncHandler(async (req, res) => {
  const { category, type, search, page = 1, limit = 12 } = req.query;
  let filter = {};
  if (category) filter.categories = { $in: [category] };
  if (type) filter.type = type;
  if (search) filter.$or = [{ movieName: { $regex: search, $options: "i" } }, { story: { $regex: search, $options: "i" } }];

  const items = await Movie.find(filter).skip((page - 1) * limit).limit(Number(limit)).lean();
  res.json(items.map(normalizeItemForOutput));
});

const getMovieById = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id).lean();
  if (!movie) return res.status(404).json({ success: false, message: "Movie not found" });
  res.json(normalizeItemForOutput(movie));
});

const deleteMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) return res.status(404).json({ success: false, message: "Movie not found" });
  if (movie.poster) tryUnlinkUploadUrl(movie.poster);
  if (movie.latestTrailer?.thumbnail) tryUnlinkUploadUrl(movie.latestTrailer.thumbnail);
  await movie.deleteOne();
  res.json({ success: true, message: "Movie deleted successfully" });
});

module.exports = { createMovie, getMovies, getMovieById, deleteMovie };
