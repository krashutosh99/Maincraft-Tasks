import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import connectDB from './config/mongodb.js';
import Task from './models/taskSchema.js';
import mongoose from 'mongoose';

// [1.] App Configuration
const app = express();
const port = process.env.PORT || 8000;

// [2.] Middlewares
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// [3.] DB Connection 
connectDB();

// [4.] GET '/' : Home Route
app.get('/', (req, res) => {
  //console.log("New Request Received");
  res.send("<h2> Home Route Is Working !</h2>");
})

// [5.] POST '/add' : Add a new todo [CREATE]
app.post('/add', async (req, res) => {
  try {
    const todo = req.body?.todo;
    // to check todo is a string or not
    if (typeof todo !== 'string') {
      return res.status(400).json({ success: false, message: "Todo text must be a string !" });
    }

    // to check if a todo exists or if exists is it greater than 150 characters
    const normalizedTodo = todo.trim();
    if (!normalizedTodo || normalizedTodo.length > 150) {
      const message = !normalizedTodo ? 'Todo text cannot be empty' : 'Todo text cannot exceed 150 characters';
      return res.status(400).json({ success: false, message });
    }
    
    const newTask = await Task.create({ todo: normalizedTodo });  // creates & saves a newTask(todo)
    return res.status(201).json({ success: true, newTask });
  } catch (err) {
    console.error("Error adding new todo :", err);
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ success: false, message: err.message });
    }
    return res.status(500).json({ success: false, message: "Failed to add todo" });
  }
});

// [6.] GET '/tasks' : To get all added todos (newest first) [READ]
app.get('/tasks', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    //console.log("All Tasks :", tasks);
    return res.status(200).json({ success: true, tasks });
  } catch (err) {
    console.error("Error getting all tasks:", err.message);
    return res.status(500).json({ success: false, message: "Failed to fetch tasks" });
  }
});

// [7.] PUT '/tasks/:id' : Set the task's completed state [UPDATE 1]
app.put('/tasks/:id', async (req, res) => {
  try {
    const taskId = req.params.id;
    // checking if 'id' is valid or not 
    if (!mongoose.isValidObjectId(taskId)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }
    const task = await Task.findById(taskId);
    // If no task available for update
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }
    task.completed = !task.completed;
    await task.save();
    return res.status(200).json({ success: true, task });
  } catch (err) {
    console.error("Error updating task's completed toggle :", err.message);
    return res.status(500).json({ success: false, message: "Failed to update task" });
  }
});

// [8.] PUT '/update/:id' : Edit a todo's text [UPDATE 2]
app.put('/update/:id', async (req, res) => {
  try {
    const taskId = req.params.id;
    // Check for invalid 'MongoDB ID' validation
    if (!mongoose.isValidObjectId(taskId)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }

    const todo = req.body?.todo;
    // to check todo is a string or not
    if (typeof todo !== 'string') {
      return res.status(400).json({ success: false, message: "Todo text must be a string !" });
    }

    // to check if todo is empty or exceeds 150 characters
    const normalizedTodo = todo.trim();
    if (!normalizedTodo || normalizedTodo.length > 150) {
      const message = !normalizedTodo ? 'Todo text cannot be empty' : 'Todo text cannot exceed 150 characters';
      return res.status(400).json({ success: false, message });
    }

    const updatedTask = await Task.findByIdAndUpdate(taskId, { todo: normalizedTodo }, { new: true, runValidators: true });
    // If no task found for update
    if (!updatedTask) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }
    return res.status(200).json({ success: true, task: updatedTask });
  } catch (err) {
    console.error("Error editing todo text :", err.message);
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ success: false, message: err.message });
    }
    return res.status(500).json({ success: false, message: "Failed to update todo" });
  }
});

// [9.] '/delete/:id' : Delete a todo task [DELETE]
app.delete('/delete/:id', async (req, res) => {
  try {
    const taskId = req.params.id;
    // Check for invalid 'MongoDB ID' validation
    if (!mongoose.isValidObjectId(taskId)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }

    const deletedTask = await Task.findByIdAndDelete(taskId);
    // If no task available for deletion
    if (!deletedTask) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }
    return res.status(200).json({ success: true, task: deletedTask });
  } catch (err) {
    console.error("Error deleting task :", err.message);
    return res.status(500).json({ success: false, message: "Failed to delete task" });
  }
});

app.listen(port, () => { 
  console.log(`Server is listening to port : ${port}`); 
});