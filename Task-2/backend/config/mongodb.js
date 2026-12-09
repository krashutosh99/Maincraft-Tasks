import mongoose from "mongoose";
import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("MONGODB_URI is not set !");
    }
    const connectToMongoDB = await mongoose.connect(uri, { dbName: "todoTasks" });
    console.log(`Connected To MongoDB Successfully : ${connectToMongoDB.connection.host}`);
  } 
  catch (error) {
    console.error(`Error connecting to MongoDB : ${error.message}`);
    process.exit(1); // Exit process with failure
  }
};

export default connectDB;