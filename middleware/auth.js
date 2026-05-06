const { auth_secret } = require("../config/base.config");
const jwt = require("jsonwebtoken");
const { response } = require("../helpers/response.formatter");

module.exports = {
  //  next: parameter, untuk melanjutkan req, klo udah di cek middleware nya melanjutkan ke controller  pake next
  checkToken: async (req, res, next) => {
    // token ambil dari header
    const token = req.header("authorization");
    if (!token) {
      // 401 : error untuk pengguna yang belum login
      return res
        .status(401)
        .json(response(401, "unauthorized", " Please login and try again"));
    }
    try {
      // cek token aktif atau engga ( belom expired)
      const check = jwt.verify(token, auth_secret);
      // karena nanti pengguna perlu data identitas penguna ( userId atau yang alin ), panggil payload yang di kirim jwt.sign() di logincontroller. data payload tersimpan di const check (hasil veryfy)
      req.user = check;
      // next(); lanjutkan proses routing yang di minta
      next();
    } catch (error) {
      // jika terjadi error, ini hubunagan nya denga token. jadi kasih 401, logi lagi
      return res
        .status(401)
        .json(response(401, "unauthorized", " Please login and try again"));
    }
  },
};
