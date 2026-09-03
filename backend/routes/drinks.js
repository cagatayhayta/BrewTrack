const express = require("express");
const Drink = require("../models/Drink");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const drinks = await Drink.find().sort({ createdAt: -1 });
    res.json(drinks);
  } catch (error) {
    res.status(500).json({ message: "Could not get drinks." });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, category, ingredients } = req.body;

    if (!name || !category || !ingredients || ingredients.length === 0) {
      return res.status(400).json({
        message: "Please add a name, category and at least one ingredient.",
      });
    }

    const drink = await Drink.create({
      name,
      category,
      ingredients,
    });

    res.status(201).json(drink);
  } catch (error) {
    res.status(500).json({ message: "Could not create the drink." });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const updatedDrink = await Drink.findByIdAndUpdate(
      req.params.id,
      req.body,
      { returnDocument: "after", runValidators: true }
    );

    if (!updatedDrink) {
      return res.status(404).json({ message: "Drink not found." });
    }

    res.json(updatedDrink);
  } catch (error) {
    res.status(500).json({ message: "Could not update the drink." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deletedDrink = await Drink.findByIdAndDelete(req.params.id);

    if (!deletedDrink) {
      return res.status(404).json({ message: "Drink not found." });
    }

    res.json({ message: "Drink deleted." });
  } catch (error) {
    res.status(500).json({ message: "Could not delete the drink." });
  }
});

module.exports = router;