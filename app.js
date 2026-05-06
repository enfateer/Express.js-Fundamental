const express = require("express");
const app = express();
const port = 3000;

const db = require("./models");
const methodOverride = require("method-override");
const itemRoutes = require("./routes/item.routes");
// cek koneksi model - migration - proyek sequilize
const loanRoutes = require("./routes/loan.routes");
const loginRoutes = require("./routes/login.routes");
const { checkToken } = require("./middleware/auth");
db.sequelize
  .authenticate()
  .then(() => console.log("databse (model) terkoneksi"))
  .catch((error) => console.error(error));

// app.use : mendaftarkan routing atau config header lain, urutannya sbeleum app.get
app.use(express.json()); // meng iizn kan req.body format json
app.use(methodOverride("_method")); // menggunakan _method PUT PATCH DELETE
app.use("/uploads", express.static("uploads"));
app.use("/items", checkToken, itemRoutes); //mendaftarkan routes dab prefix nya
app.use("/loans", checkToken, loanRoutes);
app.use("/", loginRoutes);

app.get("/", (req, res) => {
  res.send("Hello");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
