const express = require('express');
const app = express();
const cookieParser = require("cookie-parser")
const cors = require("cors");

// Middleware to parse JSON requests
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser())

app.use(cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true
}));

app.get("/",(req,res)=>{
    return res.send("Hello world")
})


app.use('/admin', require('../src/routes/owner.router'));
app.use('/adminPanel', require('./routes/admin-Panel.router'));
app.use('/order', require('./routes/order.router'));
app.use('/callback', require('./routes/Contact.router'));

module.exports = app
