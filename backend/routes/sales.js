const express = require("express");
const Sale = require("../models/Sale");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const sales = await Sale.find().sort({ date: -1 });
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: "Could not get sales." });
  }
});

router.post("/", async (req, res) => {
  try {
    const { date, items } = req.body;

    if (!date || !items || items.length === 0) {
      return res.status(400).json({
        message: "Please add a date and at least one sales item.",
      });
    }

    // Aynı gün için tekrar kayıt girilirse yeni kayıt açmak yerine güncelliyoruz
    const sale = await Sale.findOneAndUpdate(
      { date },
      { date, items },
      { returnDocument: "after", upsert: true, runValidators: true }
    );

    res.json(sale);
  } catch (error) {
    res.status(500).json({ message: "Could not save sales." });
  }
});

module.exports = router;