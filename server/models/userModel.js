// const mongoose = require ("mongoose")

// const userSchema = new mongoose.Schema({
//     fullName:{type:String, required:true},
//     userName:{type:String, require:true},
//     email:{type:String, required:true, unique:true},
//     phone:{type:String, required:true},
//     birthDate:{type:Date, required:true},
//     password:{type:String, required:true}
// },{
//     timestamps:true
// })

// const User = mongoose.models.user || mongoose.model ('User',)
// export default User

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    userName: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    phone: {
      type: String,
      required: true,
    },
    birthDate: {
      type: Date,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent model overwrite error in dev
const User = mongoose.models.User || mongoose.model("User", userSchema);

module.exports = User;
