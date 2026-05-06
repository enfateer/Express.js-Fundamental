const express = require('express')
const router = express.Router()
const upload = require('../middleware/upload')
const loanController = require('../controllers/loan.controller')
const returnController = require('../controllers/return.controller')

// karena post dan put/patch sudah terikat dengan middleware upload. jadi tidak ada gambar upload di post di tambahkan tapi kosong : none
router.post('/', upload.none(), loanController.createLoan)
router.get('/', loanController.getLoans)
router.post('/:id/return', upload.none(), returnController.createReturn);

module.exports = router