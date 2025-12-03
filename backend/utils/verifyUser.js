import { errorHandler } from "./error.js"
import jwt from "jsonwebtoken"

export const verifyToken = (req, res, next) => {
  // Try to get token from cookies first, then from Authorization header
  let token = req.cookies.access_token

  if (!token) {
    // Check Authorization header
    const authHeader = req.headers.authorization
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7) // Remove "Bearer " prefix
    }
  }

  if (!token) {
    return next(errorHandler(401, "Unauthorized"))
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return next(errorHandler(401, "Unauthorized"))
    }

    req.user = user

    next()
  })
}

export const adminOnly = (req, res, next) => {
  // Try to get token from cookies first, then from Authorization header
  let token = req.cookies.access_token

  if (!token) {
    // Check Authorization header
    const authHeader = req.headers.authorization
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7) // Remove "Bearer " prefix
    }
  }

  if (!token) {
    return next(errorHandler(401, "Unauthorized"))
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return next(errorHandler(401, "Unauthorized"))
    }

    req.user = user

    console.log(req.user)

    if (req.user && req.user.role === "admin") {
      next()
    } else {
      return next(errorHandler(403, "Access Denied, admin only!"))
    }
  })
}
