import mongoose from "mongoose";
import Product from "../models/ProductSchema.js";
import { ProductLists as ProductsData } from './data.js';

const mongo_url = 'mongodb://127.0.0.1:27017/products';
async function main () {
  await mongoose.connect(mongo_url);
}

main().then(() => { 
  console.log("Connected to MongoDB Successfully !"); 
}).catch((error) => {
  console.log("Error Connecting to Database :", error.message); 
})

const InitDatabase = async () => {
  await Product.deleteMany({});
  await Product.insertMany(ProductsData);
  console.log("Data initialized to DB !");
}

InitDatabase();