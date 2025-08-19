import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Analytics from './Analytics';
import { Task, Week } from '../types';

// Convert week numbers to strings for consistency
const weekTitles: Record<string, string> = {
  '1': "🚀 Getting Started with Python & Math",
  '2': "📊 Core ML Concepts",
  '3': "🤖 ML Algorithms",
  '4': "🏗️ ML Projects",
  '5': "🧠 Deep Learning Basics"
};

// Helper function to get current week's start date
const getStartOfWeek = (weekOffset = 0) => {
  const now = new Date();
  const day = now.getUTCDay();
  const diff = now.getUTCDate() - day + (day === 0 ? -6 : 1) + (weekOffset * 7);
  const startOfWeek = new Date(now.setUTCDate(diff));
  startOfWeek.setUTCHours(0, 0, 0, 0);
  return startOfWeek.toISOString();
};

// Generate initial weeks data
const initialWeeks: Week[] = [
  { id: '1', title: weekTitles['1'], startDate: getStartOfWeek(0) },
  { id: '2', title: weekTitles['2'], startDate: getStartOfWeek(1) },
  { id: '3', title: weekTitles['3'], startDate: getStartOfWeek(2) },
  { id: '4', title: weekTitles['4'], startDate: getStartOfWeek(3) },
  { id: '5', title: weekTitles['5'], startDate: getStartOfWeek(4) },
];

const MLTracker = () => {
  // Initialize tasks with proper types and string weekIds
  const initialTasks: Task[] = [
    // Week 1 - Python & Math
    { id: '1', text: "Learn Python basics (loops, functions, OOP)", completed: false, weekId: '1', createdAt: new Date().toISOString() },
    { id: '2', text: "Practice NumPy & Pandas", completed: false, weekId: '1', createdAt: new Date().toISOString() },
    { id: '3', text: "Revise Linear Algebra (vectors, matrices)", completed: false, weekId: '1', createdAt: new Date().toISOString() },
    { id: '4', text: "Learn Probability & Statistics basics", completed: false, weekId: '1', createdAt: new Date().toISOString() },
    // Week 2 - Core ML Concepts
    { id: '5', text: "Understand Supervised vs Unsupervised ML", completed: false, weekId: '2', createdAt: new Date().toISOString() },
    { id: '6', text: "Learn Train/Test split & evaluation metrics", completed: false, weekId: '2', createdAt: new Date().toISOString() },
    { id: '7', text: "Practice Confusion Matrix, Precision, Recall, F1-score", completed: false, weekId: '2', createdAt: new Date().toISOString() },
    // Week 3 - Algorithms
    { id: '8', text: "Implement Linear Regression", completed: false, weekId: '3', createdAt: new Date().toISOString() },
    { id: '9', text: "Implement Logistic Regression", completed: false, weekId: '3', createdAt: new Date().toISOString() },
    { id: '10', text: "Learn Decision Trees & Random Forest", completed: false, weekId: '3', createdAt: new Date().toISOString() },
    { id: '11', text: "Try K-Means Clustering", completed: false, weekId: '3', createdAt: new Date().toISOString() },
    { id: '12', text: "Explore PCA for Dimensionality Reduction", completed: false, weekId: '3', createdAt: new Date().toISOString() },
    // Week 4 - Projects
    { id: '13', text: "Build House Price Prediction model", completed: false, weekId: '4', createdAt: new Date().toISOString() },
    { id: '14', text: "Build Spam vs. Ham Classifier", completed: false, weekId: '4', createdAt: new Date().toISOString() },
    { id: '15', text: "Do Customer Segmentation project", completed: false, weekId: '4', createdAt: new Date().toISOString() },
    // Week 5 - Deep Learning Basics
    { id: '16', text: "Learn Neural Network fundamentals", completed: false, weekId: '5', createdAt: new Date().toISOString() },
    { id: '17', text: "Build MNIST Digit Classifier", completed: false, weekId: '5', createdAt: new Date().toISOString() },
    { id: '18', text: "Do Sentiment Analysis on text data", completed: false, weekId: '5', createdAt: new Date().toISOString() },
  ];

  const [tasks, setTasks] = useState<Task[]>(() => {
    const savedTasks = localStorage.getItem('ml-tracker-tasks');
    return savedTasks ? JSON.parse(savedTasks) : initialTasks;
  });
  
  const [weeks, setWeeks] = useState<Week[]>(() => {
    const savedWeeks = localStorage.getItem('ml-tracker-weeks');
    return savedWeeks ? JSON.parse(savedWeeks) : initialWeeks;
  });
  
  const [newTask, setNewTask] = useState("");
  const [activeWeek, setActiveWeek] = useState<string | 'all'>('1');
  const [newWeekNumber, setNewWeekNumber] = useState("");
  const [newWeekTitle, setNewWeekTitle] = useState("");
  const [showAddWeekForm, setShowAddWeekForm] = useState(false);
  const [editingWeek, setEditingWeek] = useState<string | null>(null);
  const [editedWeekTitle, setEditedWeekTitle] = useState("");

  // Get all weeks from the weeks state
  const allWeeks = [...weeks].sort((a, b) => 
    new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  ).map(week => week.id);
  
  // Get the highest week number for the "Add Week" form
  const maxWeek = allWeeks.length > 0 
    ? Math.max(...allWeeks.map(Number)) 
    : 1;
  
  // Save tasks and weeks to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('ml-tracker-tasks', JSON.stringify(tasks));
  }, [tasks]);
  
  // Load weeks from localStorage on initial render
  useEffect(() => {
    const savedWeeks = localStorage.getItem('ml-tracker-weeks');
    if (savedWeeks) {
      setWeeks(JSON.parse(savedWeeks));
    } else {
      // Initialize with default weeks if none exist
      setWeeks(initialWeeks);
      localStorage.setItem('ml-tracker-weeks', JSON.stringify(initialWeeks));
    }
  }, []);

  // Filter tasks based on active week
  const filteredTasks = activeWeek === 'all' 
    ? tasks 
    : tasks.filter(task => task.weekId === activeWeek);

  // Toggle task completion
  const toggleTask = (taskId: string) => {
    setTasks(tasks.map(task => 
      task.id === taskId 
        ? { 
            ...task, 
            completed: !task.completed,
            updatedAt: new Date().toISOString() 
          } 
        : task
    ));
  };

  // Add new task
  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim() || activeWeek === 'all') return;
    
    const newTaskObj: Task = {
      id: Date.now().toString(),
      text: newTask.trim(),
      completed: false,
      weekId: activeWeek,
      createdAt: new Date().toISOString()
    };
    
    setTasks([...tasks, newTaskObj]);
    setNewTask("");
  };

  // Delete task
  const deleteTask = (taskId: string) => {
    setTasks(tasks.filter(task => task.id !== taskId));
  };

  // Add new week
  const addWeek = (e: React.FormEvent) => {
    e.preventDefault();
    const weekNum = newWeekNumber;
    if (!weekNum) return;
    
    const newWeek: Week = {
      id: weekNum,
      title: newWeekTitle || `Week ${weekNum}`,
      startDate: getStartOfWeek(parseInt(weekNum) - 1) // Offset by 1 to match week numbers
    };
    
    const updatedWeeks = [...weeks, newWeek];
    setWeeks(updatedWeeks);
    weekTitles[weekNum] = newWeekTitle || `Week ${weekNum}`;
    setShowAddWeekForm(false);
    setNewWeekNumber("");
    setNewWeekTitle("");
    setActiveWeek(weekNum);
    
    // Save weeks to localStorage
    localStorage.setItem('ml-tracker-weeks', JSON.stringify(updatedWeeks));
  };

  // Start editing week title
  const startEditingWeek = (weekId: string) => {
    setEditingWeek(weekId);
    const week = weeks.find(w => w.id === weekId);
    setEditedWeekTitle(week?.title || `Week ${weekId}`);
  };

  // Save edited week title
  const saveWeekTitle = (weekId: string) => {
    if (editedWeekTitle.trim()) {
      const updatedWeeks = weeks.map(week => 
        week.id === weekId 
          ? { ...week, title: editedWeekTitle.trim() } 
          : week
      );
      setWeeks(updatedWeeks);
      weekTitles[weekId] = editedWeekTitle.trim();
      localStorage.setItem('ml-tracker-weeks', JSON.stringify(updatedWeeks));
    }
    setEditingWeek(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 mb-2">
            ML Learning Tracker
          </h1>
          <p className="text-gray-600">Track your machine learning journey, one task at a time</p>
          
          {/* Analytics Component */}
          <div className="mt-6">
            <Analytics 
              weeks={weeks} 
              tasks={tasks} 
              currentWeekId={activeWeek !== 'all' ? activeWeek : null} 
            />
          </div>
        </motion.header>

        {/* Week Navigation */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setActiveWeek('all')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeWeek === 'all' 
                ? 'bg-blue-600 text-white' 
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            All Weeks
          </button>
          
          {allWeeks.map(week => (
            <button
              key={week}
              onClick={() => setActiveWeek(week)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                activeWeek === week
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {editingWeek === week ? (
                <input
                  type="text"
                  value={editedWeekTitle}
                  onChange={(e) => setEditedWeekTitle(e.target.value)}
                  onBlur={() => saveWeekTitle(week)}
                  onKeyDown={(e) => e.key === 'Enter' && saveWeekTitle(week)}
                  className="text-gray-800 bg-transparent border-b border-blue-500 outline-none"
                  autoFocus
                />
              ) : (
                <div className="flex items-center gap-2">
                  <span>{weekTitles[week] || `Week ${week}`}</span>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      startEditingWeek(week);
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✏️
                  </button>
                </div>
              )}
            </button>
          ))}
          
          <button
            onClick={() => setShowAddWeekForm(!showAddWeekForm)}
            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            {showAddWeekForm ? 'Cancel' : '+ Add Week'}
          </button>
        </div>

        {/* Add Week Form */}
        {showAddWeekForm && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-6 bg-white p-4 rounded-lg shadow-md overflow-hidden"
          >
            <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Week</h3>
            <form onSubmit={addWeek} className="space-y-4">
              <div>
                <label htmlFor="weekNumber" className="block text-sm font-medium text-gray-700 mb-1">
                  Week Number
                </label>
                <input
                  type="number"
                  id="weekNumber"
                  value={newWeekNumber}
                  onChange={(e) => setNewWeekNumber(e.target.value)}
                  min={maxWeek + 1}
                  placeholder={`Next week is ${maxWeek + 1}`}
                  className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              <div>
                <label htmlFor="weekTitle" className="block text-sm font-medium text-gray-700 mb-1">
                  Week Title (Optional)
                </label>
                <input
                  type="text"
                  id="weekTitle"
                  value={newWeekTitle}
                  onChange={(e) => setNewWeekTitle(e.target.value)}
                  placeholder="E.g., Advanced Deep Learning"
                  className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddWeekForm(false);
                    setNewWeekNumber('');
                    setNewWeekTitle('');
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Add Week
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Add Task Form */}
        <form onSubmit={addTask} className="mb-8">
          <div className="flex gap-2">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Add a new task..."
              className="flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button 
              type="submit" 
              className="px-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add
            </button>
          </div>
        </form>

        {/* Tasks List */}
        <div className="space-y-4">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No tasks found. Add a new task to get started!
            </div>
          ) : (
            <AnimatePresence>
              {filteredTasks.map((task) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                      className="mt-1 h-5 w-5 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <div className="ml-3 flex-1">
                      <p 
                        className={`text-gray-800 ${task.completed ? 'line-through text-gray-400' : ''}`}
                      >
                        {task.text}
                      </p>
                      <div className="mt-1 flex items-center text-sm text-gray-500">
                        <span>Week {task.weekId}</span>
                        {weekTitles[task.weekId] && (
                          <span className="mx-2">•</span>
                        )}
                        <span className="text-blue-600">
                          {weekTitles[task.weekId] || ''}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors p-1"
                      title="Delete task"
                    >
                      🗑️
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
};

export default MLTracker;
