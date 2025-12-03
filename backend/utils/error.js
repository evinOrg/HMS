export const errorHandler = (statusCode, message) => {
  const error = new Error()

  error.statusCode = statusCode
  error.message = message

  return error
}

export const successResponse = (res, message, data = null, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  })
}

export const errorResponse = (res, message, statusCode = 500, data = null) => {
  return res.status(statusCode).json({
    success: false,
    message,
    data,
  })
}
