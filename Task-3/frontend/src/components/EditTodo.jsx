import { useState } from "react";
import axios from "axios";

const EditTodo = ( { task, apiBaseUrl, onUpdated, onError } ) => {

  const [isEditing, setIsEditing] = useState(false);
  const [todoText, setTodoText] = useState(task.todo);
  const [isSaving, setIsSaving] = useState(false);

  const handleEditTodo = async (event) => {
    event.preventDefault();
    const todo = todoText.trim();
    if (!todo || todo.length > 150) {
      onError(!todo ? "Todo text cannot be empty" : "Todo text cannot exceed 150 characters");
      return;
    }
    
    onError("");
    setIsSaving(true);
    try {
      const { data } = await axios.put(`${apiBaseUrl}/update/${task._id}`, { todo });
      onUpdated(data.task);
      setIsEditing(false);
    } catch (error) {
      onError(error.response?.data?.message || "Couldn't able to edit the task.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setTodoText(task.todo);
    setIsEditing(false);
    onError("");
  };

  if (isEditing) {
    return (
      <form onSubmit = {handleEditTodo} className="flex min-w-0 flex-1 gap-2">
        <input type="text" value={todoText} onChange={(event) => setTodoText(event.target.value)} maxLength={150}
         aria-label={`Edit "${task.todo}"`} className="min-w-0 flex-1 rounded-md border border-slate-300 px-2 py-1 text-sm 
         outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" autoFocus
        />

        <button type="submit" disabled={isSaving} className="rounded-md bg-indigo-50 px-3 py-1.5 text-sm font-medium 
         text-indigo-700 transition hover:bg-indigo-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60
         cursor-pointer">
         Save
        </button>

        <button type="button" onClick={handleCancel} disabled={isSaving} className="rounded-md bg-slate-100 px-3 py-1.5 
         text-sm font-medium text-slate-700 transition hover:bg-slate-600 hover:text-white disabled:cursor-not-allowed 
         disabled:opacity-60 cursor-pointer">
         Cancel
        </button>
      </form>
    )
  }

  return (
    <button type="button" onClick={() => setIsEditing(true)} aria-label={`Edit "${task.todo}"`} className="rounded-md bg-indigo-50 
     px-3 py-1.5 text-sm font-medium text-indigo-800 transition hover:bg-indigo-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 cursor-pointer">
     Edit
    </button>
  )
}

export default EditTodo;