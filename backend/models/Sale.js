const mongoose = require("mongoose");

const saleItemSchema = new mongoose.Schema({
  drinkId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Drink",
    required: true,
  },
  drinkName: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
  },
});

const saleSchema = new mongoose.Schema(
  {
    // Tarihi YYYY-MM-DD olarak tutmak filtrelemeyi kolaylaştırıyor
    date: {
      type: String,
      required: true,
      unique: true,
    },
    items: [saleItemSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Sale", saleSchema);