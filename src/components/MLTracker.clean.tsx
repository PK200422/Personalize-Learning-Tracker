import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import LearningPathSelector from './LearningPathSelector';
import { LearningPath, LearningPathWeek } from './LearningPathSelector/types';

// Type definitions
interface Task {
  id: string;
  text: string;
  completed: boolean;
  weekId: string;
  createdAt: string;
  updatedAt?: string;
}

interface Week {
  id: string;
  title: string;
  startDate: string;
  completed?: boolean;
}

// Convert week numbers to strings for consistency
const weekTitles: Record<string, string> = {
  '1': "🚀 Getting Started with Python & Math",
  '2': "📊 Core ML Concepts",
  '3': "🤖 ML Algorithms",
  '4': "🏗️ ML Projects",
  '5': "🧠 Deep Learning Basics"
};

// Helper function to get current week's start date
const getStartOfWeek = (weekOffset = 0): string => {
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

const MLTracker: React.FC = () => {
  // State management
  const [tasks, setTasks] = useState<Task[]>(() => {
    const savedTasks = localStorage.getItem('ml-tracker-tasks');
    return savedTasks ? JSON.parse(savedTasks) : [];
  });
  
  const [weeks, setWeeks] = useState<Week[]>(() => {
    const savedWeeks = localStorage.getItem('ml-tracker-weeks');
    return savedWeeks ? JSON.parse(savedWeeks) : initialWeeks;
  });
  
  const [activeWeek, setActiveWeek] = useState<string>('1');
  const [currentPath, setCurrentPath] = useState<LearningPath | null>(null);
  const [editingTask, setEditingTask] = useState<string | null>(null);
  const [editedTaskText, setEditedTaskText] = useState('');
  const [newTask, setNewTask] = useState('');
  const [showAddWeekForm, setShowAddWeekForm] = useState(false);
  const [newWeekNumber, setNewWeekNumber] = useState('');
  const [newWeekTitle, setNewWeekTitle] = useState('');
  const [editingWeek, setEditingWeek] = useState<string | null>(null);
  const [editedWeekTitle, setEditedWeekTitle] = useState('');
  const [completedWeeks, setCompletedWeeks] = useState<Record<string, boolean>>({});
  
  // Memoized filtered tasks
  const filteredTasks = useMemo(() => 
    activeWeek === 'all' 
      ? tasks 
      : tasks.filter(task => task.weekId === activeWeek)
  , [tasks, activeWeek]);
  
  // Handle path selection from LearningPathSelector
  const handlePathSelect = useCallback((path: LearningPath) => {
    setCurrentPath(path);
    // Create weeks from the selected path
    const newWeeks = path.weeks.map((week) => ({
      id: week.id,
      title: week.title,
      startDate: getStartOfWeek(parseInt(week.id) - 1),
      completed: false
    }));

    // Create tasks from the selected path
    const newTasks: Task[] = [];
    let taskId = 1;

    path.weeks.forEach(week => {
      week.tasks.forEach(taskText => {
        newTasks.push({
          id: `task-${Date.now()}-${taskId++}`,
          text: taskText,
          completed: false,
          weekId: week.id,
          createdAt: new Date().toISOString()
        });
      });
    });

    setWeeks(newWeeks);
    setTasks(newTasks);
    setActiveWeek('1');
    
    // Save to localStorage
    localStorage.setItem('ml-tracker-weeks', JSON.stringify(newWeeks));
    localStorage.setItem('ml-tracker-tasks', JSON.stringify(newTasks));
  }, []);

  // Toggle task completion
  const toggleTask = useCallback((taskId: string) => {
    setTasks(prevTasks => 
      prevTasks.map(task => 
        task.id === taskId 
          ? { ...task, completed: !task.completed, updatedAt: new Date().toISOString() }
          : task
      )
    );
  }, []);

  // Add a new task
  const addTask = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim() || !activeWeek) return;
    
    const task: Task = {
      id: `task-${Date.now()}`,
      text: newTask.trim(),
      completed: false,
      weekId: activeWeek,
      createdAt: new Date().toISOString()
    };
    
    setTasks(prev => [...prev, task]);
    setNewTask('');
  }, [newTask, activeWeek]);

  // Save task edit
  const saveTaskEdit = useCallback((taskId: string) => {
    if (!editedTaskText.trim()) return;
    
    setTasks(prev => 
      prev.map(task => 
        task.id === taskId 
          ? { ...task, text: editedTaskText.trim(), updatedAt: new Date().toISOString() } 
          : task
      )
    );
    setEditingTask(null);
    setEditedTaskText('');
  }, [editedTaskText]);

  // Handle task text key down
  const handleTaskTextKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>, taskId: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveTaskEdit(taskId);
    } else if (e.key === 'Escape') {
      setEditingTask(null);
      setEditedTaskText('');
    }
  }, [saveTaskEdit]);

  // Start editing a task
  const startEditingTask = useCallback((task: Task) => {
    setEditingTask(task.id);
    setEditedTaskText(task.text);
  }, []);

  // Delete a task
  const deleteTask = useCallback((taskId: string) => {
    setTasks(prev => prev.filter(task => task.id !== taskId));
  }, []);

  // Add a new week
  const addWeek = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (newWeekNumber && newWeekTitle) {
      const newWeek: Week = {
        id: newWeekNumber,
        title: newWeekTitle,
        startDate: new Date().toISOString()
      };
      setWeeks(prev => [...prev, newWeek]);
      setNewWeekNumber('');
      setNewWeekTitle('');
      setShowAddWeekForm(false);
    }
  }, [newWeekNumber, newWeekTitle]);

  // Toggle week completion
  const toggleWeekCompletion = useCallback((weekId: string) => {
    setCompletedWeeks(prev => ({
      ...prev,
      [weekId]: !prev[weekId]
    }));
  }, []);

  // Check if a week is completed
  const isWeekCompleted = useCallback((weekId: string) => {
    if (weekId === 'all') return false;
    const weekTasks = tasks.filter(task => task.weekId === weekId);
    return weekTasks.length > 0 && weekTasks.every(task => task.completed);
  }, [tasks]);

  // Start editing a week
  const startEditingWeek = useCallback((week: Week) => {
    setEditingWeek(week.id);
    setEditedWeekTitle(week.title);
  }, []);

  // Save week edit
  const saveWeekEdit = useCallback((weekId: string) => {
    if (!editedWeekTitle.trim()) return;
    
    setWeeks(prev => 
      prev.map(week => 
        week.id === weekId 
          ? { ...week, title: editedWeekTitle.trim() } 
          : week
      )
    );
    setEditingWeek(null);
    setEditedWeekTitle('');
  }, [editedWeekTitle]);

  // Go to next week
  const goToNextWeek = useCallback(() => {
    const currentIndex = weeks.findIndex(week => week.id === activeWeek);
    if (currentIndex < weeks.length - 1) {
      setActiveWeek(weeks[currentIndex + 1].id);
    }
  }, [activeWeek, weeks]);

  // Save tasks to localStorage when tasks change
  useEffect(() => {
    localStorage.setItem('ml-tracker-tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Save weeks to localStorage when weeks change
  useEffect(() => {
    localStorage.setItem('ml-tracker-weeks', JSON.stringify(weeks));
  }, [weeks]);

  return (
    <div className="container mx-auto p-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">ML Learning Tracker</h1>
        <LearningPathSelector 
          onSelectPath={handlePathSelect} 
          currentPath={currentPath} 
        />
      </div>

      {/* Week Navigation */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setActiveWeek('all')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            activeWeek === 'all' 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-200 hover:bg-gray-300'
          }`}
        >
          All Weeks
        </button>
        
        {weeks.map(week => (
          <button
            key={week.id}
            onClick={() => setActiveWeek(week.id)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeWeek === week.id 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 hover:bg-gray-300'
            }`}
          >
            {week.title}
          </button>
        ))}
      </div>

      {/* Add Week Form */}
      <div className="mb-6">
        <button
          onClick={() => setShowAddWeekForm(!showAddWeekForm)}
          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
        >
          {showAddWeekForm ? 'Cancel' : '+ Add Week'}
        </button>
        
        {showAddWeekForm && (
          <form onSubmit={addWeek} className="mt-4 p-4 bg-gray-100 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Week Number
                </label>
                <input
                  type="text"
                  value={newWeekNumber}
                  onChange={(e) => setNewWeekNumber(e.target.value)}
                  placeholder="e.g., 6"
                  className="w-full p-2 border rounded"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Week Title
                </label>
                <input
                  type="text"
                  value={newWeekTitle}
                  onChange={(e) => setNewWeekTitle(e.target.value)}
                  placeholder="e.g., Advanced Topics"
                  className="w-full p-2 border rounded"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Add Week
            </button>
          </form>
        )}
      </div>

      {/* Next Week Button */}
      {activeWeek !== 'all' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-end mb-6"
        >
          {parseInt(activeWeek) < weeks.length && (
            <button
              type="button"
              onClick={goToNextWeek}
              className="ml-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center"
            >
              Go to Week {parseInt(activeWeek) + 1} →
            </button>
          )}
        </motion.div>
      )}

      {/* Add Task Form */}
      <form onSubmit={addTask} className="mb-8">
        <div className="flex gap-2">
          <div className="max-w-3xl mx-auto">
            {currentPath ? (
              <div>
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
            ) : (
              <div className="max-w-3xl mx-auto p-4">
                <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Select Your Learning Path</h2>
                <LearningPathSelector 
                  onSelectPath={handlePathSelect} 
                  currentPath={currentPath} 
                />
              </div>
            )}
          </div>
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
                    {editingTask === task.id ? (
                      <input
                        type="text"
                        value={editedTaskText}
                        onChange={(e) => setEditedTaskText(e.target.value)}
                        onBlur={() => saveTaskEdit(task.id)}
                        onKeyDown={(e) => handleTaskTextKeyDown(e, task.id)}
                        className={`w-full bg-transparent ${task.completed ? 'line-through text-gray-400' : 'text-gray-800'}`}
                        autoFocus
                      />
                    ) : (
                      <p 
                        className={`text-gray-800 ${task.completed ? 'line-through text-gray-400' : ''} cursor-text`}
                        onDoubleClick={() => !task.completed && startEditingTask(task)}
                      >
                        {task.text}
                      </p>
                    )}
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
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default MLTracker;
