const mongoose = require("mongoose");

const ingredientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  amount: {
    type: String,
    required: true,
    trim: true,
  },
});

const drinkSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ["Hot", "Cold"],
      required: true,
    },
    ingredients: [ingredientSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Drink", drinkSchema);