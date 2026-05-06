const Validator = require("fastest-validator");
const v = new Validator();
const { Item, Loan, Return } = require("../models");
const { response } = require("../helpers/response.formatter");
const { where } = require("sequelize");
const { Op } = require("sequelize");

module.exports = {
  createLoan: async (req, res) => {
    try {
      const { item_id, name, total_item, date } = req.body;

      const schema = {
        item_id: { type: "number", positive: true, integer: true },
        total_item: { type: "number", positive: true, integer: true },
        name: { type: "string", min: 3 },
        date: { type: "date" },
      };

      const data = {
        item_id: Number(item_id), // string jadi number
        total_item: Number(total_item),
        name: name,
        date: new Date(date), // string jadi date
      };

      const validate = v.validate(data, schema);
      if (validate.length > 0) {
        return res.status(400).json(response(400, "Validasi Error", validate));
      }

      // ambil data item sesuai item_id, pastikan id ada di table items
      const item = await Item.findByPk(item_id);
      if (!item) {
        return res
          .status(400)
          .json(
            response(400, "Data item not found. please check [item_id] value"),
          );
      }

      // memastikan data total_item yang di pinjam kurang dari stok. tidak boleh pinjam lebih dari stok yang ada
      if (data.total_item > item.stock) {
        return res
          .status(400)
          .json(
            response(400, `Stock not available. Available only ${item.stock}`),
          );
      }

      const loan = await Loan.create(data);
      // update stok di item, kurangi jumlah pinjam
      const updateStock = await Item.update(
        {
          stock: item.stock - data.total_item,
        },
        {
          where: { id: item_id },
        },
      );
      // ambil data loan dan relasi item
      const loanWithItem = await Loan.findByPk(loan.id, { include: Item }); // include : ambil relasi model yang disebutkan
      // output berupa data peminjaman
      return res.status(201).json(response(201, "created", loanWithItem));
    } catch (error) {
      return res.status(500).json(response(500, "Server Error", error.message));
    }
  },

  getLoans: async (req, res) => {
    try {
      const { page, limit } = req.query;
      // page : ammbil data di halaman ke berapa, limit : munculin data berapa
      // offset : mnentukan data yang di muncul an mulai dari berapa
      const offset = Number(page - 1) * Number(limit);
      // contoh : page 1 : 1-1 = 0 : limit nya 10 : 0 * 10 = 0 jadi offset 0 data nya dari mulai 1, halaman ke 1 data nya 10
      // contoh : page 2 : 2-1 = 1 : limit nya 10 : 1 * 10 = 10 jadi offset nya 10 data nya mulai dari 11, halaman ke 2 data nya 11 - 20
      // count: ambil semua jumlah data, rows: ambil data
      const { count, rows } = await Loan.findAndCountAll({
        offset: Number(offset),
        limit: Number(limit),
        include: [Item, Return], // mengambil lebih dari satu relasi, dari naam model
      });
      const formatPagination = {
        data: rows, // data yang di munculkan
        limit: limit,
        rows: Number(offset) + 1 + "-" + (Number(offset) + rows.length), // munculin angka baris data 1-20 atau 21-30 sesuai yang di ambil
        total: count, // jumlah data keseluruhan
        page: page, // sedang di halaman ke berapa
      };
      return res.status(200).json(response(200, "success", formatPagination));
    } catch (error) {
      return res.status(500).json(response(500, "Server Error", error.message));
    }
  },
};
