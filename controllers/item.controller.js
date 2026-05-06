const Validator = require("fastest-validator");
const v = new Validator();

const { Item } = require("../models");
const { response } = require("../helpers/response.formatter");
const { where } = require("sequelize");
const { Op, or } = require("sequelize");
const fs = require("fs"); // file system, melakuakn sesuai yang berhhuubngan dengan lokasi file
const path = require("path");

module.exports = {
  createItem: async (req, res) => {
    try {
      // ambil inputan (payload)
      const { name, stock } = req.body;
      const { image } = req.file;

      // validasi
      const schema = {
        name: { type: "string", min: 3 },
        stock: { type: "number", positive: true, integer: true },
      };

      // menyiapkan data yang akan di validasi
      const data = {
        name: name, // fieldDatabase : namaDariReq
        stock: Number(stock), // karena req.body json berupa string, jadi stock di ubah ke tipe data number pake Number
      };
      const validate = v.validate(data, schema);
      if (validate.length > 0) {
        // jika hasil validate ada error
        return res.status(400).json(response(400, "Validasi Error", validate));
      }

      if (!req.file) {
        return res
          .status(400)
          .json(response(400, "Validasi Error", "Image Not Found"));
      }

      // proses menyimpan data
      const item = await Item.create({
        name: data.name, // ambil dari object data yang divalidasi
        stock: data.stock,
        image: req.file.filename, // ambil filename hasil dari middleware
      });
      return res.status(201).json(response(201, "created", item));
    } catch (error) {
      // penanganan err kodingan di try
      // res : parameter func unutk memberikan response(hasil)
      return res.status(500).json(response(500, "Server Error", error.message));
    }
  },

  getItem: async (req, res) => {
    try {
      // req.query : ambil params di postman / ambil data acuan untuk search/sort
      // sortby = mengurutkan sesuai field apa
      // order : ASC/DESC, opsi pengurutan
      const { name, sortBy, order, page, limit } = req.query;
      const offset = (Number(page) - 1) * Number(limit);

      const { count, rows } = await Item.findAndCountAll({
        where: name
          ? {
              name: {
                [Op.like]: `%${name}%`,
              },
            }
          : {},
        // kalau di params postman ada sortby dan order, jalanin peng  urutan, klo gad apake default, misal sortby 'stock' order 'descr
        order: sortBy && order ? [[sortBy, order]] : [],
        // dari berdasarkan field name di db dari name req.query
        offset: Number(offset),
        limit: Number(limit),
      });
      const formatPagination = {
        data: rows, // data yang di munculkan
        limit: limit,
        rows: Number(offset) + 1 + "-" + (Number(offset) + rows.length), // munculin angka baris data 1-20 atau 21-30 sesuai yang di ambil
        total: count, // jumlah data keseluruhan
        page: page, // sedang di halaman ke berapa
      };
      return res.status(200).json(response(200, "success", formatPagination));
      // return res.status(200).json(response(200, "success", items));
    } catch (error) {
      return res.status(500).json(response(500, "server error", error.message));
    }
  },

  showItem: async (req, res) => {
    try {
      // req.params : mencari berdasarkan primary key (id)
      const { id } = req.params;
      // findbyPk : mencari berdasarkan primay key (id)
      const item = await Item.findByPk(id);
      // jika ada yang di cari tidak ada di db, artinya anga id nya salah
      if (!item) {
        return res.status(400).json(response(400, "Data [id] not found"));
      }
      return res.status(200).json(response(200, "success", item));
    } catch (error) {
      return res.status(500).json(response(500, "Server Error", error.message));
    }
  },

  updateItem: async (req, res) => {
    try {
      const { id } = req.params;
      const { name, stock } = req.body;
      const { image } = req.file;

      // validasi
      const schema = {
        name: { type: "string", min: 3 },
        stock: { type: "number", positive: true, integer: true },
      };

      // menyiapkan data yang akan di validasi
      const data = {
        name: name, // fieldDatabase : namaDariReq
        stock: Number(stock), // karena req.body json berupa string, jadi stock di ubah ke tipe data number pake Number
      };
      const validate = v.validate(data, schema);
      if (validate.length > 0) {
        // jika hasil validate ada error
        return res.status(400).json(response(400, "Validasi Error", validate));
      }

      // stock tidak boleh kurang dari stock sebelum nya
      const item = await Item.findByPk(id); // ambil data sebelum nya, bandingkan stok sebelum nya dan stok yang di input
      if (!item) {
        return res
          .status(400)
          .json(response(400, "validasi error", "data not found"));
      }

      if (req.file) {
        // karna image uda di ganti jadi link di getter model, jadi ambil yang aslinya pake getDataVvalue
        const imageName = item.getDataValue("image");
        // cari image ke folder uploads
        const filePath = path.join(__dirname, "../uploads", imageName);
        // cek jika file ada di folder tersebut
        if (fs.existsSync(filePath)) {
          // hapus file
          fs.unlinkSync(filePath);
        }
      }

      const updateProcess = await Item.update(
        {
          name: data.name,
          stock: data.stock,
          // jika ada file baru, ambil filename baru, jika gada ambil data asli tanpa link (nama gambar sebelum nya)
          image: req.file ? req.file.filename : item.getDataValue("image"),
        },
        {
          where: { id: id },
        },
      );

      const newItem = await Item.findByPk(id); // untuk di munculkan
      return res.status(200).json(response(200, "success", newItem));
    } catch (error) {
      return res.status(500).json(response(500, "server error", error.message));
    }
  },

  deleteItem: async (req, res) => {
    try {
      const { id } = req.params;

      //ambil data item untuk diambil gambar dan dihapus
      const item = await Item.findByPk(id);
      const imageName = item.getDataValue("image");
      const filePath = path.join(__dirname, "../uploads", imageName);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      const deleteProcess = await Item.destroy({
        where: { id: id },
      });
      return res.status(200).json(response(200, "deleted"));
    } catch (error) {
      return res.status(500).json(response(500, "server error", error.message));
    }
  },
};
