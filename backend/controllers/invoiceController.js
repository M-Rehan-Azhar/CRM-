const Customer = require("../models/Customer");
const Invoice = require("../models/Invoice");

const createInvoice = async (req, res) => {
  try {
    const { customer, serviceName, serviceDescription, amount, date, summary } = req.body;

    if (!customer || !serviceName || amount === undefined) {
      return res.status(400).json({ message: "Customer, service name, and amount are required." });
    }

    const selectedCustomer = await Customer.findById(customer);
    if (!selectedCustomer) {
      return res.status(404).json({ message: "Selected customer was not found." });
    }

    const invoice = await Invoice.create({
      customer,
      serviceName,
      serviceDescription,
      amount,
      date: date || new Date(),
      summary
    });

    const populatedInvoice = await invoice.populate("customer");
    res.status(201).json(populatedInvoice);
  } catch (error) {
    res.status(400).json({ message: error.message || "Failed to create invoice." });
  }
};

const getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find()
      .populate("customer")
      .sort({ createdAt: -1 });

    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch invoices." });
  }
};

const getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id).populate("customer");

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found." });
    }

    res.json(invoice);
  } catch (error) {
    res.status(400).json({ message: "Invalid invoice id." });
  }
};

module.exports = {
  createInvoice,
  getInvoices,
  getInvoiceById
};
