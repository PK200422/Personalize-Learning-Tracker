import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LearningPath, LearningPathWeek } from './LearningPathSelector/types';

const learningPaths: Record<string, LearningPath> = {
  python: {
    id: 'python',
    title: '🚀 Python Programming',
    description: 'Master Python from basics to advanced concepts',
    weeks: [
      {
        id: '1',
        title: 'Python Basics',
        tasks: [
          'Setup Python environment',
          'Variables and Data Types',
          'Basic Operators',
          'String Operations',
          'Basic I/O'
        ]
      },
      {
        id: '2',
        title: 'Control Flow & Functions',
        tasks: [
          'Conditional Statements',
          'Loops',
          'Functions',
          'Lambda Functions',
          'Error Handling'
        ]
      },
      {
        id: '3',
        title: 'Data Structures',
        tasks: [
          'Lists and Tuples',
          'Dictionaries and Sets',
          'List Comprehensions',
          'Working with Files',
          'Modules and Packages'
        ]
      },
      {
        id: '4',
        title: 'Object-Oriented Programming',
        tasks: [
          'Classes and Objects',
          'Inheritance',
          'Polymorphism',
          'Encapsulation',
          'Magic Methods'
        ]
      },
      {
        id: '5',
        title: 'Advanced Topics',
        tasks: [
          'Decorators',
          'Generators',
          'Context Managers',
          'Multithreading',
          'Working with APIs'
        ]
      }
    ]
  },
  webdev: {
    id: 'webdev',
    title: '🌐 Web Development',
    description: 'Become a full-stack web developer',
    weeks: [
      {
        id: '1',
        title: 'HTML & CSS Fundamentals',
        tasks: [
          'HTML5 Semantic Elements',
          'CSS Selectors and Box Model',
          'Flexbox and Grid',
          'Responsive Design',
          'CSS Animations'
        ]
      },
      {
        id: '2',
        title: 'JavaScript Basics',
        tasks: [
          'JavaScript Syntax',
          'DOM Manipulation',
          'Event Handling',
          'Async/Await',
          'ES6+ Features'
        ]
      },
      {
        id: '3',
        title: 'Frontend Frameworks',
        tasks: [
          'React.js Fundamentals',
          'Component Lifecycle',
          'State Management',
          'React Router',
          'API Integration'
        ]
      },
      {
        id: '4',
        title: 'Backend Development',
        tasks: [
          'Node.js & Express',
          'RESTful APIs',
          'Authentication',
          'Database Integration',
          'API Security'
        ]
      },
      {
        id: '5',
        title: 'Full Stack Project',
        tasks: [
          'Project Setup',
          'Frontend Development',
          'Backend Development',
          'Database Integration',
          'Deployment'
        ]
      }
    ]
  },
  datascience: {
    id: 'datascience',
    title: '📊 Data Science',
    description: 'Master data analysis and machine learning',
    weeks: [
      {
        id: '1',
        title: 'Python for Data Science',
        tasks: [
          'NumPy Fundamentals',
          'Pandas Basics',
          'Data Cleaning',
          'Data Visualization',
          'Exploratory Data Analysis'
        ]
      },
      {
        id: '2',
        title: 'Statistics for Data Science',
        tasks: [
          'Descriptive Statistics',
          'Probability Distributions',
          'Hypothesis Testing',
          'A/B Testing',
          'Statistical Significance'
        ]
      },
      {
        id: '3',
        title: 'Machine Learning Basics',
        tasks: [
          'Supervised Learning',
          'Unsupervised Learning',
          'Model Evaluation',
          'Feature Engineering',
          'scikit-learn'
        ]
      },
      {
        id: '4',
        title: 'Deep Learning',
        tasks: [
          'Neural Networks',
          'TensorFlow/Keras',
          'CNNs',
          'RNNs',
          'Transfer Learning'
        ]
      },
      {
        id: '5',
        title: 'Data Science Project',
        tasks: [
          'Problem Definition',
          'Data Collection',
          'Model Building',
          'Evaluation',
          'Deployment'
        ]
      }
    ]
  }
};

interface LearningPathSelectorProps {
  onSelectPath: (path: LearningPath) => void;
  currentPath: LearningPath | null;
}

const LearningPathSelector = ({ onSelectPath, currentPath }: LearningPathSelectorProps) => {
  const [selectedPathId, setSelectedPathId] = useState<string>(currentPath?.id || '');
  const [showPathDetails, setShowPathDetails] = useState(false);
  const [showCustomPathModal, setShowCustomPathModal] = useState(false);
  const [customPathName, setCustomPathName] = useState('');
  const [customPathDescription, setCustomPathDescription] = useState('');

  // Update selectedPathId when currentPath changes
  useEffect(() => {
    if (currentPath) {
      setSelectedPathId(currentPath.id);
      setShowPathDetails(true);
    } else {
      setSelectedPathId('');
      setShowPathDetails(false);
    }
  }, [currentPath]);

  const handlePathSelect = (path: LearningPath) => {
    setSelectedPathId(path.id);
    onSelectPath(path);
    setShowPathDetails(true);
  };

  const handleCreateCustomPath = () => {
    const newPath: LearningPath = {
      id: `custom-${crypto.randomUUID()}`,
      title: customPathName || 'My Custom Path',
      description: customPathDescription || 'A personalized learning path',
      weeks: [
        {
          id: '1',
          title: 'Week 1',
          tasks: ['Start with your first topic']
        }
      ]
    };
    
    // Add the new path to the available paths
    learningPaths[newPath.id] = newPath;
    
    // Select the new path
    handlePathSelect(newPath);
    
    // Reset form and close modal
    setCustomPathName('');
    setCustomPathDescription('');
    setShowCustomPathModal(false);
  };

  const selectedPath = selectedPathId ? learningPaths[selectedPathId] : null;

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold mb-4">Choose Your Learning Path</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {Object.values(learningPaths).map((path) => (
          <motion.div
            key={path.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`p-4 rounded-lg cursor-pointer transition-colors ${
              selectedPathId === path.id
                ? 'bg-blue-100 border-2 border-blue-500'
                : 'bg-white border border-gray-200 hover:border-blue-300'
            }`}
            onClick={() => handlePathSelect(path)}
          >
            <h3 className="text-lg font-semibold">{path.title}</h3>
            <p className="text-gray-600 text-sm">{path.description}</p>
          </motion.div>
        ))}
        
        {/* Create Custom Path Card */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="p-4 rounded-lg cursor-pointer transition-colors bg-white border-2 border-dashed border-gray-300 hover:border-blue-400 flex flex-col items-center justify-center min-h-[120px]"
          onClick={() => setShowCustomPathModal(true)}
        >
          <div className="text-2xl mb-2">+</div>
          <h3 className="font-semibold text-center">Create Your Own Path</h3>
        </motion.div>
      </div>

      {/* Custom Path Modal */}
      <AnimatePresence>
        {showCustomPathModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div 
              className="bg-white rounded-lg p-6 w-full max-w-md"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
            >
              <h3 className="text-xl font-bold mb-4">Create Your Own Learning Path</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Path Name
                  </label>
                  <input
                    type="text"
                    className="w-full p-2 border rounded"
                    value={customPathName}
                    onChange={(e) => setCustomPathName(e.target.value)}
                    placeholder="e.g., My Machine Learning Journey"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description (Optional)
                  </label>
                  <textarea
                    className="w-full p-2 border rounded"
                    rows={3}
                    value={customPathDescription}
                    onChange={(e) => setCustomPathDescription(e.target.value)}
                    placeholder="Describe your learning goals..."
                  />
                </div>
                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    onClick={() => setShowCustomPathModal(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateCustomPath}
                    disabled={!customPathName.trim()}
                    className={`px-4 py-2 text-sm font-medium text-white rounded-md ${customPathName.trim() ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-300 cursor-not-allowed'}`}
                  >
                    Create Path
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPathDetails && selectedPath && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-xl font-bold mb-4">{selectedPath.title} Learning Path</h3>
              <div className="space-y-4">
                {selectedPath.weeks.map((week) => (
                  <div key={week.id} className="border-l-2 border-blue-400 pl-4">
                    <h4 className="font-semibold text-lg">Week {week.id}: {week.title}</h4>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                      {week.tasks.map((task, index) => (
                        <li key={index} className="text-gray-700">{task}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LearningPathSelector;
