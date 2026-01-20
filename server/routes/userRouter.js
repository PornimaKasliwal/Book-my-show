const express = require("express")
const { registerUser, login } = require("../controllers/userController")

const router = require("express").Router()
.post("/register", registerUser)
.post("/login",login )

module.exports = router