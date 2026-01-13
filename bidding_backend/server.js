require('dotenv').config();
const uploadRoutes = require("./routes/upload") ;
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
// const fs = require("fs");
const path = require("path");
const app = express();


// const bidUploadPath = path.join(__dirname, "uploads/bids");
// if (!fs.existsSync(bidUploadPath)) {
//   fs.mkdirSync(bidUploadPath, { recursive: true });
// }
// allow frontend origin from env or default to localhost:5173 (vite)
const FRONTEND = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
app.use(cors({ origin: FRONTEND }));


app.use("/uploads", express.static (path.join ( __dirname, "uploads" )));

connectDB(process.env.MONGO_URI);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/upload", uploadRoutes);
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/bids', require('./routes/bids'));

app.listen(process.env.PORT, () => console.log(`Server running on ${process.env.PORT}`));
