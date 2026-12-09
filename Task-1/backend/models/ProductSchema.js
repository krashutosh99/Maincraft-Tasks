import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema({

  product_id: { type: Number, require: true },

  title: { type: String, require: true }, 

  description: {type: String, require: true },

  category: { type: String, require: true },

  price: { type: Number, require: true },

  discountPerentage: { type: Number, default: 8 },

  rating: { type: Number, default: 4.0 },

  stock: { type: Number, default: 20 },

  tags: { type: Array, require: true},

  images: { type: Array, require: true }

});

const Product = mongoose.model("Product", ProductSchema);
export default Product;