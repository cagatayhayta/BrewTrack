const express = require("express");
const Sale = require("../models/Sale");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const range = Number(req.query.range);
    const { startDate, endDate } = req.query;

    let firstDate;
    let lastDate;

    // Kullanıcı iki tarih seçtiyse o özel aralığı kullanıyoruz
    if (startDate && endDate) {
      if (startDate > endDate) {
        return res.status(400).json({
          message: "Start date cannot be after end date.",
        });
      }

      firstDate = startDate;
      lastDate = endDate;
    } else {
      // Ödevdeki zorunlu 3 / 6 / 12 ay seçenekleri
      if (![3, 6, 12].includes(range)) {
        return res.status(400).json({
          message: "Range must be 3, 6 or 12 months.",
        });
      }

      const start = new Date();
      start.setMonth(start.getMonth() - range);

      firstDate = start.toISOString().slice(0, 10);
      lastDate = new Date().toISOString().slice(0, 10);
    }

    const sales = await Sale.find({
      date: {
        $gte: firstDate,
        $lte: lastDate,
      },
    }).sort({ date: 1 });

    const totalsByDrink = {};

    sales.forEach((sale) => {
      sale.items.forEach((item) => {
        if (!totalsByDrink[item.drinkName]) {
          totalsByDrink[item.drinkName] = 0;
        }

        totalsByDrink[item.drinkName] += item.quantity;
      });
    });

    const totals = Object.entries(totalsByDrink).map(([drinkName, quantity]) => {
      return { drinkName, quantity };
    });

    res.json({
      range: startDate ? "custom" : range,
      startDate: firstDate,
      endDate: lastDate,
      sales,
      totals,
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not get analytics.",
    });
  }
});

module.exports = router;