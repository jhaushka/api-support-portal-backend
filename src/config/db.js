//This file is only for connecting MongoDB.
//Because DB connection is a separate concern from app routes and server booting
// ( It turns on your backend, connects databases, and gets everything ready to handle users).

const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;