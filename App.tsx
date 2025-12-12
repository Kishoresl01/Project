import React, { useState, useCallback, useEffect } from 'react';
import { Plus, Sparkles, ListTodo, Calendar, X, Check } from 'lucide-react';
import { Task, FilterType } from './types';
import { TaskItem } from './components/TaskItem';
import { Button } from './components/Button';
import { generateTasksFromGoal } from './services/gemini';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState<FilterType>(FilterType.ALL);
  const [isAiMode, setIsAiMode] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Load tasks from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('tasks');
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse tasks", e);
      }
    }
  }, []);

  // Save tasks to local storage whenever they change
  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = useCallback((text: string) => {
    if (!text.trim()) return;
    const newTask: Task = {
      id: crypto.randomUUID(),
      text: text.trim(),
      completed: false,
      createdAt: Date.now(),
    };
    setTasks(prev => [newTask, ...prev]);
  }, []);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addTask(inputValue);
    setInputValue('');
  };

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setIsGenerating(true);
    try {
      const suggestedTasks = await generateTasksFromGoal(inputValue);
      suggestedTasks.forEach(taskText => addTask(taskText));
      setInputValue('');
      setIsAiMode(false); // Switch back to normal mode after success
    } catch (error) {
      console.error("Error generating tasks", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const clearCompleted = () => {
    setTasks(prev => prev.filter(t => !t.completed));
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === FilterType.ACTIVE) return !task.completed;
    if (filter === FilterType.COMPLETED) return task.completed;
    return true;
  });

  const activeCount = tasks.filter(t => !t.completed).length;

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        
        {/* Header */}
        <div className="mb-8 text-center sm:text-left sm:flex sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center justify-center sm:justify-start gap-3">
              <ListTodo className="text-indigo-600" size={32} />
              TaskFlow
            </h1>
            <p className="mt-2 text-slate-600">
              Stay organized, focused, and get more done.
            </p>
          </div>
          <div className="mt-4 sm:mt-0 text-sm font-medium text-slate-500 flex items-center gap-2 justify-center sm:justify-end bg-white px-4 py-2 rounded-full shadow-sm border border-slate-200">
            <Calendar size={16} />
            {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
          </div>
        </div>

        {/* Input Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setIsAiMode(false)}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${!isAiMode ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              Add Task
            </button>
            <button
              onClick={() => setIsAiMode(true)}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 ${isAiMode ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <Sparkles size={16} />
              AI Assistant
            </button>
          </div>

          <form onSubmit={isAiMode ? handleAiSubmit : handleManualSubmit} className="relative">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={isAiMode ? "e.g., 'Plan a trip to Paris' (AI will break this down)" : "Add a new task..."}
              className="w-full pl-4 pr-14 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              disabled={isGenerating}
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isGenerating}
              className="absolute right-2 top-2 bottom-2 aspect-square bg-indigo-600 text-white rounded-lg flex items-center justify-center hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors"
            >
              {isAiMode ? <Sparkles size={20} /> : <Plus size={24} />}
            </button>
          </form>
          {isAiMode && (
            <p className="mt-2 text-xs text-slate-500 ml-1">
              * Powered by Gemini 2.5 Flash to automatically suggest actionable sub-tasks.
            </p>
          )}
        </div>

        {/* Filters & Actions */}
        {tasks.length > 0 && (
          <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
            <div className="flex p-1 bg-white rounded-lg border border-slate-200 shadow-sm">
              {[FilterType.ALL, FilterType.ACTIVE, FilterType.COMPLETED].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-1.5 text-sm font-medium rounded-md capitalize transition-all ${
                    filter === f 
                      ? 'bg-slate-800 text-white shadow-sm' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {f.toLowerCase()}
                </button>
              ))}
            </div>
            
            <div className="flex items-center gap-4 text-sm text-slate-500">
              <span>{activeCount} items left</span>
              {tasks.some(t => t.completed) && (
                <button 
                  onClick={clearCompleted}
                  className="hover:text-red-600 transition-colors"
                >
                  Clear completed
                </button>
              )}
            </div>
          </div>
        )}

        {/* Task List */}
        <div className="space-y-1">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-12 px-4">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                {filter === FilterType.COMPLETED ? <Check size={32} /> : <ListTodo size={32} />}
              </div>
              <p className="text-slate-500 font-medium">
                {filter === FilterType.COMPLETED 
                  ? "No completed tasks yet" 
                  : filter === FilterType.ACTIVE 
                    ? "No active tasks!" 
                    : "Your list is empty"}
              </p>
              <p className="text-slate-400 text-sm mt-1">
                {filter === FilterType.ALL && "Add a task manually or ask AI to help you get started."}
              </p>
            </div>
          ) : (
            filteredTasks.map(task => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onDelete={deleteTask}
              />
            ))
          )}
        </div>

      </div>
    </div>
  );
};

export default App;