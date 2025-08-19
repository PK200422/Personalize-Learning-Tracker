import React, { useState, useEffect, useCallback, useMemo, FC } from 'react';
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
  { id: '1', title: "🚀 Getting Started with Python & Math", startDate: getStartOfWeek(0) },
  { id: '2', title: "📊 Core ML Concepts", startDate: getStartOfWeek(1) },
  { id: '3', title: "🤖 ML Algorithms", startDate: getStartOfWeek(2) },
  { id: '4', title: "🏗️ ML Projects", startDate: getStartOfWeek(3) },
  { id: '5', title: "🧠 Deep Learning Basics", startDate: getStartOfWeek(4) },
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

  // Save to localStorage whenever tasks or weeks change
  useEffect(() => {
    localStorage.setItem('ml-tracker-tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('ml-tracker-weeks', JSON.stringify(weeks));
  }, [weeks]);

  // Memoized derived state
  const filteredTasks = useMemo(() => 
    activeWeek === 'all' 
      ? tasks 
      : tasks.filter(task => task.weekId === activeWeek)
  , [tasks, activeWeek]);

  const maxWeek = useMemo(() => 
    weeks.reduce((max, week) => Math.max(max, parseInt(week.id, 10)), 0)
  , [weeks]);

  // Calculate progress
  const progress = useMemo(() => {
    if (tasks.length === 0) return 0;
    const completedTasks = tasks.filter(task => task.completed).length;
    return Math.round((completedTasks / tasks.length) * 100);
  }, [tasks]);

  // Calculate week-by-week progress
  const weeklyProgress = useMemo(() => {
    return weeks.map(week => {
      const weekTasks = tasks.filter(task => task.weekId === week.id);
      if (weekTasks.length === 0) return { ...week, progress: 0 };
      const completedTasks = weekTasks.filter(task => task.completed).length;
      return {
        ...week,
        progress: Math.round((completedTasks / weekTasks.length) * 100)
      };
    });
  }, [weeks, tasks]);

  // Handle path selection from LearningPathSelector
  const handlePathSelect = useCallback((path: LearningPath) => {
    const newWeeks = path.weeks.map((week: LearningPathWeek, index) => ({
      id: week.id,
      title: week.title,
      startDate: getStartOfWeek(index),
      completed: false
    }));

    const newTasks: Task[] = path.weeks.flatMap(week => 
      week.tasks.map((taskText, index) => ({
        id: `task-${Date.now()}-${week.id}-${index}`,
        text: taskText,
        completed: false,
        weekId: week.id,
        createdAt: new Date().toISOString()
      }))
    );
    
    setWeeks(newWeeks);
    setTasks(newTasks);
    setActiveWeek('1');
    setCurrentPath(path);
  }, []);

  // Task Management Functions
  const addTask = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim() || !activeWeek || activeWeek === 'all') return;
    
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

  const toggleTask = useCallback((taskId: string) => {
    setTasks(prevTasks => 
      prevTasks.map(task => 
        task.id === taskId 
          ? { ...task, completed: !task.completed, updatedAt: new Date().toISOString() }
          : task
      )
    );
  }, []);

  const startEditingTask = useCallback((task: Task) => {
    setEditingTask(task.id);
    setEditedTaskText(task.text);
  }, []);
  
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

  const handleTaskTextKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>, taskId: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveTaskEdit(taskId);
    } else if (e.key === 'Escape') {
      setEditingTask(null);
      setEditedTaskText('');
    }
  }, [saveTaskEdit]);
  
  const deleteTask = useCallback((taskId: string) => {
    setTasks(prev => prev.filter(task => task.id !== taskId));
  }, []);
  
  // Week Management Functions
  const handleEditWeek = useCallback((weekId: string, currentTitle: string) => {
    setEditingWeek(weekId);
    setEditedWeekTitle(currentTitle);
  }, []);

  const saveWeekEdit = useCallback((weekId: string) => {
    if (editedWeekTitle.trim()) {
      setWeeks(prevWeeks => 
        prevWeeks.map(week => 
          week.id === weekId 
            ? { ...week, title: editedWeekTitle.trim() } 
            : week
        )
      );
    }
    setEditingWeek(null);
    setEditedWeekTitle('');
  }, [editedWeekTitle]);

  const cancelEditWeek = useCallback(() => {
    setEditingWeek(null);
    setEditedWeekTitle('');
  }, []);

  const isWeekCompleted = useCallback((weekId: string): boolean => {
    const weekTasks = tasks.filter(task => task.weekId === weekId);
    return weekTasks.length > 0 && weekTasks.every(task => task.completed);
  }, [tasks]);

  const addWeek = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (newWeekNumber && newWeekTitle) {
      const newWeek: Week = {
        id: newWeekNumber,
        title: newWeekTitle,
        startDate: getStartOfWeek(parseInt(newWeekNumber) - 1),
        completed: false
      };
      
      setWeeks(prev => [...prev, newWeek].sort((a, b) => parseInt(a.id) - parseInt(b.id)));
      setNewWeekNumber('');
      setNewWeekTitle('');
      setShowAddWeekForm(false);
    }
  }, [newWeekNumber, newWeekTitle]);
  
  const goToNextWeek = useCallback(() => {
    const currentIndex = weeks.findIndex(week => week.id === activeWeek);
    if (currentIndex > -1 && currentIndex < weeks.length - 1) {
      setActiveWeek(weeks[currentIndex + 1].id);
    }
  }, [activeWeek, weeks]);

  return (
    <div className="bg-gray-50 min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">Personal Learning Tracker</h1>
          <p className="text-lg text-gray-600 mt-2">Plan your learning journey, track your progress, and achieve your goals.</p>
        </header>

        {/* Learning Path Selector - shown only if no path is selected */}
        {!currentPath && (
          <div className="mb-8 bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Select Your Learning Path</h2>
            <LearningPathSelector 
              onSelectPath={handlePathSelect} 
              currentPath={currentPath} 
            />
          </div>
        )}
        
        {/* Main Content - shown only if a path is selected */}
        {currentPath && (
          <>
            {/* Progress Section */}
            <div className="mb-8 bg-white p-6 rounded-lg shadow-md">
              <div className="flex justify-between items-center mb-6">
                <button
                  onClick={() => setCurrentPath(null)}
                  className="flex items-center text-gray-600 hover:text-blue-600 transition-colors"
                  title="Back to learning paths"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                  </svg>
                  Back to Paths
                </button>
                <div className="flex-1 text-right">
                  <span className="text-lg font-medium text-blue-600">{progress}% Complete</span>
                </div>
              </div>
              <div className="mb-4">
                <h2 className="text-xl font-semibold text-gray-800">{currentPath?.title} Progress</h2>
                <p className="text-gray-600 text-sm">{currentPath?.description}</p>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4 mb-4">
                <div 
                  className="bg-blue-600 h-4 rounded-full transition-all duration-500 ease-in-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              
              {/* Weekly Progress */}
              <div className="mt-6">
                <h3 className="text-md font-medium text-gray-700 mb-3">Weekly Progress</h3>
                <div className="space-y-3">
                  {weeklyProgress.map(week => (
                    <div key={week.id} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <div className="flex-1">
                          {editingWeek === week.id ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={editedWeekTitle}
                                onChange={(e) => setEditedWeekTitle(e.target.value)}
                                className="flex-1 px-2 py-1 text-sm border rounded"
                                autoFocus
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') saveWeekEdit(week.id);
                                  if (e.key === 'Escape') cancelEditWeek();
                                }}
                              />
                              <button 
                                onClick={() => saveWeekEdit(week.id)}
                                className="text-green-600 hover:text-green-800"
                                title="Save changes"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </button>
                              <button 
                                onClick={cancelEditWeek}
                                className="text-red-600 hover:text-red-800"
                                title="Cancel"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between">
                              <span>{week.title}</span>
                              <button 
                                onClick={() => handleEditWeek(week.id, week.title)}
                                className="ml-2 text-gray-400 hover:text-blue-600 transition-colors"
                                title="Edit week name"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                                </svg>
                              </button>
                            </div>
                          )}
                        </div>
                        <span className="text-gray-600 ml-2">{week.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2.5">
                        <div 
                          className="bg-green-500 h-2.5 rounded-full transition-all duration-500 ease-in-out"
                          style={{ width: `${week.progress}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Week Navigation */}
            <div className="flex flex-wrap items-center gap-2 mb-6">
              <button
                onClick={() => setActiveWeek('all')}
                className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                  activeWeek === 'all' 
                    ? 'bg-blue-600 text-white shadow' 
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                All Weeks
              </button>
              
              {weeks.map(week => (
                <button
                  key={week.id}
                  onClick={() => setActiveWeek(week.id)}
                  className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                    activeWeek === week.id
                      ? 'bg-blue-600 text-white shadow'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {week.title}
                </button>
              ))}
              
              <button
                onClick={() => setShowAddWeekForm(!showAddWeekForm)}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
              >
                {showAddWeekForm ? 'Cancel' : '+ Add Week'}
              </button>
            </div>

            {/* Add Week Form */}
            <AnimatePresence>
              {showAddWeekForm && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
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
                        Week Title
                      </label>
                      <input
                        type="text"
                        id="weekTitle"
                        value={newWeekTitle}
                        onChange={(e) => setNewWeekTitle(e.target.value)}
                        placeholder="E.g., Advanced Deep Learning"
                        className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    <div className="flex justify-end space-x-3 pt-2">
                      <button type="button" onClick={() => setShowAddWeekForm(false)} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50">Cancel</button>
                      <button type="submit" className="px-4 py-2 border border-transparent rounded-md shadow-sm font-medium text-white bg-blue-600 hover:bg-blue-700">Add Week</button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Week Completion Banner */}
            {activeWeek !== 'all' && isWeekCompleted(activeWeek) && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between"
              >
                <div className="flex items-center">
                  <span className="text-xl mr-3">🎉</span>
                  <span className="text-green-800 font-medium">
                    Week {activeWeek} completed! Great job! 🎊
                  </span>
                </div>
                {parseInt(activeWeek) < maxWeek && (
                  <button onClick={goToNextWeek} className="ml-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center">
                    Go to Week {parseInt(activeWeek) + 1} →
                  </button>
                )}
              </motion.div>
            )}

            {/* Add Task Form */}
            {activeWeek !== 'all' && (
              <form onSubmit={addTask} className="mb-8 flex gap-2">
                <input
                  type="text"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="Add a new task for this week..."
                  className="flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button 
                  type="submit" 
                  className="px-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
                  disabled={!newTask.trim()}
                >
                  Add
                </button>
              </form>
            )}

            {/* Tasks List */}
            <div className="space-y-4">
              {filteredTasks.length === 0 ? (
                <div className="text-center py-8 text-gray-500 bg-white rounded-lg shadow-sm">
                  <p>No tasks for this week.</p>
                  {activeWeek !== 'all' && <p>Add a new task above to get started!</p>}
                </div>
              ) : (
                <AnimatePresence>
                  {filteredTasks.map((task) => (
                    <motion.div
                      key={task.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex items-start justify-between gap-4"
                    >
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleTask(task.id)}
                        className="mt-1 h-5 w-5 text-blue-600 rounded-lg focus:ring-blue-500 border-gray-300"
                      />
                      <div className="flex-1">
                        {editingTask === task.id ? (
                          <input
                            type="text"
                            value={editedTaskText}
                            onChange={(e) => setEditedTaskText(e.target.value)}
                            onBlur={() => saveTaskEdit(task.id)}
                            onKeyDown={(e) => handleTaskTextKeyDown(e, task.id)}
                            className={`w-full bg-transparent p-0 m-0 border-0 focus:ring-0 ${task.completed ? 'line-through text-gray-400' : 'text-gray-800'}`}
                            autoFocus
                          />
                        ) : (
                          <p 
                            className={`text-gray-800 ${task.completed ? 'line-through text-gray-400' : ''} cursor-pointer`}
                            onDoubleClick={() => !task.completed && startEditingTask(task)}
                          >
                            {task.text}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="text-gray-400 hover:text-red-500 transition-colors p-1"
                        title="Delete task"
                      >
                        🗑️
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MLTracker;