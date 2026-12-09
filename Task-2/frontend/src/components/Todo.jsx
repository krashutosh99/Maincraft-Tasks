import { useEffect, useState } from "react";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL;

const Todo = () => {

  const [tasks, setTasks] = useState([]);
  const [todoText, setTodoText] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // [1.] Function to get all added tasks
  const fetchTasks = async () => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/tasks`);
      setTasks(data.tasks);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Could not load tasks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // State updates happen after the request resolves, not synchronously in the effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTasks();
  }, []);

  const completedCount = tasks.filter((task) => task.completed).length;

  // [2.] Function to handle add todo text 
  const handleAddTodo = async (event) => {
    event.preventDefault();
    const todo = todoText.trim();
    if (!todo || todo.length > 150) 
      return;
    setErrorMessage("");
    try {
      const { data } = await axios.post(`${API_BASE_URL}/add`, { todo });
      setTasks((current) => [data.newTask, ...current]);
      setTodoText("");
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Could not add the task");
    }
  };

  // [3.] Function to handle 'complete' toggle for tasks
  const handleToggleTodo = async (taskId) => {
    setErrorMessage("");
    try {
      const { data } = await axios.put(`${API_BASE_URL}/tasks/${taskId}`);
      setTasks((current) =>
        current.map((task) => (task._id === taskId ? data.task : task)),
      );
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Could not update the task.");
    }
  };

  // [4.] Function to handle the deletion of a todo
  const handleDeleteTodo = async (taskId) => {
    setErrorMessage("");
    try {
      await axios.delete(`${API_BASE_URL}/tasks/${taskId}`);
      setTasks((current) => current.filter((task) => task._id !== taskId));
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Could not delete the task.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-2xl">
        {/* [1.] Heading - Todo Application + Sub Text */}
        <header className="mb-8 text-center">
          <h1 className="font-exo-2 text-3xl font-bold tracking-tight text-indigo-800 sm:text-5xl"> Todo Application </h1>
          <p className="mt-3 flex items-center justify-center gap-3 font-mono text-xs font-semibold uppercase 
            tracking-[0.18em] text-violet-700">
            <span className="h-px w-6 bg-violet-300" aria-hidden="true" /> 
              Plan || Focus || Finish
            <span className="h-px w-6 bg-violet-300" aria-hidden="true" />
          </p>
        </header>
        <section className="rounded-xl border border-slate-200 bg-white p-10 shadow-lg shadow-slate-200/70">
          {/* [2.] Form for Todo Input & Button */}
          <form onSubmit={handleAddTodo}>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input id="new-todo" type="text" value={todoText} placeholder="Add a task" maxLength={150} 
                onChange={(event) => setTodoText(event.target.value)} aria-label="New task" 
                className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 
                focus:ring-2 focus:ring-indigo-100"
              />
              <button type="submit" className="rounded-lg bg-indigo-600 px-5 py-2 font-semibold text-white cursor-pointer">
                Add
              </button>
            </div>
          </form>
          
          {/* [3.] Handling Error Text Display */}
          {errorMessage && ( <p className="mt-4 text-sm text-rose-700" role="alert"> {errorMessage} </p> )}
          
          {/* [4.] Handling Loading Text Display */}
          {loading && ( <p className="mt-5 text-md text-slate-500"> Loading tasks. . . . . . . . . . </p> )}

          {/* [5.] Showing 'Added Tasks' & 'Delete' Button */}
          {tasks.length > 0 && (
            <div className="mt-5 space-y-3" role="list">
              {tasks.map((task) => (
                <div key={task._id} role="listitem" className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
                  <input type="checkbox" checked={task.completed} onChange={() => void handleToggleTodo(task._id)}
                    aria-label={`Mark "${task.todo}" as ${task.completed ? "incomplete" : "complete"}`}
                    className="h-5 w-5 shrink-0 appearance-none rounded-full border border-slate-400 bg-white 
                    checked:border-emerald-500 checked:bg-emerald-500 focus-visible:outline-2 
                    focus-visible:outline-offset-2 focus-visible:outline-emerald-600 cursor-pointer"
                  />

                  <span className={`min-w-0 flex-1 wrap-break-word 
                    ${task.completed ? "text-slate-400 line-through font-semibold" : "text-slate-800 font-semibold"}`}>
                    {task.todo}
                  </span>

                  <button type="button" onClick={() => void handleDeleteTodo(task._id)} aria-label={`Delete "${task.todo}"`}
                    className="rounded-md bg-rose-50 px-3 py-1.5 text-sm font-medium text-rose-700 transition 
                    hover:bg-rose-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 
                    focus-visible:outline-rose-600 cursor-pointer">
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* [6.] In case of noLoading, errorMessage & noTasks added */}
          {!loading && !errorMessage && tasks.length === 0 && ( 
            <p className="mt-5 text-xl text-slate-500"> No tasks added yet . . . . . . . . . . . . . </p>
          )}
          
          {/* [7.] Displaying Total - Tasks + Completed (tasks) */}
          <div className="mt-5 flex justify-center gap-5 border-t border-slate-200 pt-4 text-center text-lg font-semibold 
            text-slate-700 sm:text-xl">
            <span> Tasks : {tasks.length} </span>
            <span> Completed : {completedCount} </span>
          </div>

        </section>
      </div>
    </main>
  )
}

export default Todo;