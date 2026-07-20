// Creates JWT token.
// It is primarily used for User Authentication (verifying who you are) &
// Authorization (verifying what you are allowed to access) across web applications, APIs, and microservices

const jwt = require("jsonwebtoken");

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

module.exports = generateToken;