import mongoose from "mongoose";
import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("MONGODB_URI is not set !");
    }
    const connectToMongoDB = await mongoose.connect(uri, { dbName: "todoTasks2" });
    console.log(`Connected to MongoDB Successfully : ${connectToMongoDB.connection.host}`);
  } 
  catch (error) {
    console.error(`Error Connecting to MongoDB : ${error.message}`);
    process.exit(1); // Exit process with failure
  }
};

export default connectDB;