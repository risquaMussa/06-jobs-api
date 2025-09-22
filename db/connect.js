// const mongoose = require("mongoose");

// const connectDB = (url) => {
//   return mongoose.connect(url, {
//     useNewUrlParser: true,
//     useCreateIndex: true,
//     useFindAndModify: false,
//     useUnifiedTopology: true,
//   });
// };

// module.exports = connectDB;
const mongoose = require("mongoose");

module.exports = (url) => {
  // console.log(
  //   "connectDB() using",
  //   url.startsWith("mongodb+srv://") ? "SRV" : "LEGACY",
  //   "URI"
  // );
  return mongoose.connect(url); // no extra options on Mongoose 6/7
};
