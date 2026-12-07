const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// ✅ Middlewares
app.use(cors());
app.use(express.json());

// ✅ Mongo URI
const MONGO_URI = process.env.MONGO_URI || "mongodb://mongo:27017/ecommerce";

// 🔌 Connect DB (better logging)
async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Mongo Connected");
  } catch (e) {
    console.error("❌ Mongo Error:", e.message);
    setTimeout(connectDB, 5000);
  }
}
connectDB();

// 📦 Schema + Model
const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true }
});

const Product = mongoose.model('Product', ProductSchema);

// 🟢 Root
app.get('/', (req, res) => {
  res.send("Backend running ✅");
});

// 🟢 Health check
app.get('/api', (req, res) => {
  res.send("Backend + Mongo Connected 🚀");
});

// 🔥 CREATE PRODUCT
app.post('/api/products', async (req, res) => {
  try {
    const { name, price } = req.body;

    // ✅ validation (important)
    if (!name || !price) {
      return res.status(400).json({ error: "Name and price required" });
    }

    const product = new Product({ name, price });
    const saved = await product.save();

    res.status(201).json(saved);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// 🔥 GET PRODUCTS
app.get('/api/products', async (req, res) => {
  try {
    const data = await Product.find();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🚀 Start server
app.listen(5000, () => console.log("🚀 Server running on port 5000"));