const express = require("express");
const {
  createInvoice,
  getInvoices,
  getInvoiceById
} = require("../controllers/invoiceController");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.route("/")
  .get(getInvoices)
  .post(createInvoice);

router.get("/:id", getInvoiceById);

module.exports = router;
