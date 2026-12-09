import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import Product from './models/ProductSchema.js';

const app = express();
const port = 8090;
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// [1.] Database Connection
const mongo_url = 'mongodb://127.0.0.1:27017/products';
async function main () {
  await mongoose.connect(mongo_url);
};

main().then(() => { 
  console.log("Server Connected to DB Successfully !"); 
}).catch((error) => {
  console.log("Error Connecting to Database :", error); 
})

// [2.] Home Route
app.get("/", (req, res) => {
  res.send("<h2> Server Accessible To Home Route ! </h2>");
});

// [3.] [Show Route] : All Products
app.get("/products", async (req, res) => {
  try {
    const products = await Product.find({});
    //console.log("All Products", products);
    res.json({success: true, products});
  } 
  catch(err) {
    //console.log("Error Encountered :", err);
    res.json({success: false, message: err.message});
  }
});

// [4.] [CREATE] : Add a product
app.post("/products", async (req, res) => {
  try {
    const product = await Product.create(req.body ?? {});
    res.status(201).json({ success: true, product }); 
  } 
  catch (err) {
    //console.log("Error Creating Product:", err);
    const status = (err.name === "ValidationError") || (err.name === "CastError") ? 400 : 500;
    res.status(status).json({ success: false, message: err.message });
  }
});

// [5.] [READ] : Get one product's detail by MongoDB-ID
app.get("/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) { 
      return res.status(404).json({ success: false, message: "Product not found" }); 
    }
    res.json({success: true, product});
  }
  catch(err) {
    //console.log("Error Encountered :", err);
    res.json({success: false, message: err.message});
  }
});

// [6.] [UPDATE] : Update supplied product fields by MongoDB ID
app.put("/products/:id", async (req, res) => {
  try {
    const productId = req.params.id;
    const updates = req.body ?? {};
    const product = await Product.findByIdAndUpdate(productId, {$set : updates}, { new: true, runValidators: true });
    if (!product) { 
      return res.status(404).json({ success: false, message: "Product not found." }); 
    }
    res.json({ success: true, product });
  } 
  catch (err) {
    //console.log("Error Updating Product:", err);
    const status = (err.name === "ValidationError") || (err.name === "CastError") ? 400 : 500;
    res.status(status).json({ success: false, message: err.message });
  }
});

// [7.] [DELETE] : Remove a product by MongoDB ID
app.delete("/products/:id", async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) { 
      return res.status(404).json({ success: false, message: "Product not found" }); 
    }
    res.json({ success: true, product });
  } 
  catch (err) {
    //console.log("Error Deleting Product:", err);
    res.json({success: false, message: err.message});
  }
});

app.listen(port, () => {
  console.log(`Server is listening to port : ${port}`);
});