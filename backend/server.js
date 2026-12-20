
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const orderSchema = new mongoose.Schema({
    customer: String,
    phone: String,
    address: String,
    items: Array,
    total: Number,
    date: {
        type: Date,
        default: Date.now
    }
});

const Order = mongoose.model("Order", orderSchema);

app.get("/", (req, res) => {
    res.send("Welcome to Celestine Skincare Store!");
});

app.post("/api/orders", async (req, res) => {
    try {
        const order = new Order(req.body);
        await order.save();

        res.status(201).json({
            message: "Order placed successfully!",
            order
        });

    } catch (error) {
        console.log("Order Error:", error.message);

        res.status(500).json({
            message: "Unable to place order"
        });
    }
});

async function startServer() {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 10000
        });

        console.log("MongoDB Connected Successfully");

        app.listen(process.env.PORT || 5000, () => {
            console.log("Server running on port 5000");
        });

    } catch (error) {
        console.log("MongoDB Connection Failed!");
        console.log("Error:", error.message);
    }
}

startServer();
