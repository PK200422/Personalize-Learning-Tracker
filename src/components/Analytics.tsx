import React from 'react';
import { motion } from 'framer-motion';
import { Task, Week } from '../types';

interface AnalyticsProps {
  weeks: Week[];
  tasks: Task[];
  currentWeekId: string | null;
}

const Analytics: React.FC<AnalyticsProps> = ({ weeks, tasks, currentWeekId }) => {
  // Calculate total tasks
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.completed).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Calculate weekly stats
  const currentWeekTasks = currentWeekId 
    ? tasks.filter(task => task.weekId === currentWeekId)
    : tasks;
  
  const currentWeekCompleted = currentWeekTasks.filter(task => task.completed).length;
  const currentWeekTotal = currentWeekTasks.length;
  const currentWeekRate = currentWeekTotal > 0 
    ? Math.round((currentWeekCompleted / currentWeekTotal) * 100) 
    : 0;

  // Calculate streak
  const calculateStreak = () => {
    if (weeks.length === 0) return 0;
    
    const sortedWeeks = [...weeks].sort((a, b) => 
      new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = sortedWeeks.length - 1; i >= 0; i--) {
      const week = sortedWeeks[i];
      const weekEnd = new Date(week.startDate);
      weekEnd.setDate(weekEnd.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);

      if (weekEnd > today) continue;

      const weekTasks = tasks.filter(t => t.weekId === week.id);
      if (weekTasks.length === 0) break;

      const weekCompletionRate = weekTasks.length > 0 
        ? weekTasks.filter(t => t.completed).length / weekTasks.length 
        : 0;

      if (weekCompletionRate >= 0.8) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  };

  const streak = calculateStreak();

  return (
    <motion.div 
      className="bg-white p-6 rounded-lg shadow-md mb-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-xl font-semibold mb-4 text-gray-800">📊 Weekly Analytics</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="text-sm font-medium text-blue-600">Total Tasks</div>
          <div className="text-2xl font-bold text-blue-900">{totalTasks}</div>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="text-sm font-medium text-green-600">Overall Completion</div>
          <div className="flex items-center">
            <div className="text-2xl font-bold text-green-900 mr-2">
              {completionRate}%
            </div>
            <div className="text-xs text-gray-500">
              ({completedTasks} of {totalTasks})
            </div>
          </div>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="text-sm font-medium text-purple-600">Current Streak</div>
          <div className="flex items-center">
            <div className="text-2xl font-bold text-purple-900 mr-2">
              {streak} {streak === 1 ? 'week' : 'weeks'}
            </div>
            {streak > 1 && (
              <span className="text-xs bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">
                🔥
              </span>
            )}
          </div>
        </div>
      </div>

      {currentWeekId && (
        <div className="bg-yellow-50 p-4 rounded-lg">
          <h3 className="font-medium text-yellow-800 mb-2">This Week's Progress</h3>
          <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
            <div 
              className="bg-yellow-500 h-2.5 rounded-full" 
              style={{ width: `${currentWeekRate}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>{currentWeekCompleted} of {currentWeekTotal} tasks</span>
            <span>{currentWeekRate}%</span>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default Analytics;
