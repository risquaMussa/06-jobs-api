const { StatusCodes } = require("http-status-codes");

const errorHandlerMiddleware = (err, req, res, next) => {
  const customError = {
    statusCode: err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR,
    msg: err.message || "Something went wrong, try again later",
  };

  // -ValidationError (missing/invalid fields per schema)

  if (err.name === "ValidationError") {
    customError.msg = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
    customError.statusCode = StatusCodes.BAD_REQUEST; // 400
  }

  // -- Duplicate key (unique index; e.g., email)

  if (err.code && err.code === 11000) {
    const fields = Object.keys(err.keyValue).join(", ");
    customError.msg = `Duplicate value entered for ${fields} field, please choose another value`;
    customError.statusCode = StatusCodes.BAD_REQUEST; // 400
  }

  // ---CastError (invalid ObjectId)
  if (err.name === "CastError") {
    customError.msg = `No item found with id: ${err.value}`;
    customError.statusCode = StatusCodes.NOT_FOUND; // 404
  }

  return res.status(customError.statusCode).json({ msg: customError.msg });
};

module.exports = errorHandlerMiddleware;
