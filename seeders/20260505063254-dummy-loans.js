"use strict";
const { Item } = require("../models");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // ambil data item semua, untuk akses id nya buat FK item_id
    const items = await Item.findAll();
    // loop sebanyak 20 data
    let dummyData = [];
    for (let index = 1; index <= 20; index++) {
      // mengambil secara acak id dari data item
      const itemId = items[Math.floor(Math.random() * items.length)];
      // math.random : menghasil kan angka 0-1 termasuk desimal, items.length : hitung jumlah item. contoh hasil random 0.5, lengthh items nya 3
      // 0.5 * 3 = 1.5 : kemudian di math.floor di ambil angka sebelum koma = 1, jadi item_id atau 0.9 * 3 = 2.7 jadi item_id nya 2 atau 1*3 = 3, jadi item_id nya 3
      let data = {
        item_id: itemId.id, // itemId isi nya full data item yang di index nya 0-2
        name: `Peminjam ke-${index}`,
        total_item: 1,
        date: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      dummyData.push(data); // simpan data ke array
    }
    //  array di insert
    await queryInterface.bulkInsert('Loans', dummyData);
  },

  async down(queryInterface, Sequelize) {
    // kosongkan data
    await queryInterface.bulkDelete('Loans', null, {});
  },
};
