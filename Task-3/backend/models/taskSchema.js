import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  todo : {
    type: String,
    required: [true, "Todo text is required"],
    maxlength: [150, "Todo text cannot exceed 150 characters"],
    trim: true
  },

  completed: {
    type: Boolean,
    default: false,
  }
  
}, { timestamps: true } // adds createdAt & updatedAt automatically
);

const Task = mongoose.model("Task", taskSchema)
export default Task;