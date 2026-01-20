// const  User = require ("../models/userModel")
// const  asyncHandler = require ('express-async-handler')
// const bcrypt = require ('bcryptjs')
// const jwt = require ("jsonwebtoken")

// // export const registerUser = asyncHandler(async (req, res) => {
  
// // });

// const TOKEN_EXPIRES_IN ="30d"
//  const emailIsValid = (e) => /\S+@\S+\.\S+/.test(String(e || ""));
//  const extractCleanPhone = (p) => String (p ||"").replace(/\D/g,"")
//  const mkToken = (payload)=> jwt.sign(payload,process.env.JWT_KEY,{expiresIn: TOKEN_EXPIRES_IN})

// export const registerUser = async(req,res)=>{
//     try {
//         const{fullName, userName, email,phone, birthDate, password}= req.body || {}

//         if(!fullName || !userName || !email || !phone || !birthDate || !password){
//  return res.status (400).json({success:false , message:"All fields are required ."})
//         }

//         if(typeof fullName !== 'string' || fullName.trim().length < 2)
//             return res.status(401).json({success:false, message:"Full name must be atleast 2 characters"})
           
//         if(typeof userName !== 'string' || userName.trim().length < 2)
//             return res.status(401).json({success:false, message:"Usere must be atleast 3 characters"})

//         if(!emailIsValid(email)){
//               return res.status(401).json({ message: "Invalid Email" })
//         }
//            const cleanedPhone = extractCleanPhone (phone);
//            if(cleanedPhone.length <6){
//             return res.status(401).json({success:false, message:"Phone number seems invalid"})
//            }

//            if(String(password).length <6){
//              return res.status(401).json({success:false, message:"Password must be atleast 6 characters long"})
//            }

//            const parsedBirth = new Date (birthDate)
//            if(Number.isNaN(parsedBirth.getTime())){
//             return res.status (401).json({
//                 success:false,
//                 message:"Birth date invalid"
//             })
//            }
 
//            const existingByEmail = await User.findOne({email:email.toLowerCase().trim()})
//            if(existingByEmail)return res.status (400).json({success:false, message:"Email already exists"})

//             const existingByUsername = await User.findOne ({userName:userName. trim( ).toLowerCase()})
//             if(existingByUsername) return res.status (401).json({
//                 success:false,
//                 message:"Username already is use"
//             })
//             // Hash the password
//             const saly = await bcrypt .getSalt(10);
//             const hashPassword = await bcrypt .hash(password, salt)

//             const newUser = await User.create({
//                 fullName:fullName.trim(),
//                 userName:userName.trim(),
//                 email:email.toLowerCase().trim(),
//                 phone:phone,
//                 birthDate:parsedBirth,
//                 password:hashPassword
//             })
// const token = mkToken ({id:newUser._id})

// const userToReturn ={
//     id:newUser._id,
//     fullName:newUser.fullName,
//     userName:newUser.userName,
//     email:userEmail.email,
//     birthDate:newUser.birthDate
// }
// return res.status(201).json({
//     success:true,
//     messaege:"User  registered successfully",
//     token,
//     user:userToReturn

// })

//     } catch (error) {
//        console.error('Register error', err);
//        if(err.code === 11000){ const dupKey = Object.keys(err.keyValue || {})[0]
//     return reg .status(400).json({
//         success:false,
//  messaege:`${dupKey} already exists`
//     })
//     }
//        return res.status (500).json({
//         success:false,
//         messae:"Server Error"
//        }) 
       
        
//     }
// }

const User = require("../models/userModel");
const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const TOKEN_EXPIRES_IN = "30d";

const emailIsValid = (e) => /\S+@\S+\.\S+/.test(String(e || ""));
const extractCleanPhone = (p) => String(p || "").replace(/\D/g, "");
const mkToken = (payload) => jwt.sign(payload, process.env.JWT_KEY, { expiresIn: TOKEN_EXPIRES_IN });

exports.registerUser = asyncHandler(async (req, res) => {
  const { fullName, userName, email, phone, birthDate, password } = req.body || {};

  // ---------- Validation ----------
  if (!fullName || !userName || !email || !phone || !birthDate || !password) {
    return res.status(400).json({ message: "All fields are required." });
  }

  if (typeof fullName !== "string" || fullName.trim().length < 2) {
    return res.status(400).json({ message: "Full name must be at least 2 characters" });
  }

  if (typeof userName !== "string" || userName.trim().length < 3) {
    return res.status(400).json({ message: "Username must be at least 3 characters" });
  }

  if (!emailIsValid(email)) {
    return res.status(400).json({ message: "Invalid Email" });
  }

  const cleanedPhone = extractCleanPhone(phone);
  if (cleanedPhone.length < 6) {
    return res.status(400).json({ message: "Phone number seems invalid" });
  }

  const parsedBirth = new Date(birthDate);
  if (Number.isNaN(parsedBirth.getTime())) {
    return res.status(400).json({ message: "Birth date invalid" });
  }

  // ---------- Check for duplicates ----------
  const existingByEmail = await User.findOne({ email: email.toLowerCase().trim() });
  if (existingByEmail) return res.status(400).json({ message: "Email already exists" });

  const existingByUsername = await User.findOne({ userName: userName.trim().toLowerCase() });
  if (existingByUsername) return res.status(400).json({ message: "Username already in use" });

  // ---------- Hash Password ----------
  const salt = await bcrypt.genSalt(10);
  const hashPassword = await bcrypt.hash(password, salt);

  // ---------- Create User ----------
  const newUser = await User.create({
    fullName: fullName.trim(),
    userName: userName.trim(),
    email: email.toLowerCase().trim(),
    phone: phone,
    birthDate: parsedBirth,
    password: hashPassword,
  });

  // ---------- Generate Token ----------
  const token = mkToken({ id: newUser._id });

  // ---------- Return User ----------
  const userToReturn = {
    id: newUser._id,
    fullName: newUser.fullName,
    userName: newUser.userName,
    email: newUser.email,
    birthDate: newUser.birthDate,
  };

  return res.status(201).json({
    message: "User registered successfully",
    token,
    user: userToReturn,
  });
});

//  LOGIN Function
//  export async function login(req,res) {
//   try {
//     const {email, password} = req.body || {}
//      if(!email || !password){
//       return res.status(400).json({
//         success:false,
//         message:"All field are required. "
//       })
//      } 
//      const user = await User.findOne({email})
//      if(!user) return res.status(401).json({
//       success:false,
//       message:"Invalid email or password"
//      })
//      const isMatch = await bcrypt.compare(password, user.password);
//      if(!isMatch) return res.status(401).json({
//       success:false,
//       message:"Invalid email or password"
//      })
//       const token = mkToken({id:user._id.toString()})
//       return res.status(200).json({
//         success:true,
//         message:"Login Successful !",
//         token,
//         user:{
//           id:user._id.toString(),
//           name:user.name,
//           email:user.email,
//         }
//       })
//   } catch (error) {
//     console.error("Login error", err);
//     return res.status(500).json({
//       success:false,
//       message:"Server Error"
//     })
    
//   }
//  }



// LOGIN Function
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  // ---------- Validation ----------
  if (!email || !password) {
    return res.status(400).json({
      message: "All fields are required.",
    });
  }

  // ---------- Check User ----------
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) {
    return res.status(401).json({
      message: "Invalid email or password",
    });
  }

  // ---------- Verify Password ----------
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({
      message: "Invalid email or password",
    });
  }

  // ---------- Generate Token ----------
  const token = mkToken({ id: user._id });

  // ---------- Return User ----------
  const userToReturn = {
    id: user._id,
    fullName: user.fullName,
    userName: user.userName,
    email: user.email,
    birthDate: user.birthDate,
  };

  return res.status(200).json({
    message: "Login successful",
    token,
    user: userToReturn,
  });
});
