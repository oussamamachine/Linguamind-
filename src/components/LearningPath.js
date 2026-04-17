import React, { useState } from 'react';
import { 
  AcademicCapIcon, 
  CheckCircleIcon, 
  LockClosedIcon,
  PlayIcon,
  StarIcon,
  ClockIcon,
  BookOpenIcon
} from '@heroicons/react/24/outline';

function LearningPath() {
  const [selectedLevel, setSelectedLevel] = useState('beginner');
  const [selectedPath, setSelectedPath] = useState(null);

  // Learning paths structure
  const learningPaths = {
    beginner: [
      {
        id: 1,
        title: 'Arabic Basics',
        description: 'Essential greetings and common phrases',
        lessons: 8,
        duration: '2 weeks',
        completed: 8,
        locked: false,
        topics: ['Greetings', 'Numbers', 'Family', 'Colors']
      },
      {
        id: 2,
        title: 'Everyday Conversations',
        description: 'Learn to introduce yourself and have basic conversations',
        lessons: 12,
        duration: '3 weeks',
        completed: 5,
        locked: false,
        topics: ['Introductions', 'Shopping', 'Food', 'Travel']
      },
      {
        id: 3,
        title: 'Reading & Writing',
        description: 'Master Arabic script and basic reading comprehension',
        lessons: 10,
        duration: '4 weeks',
        completed: 0,
        locked: true,
        topics: ['Alphabet', 'Vowels', 'Connecting letters', 'Simple words']
      },
    ],
    intermediate: [
      {
        id: 4,
        title: 'Moroccan Darija',
        description: 'Dive into Moroccan Arabic dialect',
        lessons: 15,
        duration: '4 weeks',
        completed: 3,
        locked: false,
        topics: ['Street language', 'Local expressions', 'Culture', 'Idioms']
      },
      {
        id: 5,
        title: 'Advanced Grammar',
        description: 'Complex sentence structures and grammar rules',
        lessons: 20,
        duration: '6 weeks',
        completed: 0,
        locked: true,
        topics: ['Verb conjugation', 'Tenses', 'Cases', 'Agreement']
      },
    ],
    advanced: [
      {
        id: 6,
        title: 'Literary Arabic',
        description: 'Classical texts and formal writing',
        lessons: 25,
        duration: '8 weeks',
        completed: 0,
        locked: true,
        topics: ['Classical texts', 'Poetry', 'Formal writing', 'Media language']
      },
    ],
  };

  const lessons = selectedPath ? [
    { id: 1, title: 'Introduction & Basics', completed: true, locked: false },
    { id: 2, title: 'Core Vocabulary', completed: true, locked: false },
    { id: 3, title: 'Sentence Construction', completed: true, locked: false },
    { id: 4, title: 'Practical Examples', completed: false, locked: false },
    { id: 5, title: 'Interactive Practice', completed: false, locked: false },
    { id: 6, title: 'Conversation Simulation', completed: false, locked: true },
    { id: 7, title: 'Cultural Context', completed: false, locked: true },
    { id: 8, title: 'Assessment', completed: false, locked: true },
  ] : [];

  const calculateProgress = (path) => {
    return Math.round((path.completed / path.lessons) * 100);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {!selectedPath ? (
        <>
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-3 mb-2">
              <AcademicCapIcon className="h-8 w-8 text-green-600" />
              <span>Learning Paths</span>
            </h1>
            <p className="text-gray-600">Choose your level and start your structured learning journey</p>
          </div>

          {/* Level Selector */}
          <div className="flex space-x-4 mb-8">
            {['beginner', 'intermediate', 'advanced'].map((level) => (
              <button
                key={level}
                onClick={() => setSelectedLevel(level)}
                className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                  selectedLevel === level
                    ? 'bg-green-600 text-white shadow-lg scale-105'
                    : 'bg-white text-gray-700 border border-gray-300 hover:border-green-600'
                }`}
              >
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </button>
            ))}
          </div>

          {/* Paths Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {learningPaths[selectedLevel].map((path) => (
              <div
                key={path.id}
                className={`bg-white rounded-xl shadow-sm border-2 transition-all hover:shadow-lg ${
                  path.locked
                    ? 'border-gray-200 opacity-75'
                    : 'border-green-200 hover:border-green-400 cursor-pointer'
                }`}
                onClick={() => !path.locked && setSelectedPath(path)}
              >
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-green-100 rounded-lg">
                      {path.locked ? (
                        <LockClosedIcon className="h-6 w-6 text-gray-400" />
                      ) : (
                        <BookOpenIcon className="h-6 w-6 text-green-600" />
                      )}
                    </div>
                    {!path.locked && path.completed > 0 && (
                      <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full">
                        In Progress
                      </span>
                    )}
                    {path.locked && (
                      <span className="bg-gray-100 text-gray-600 text-xs font-semibold px-3 py-1 rounded-full">
                        Locked
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{path.title}</h3>
                  <p className="text-gray-600 text-sm mb-4">{path.description}</p>

                  {/* Stats */}
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
                    <div className="flex items-center space-x-1">
                      <BookOpenIcon className="h-4 w-4" />
                      <span>{path.lessons} lessons</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <ClockIcon className="h-4 w-4" />
                      <span>{path.duration}</span>
                    </div>
                  </div>

                  {/* Progress */}
                  {!path.locked && (
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-gray-600">Progress</span>
                        <span className="font-semibold text-green-600">{calculateProgress(path)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-600 h-2 rounded-full transition-all"
                          style={{ width: `${calculateProgress(path)}%` }}
                        ></div>
                      </div>
                    </div>
                  )}

                  {/* Topics */}
                  <div className="flex flex-wrap gap-2">
                    {path.topics.map((topic, index) => (
                      <span
                        key={index}
                        className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Button */}
                <div className="px-6 py-4 bg-gray-50 rounded-b-xl">
                  <button
                    className={`w-full py-2 rounded-lg font-semibold flex items-center justify-center space-x-2 transition-colors ${
                      path.locked
                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        : path.completed > 0
                        ? 'bg-green-600 text-white hover:bg-green-700'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                    disabled={path.locked}
                  >
                    {path.locked ? (
                      <>
                        <LockClosedIcon className="h-5 w-5" />
                        <span>Complete previous path</span>
                      </>
                    ) : path.completed > 0 ? (
                      <>
                        <PlayIcon className="h-5 w-5" />
                        <span>Continue Learning</span>
                      </>
                    ) : (
                      <>
                        <PlayIcon className="h-5 w-5" />
                        <span>Start Path</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          {/* Path Detail View */}
          <div className="mb-6">
            <button
              onClick={() => setSelectedPath(null)}
              className="text-green-600 hover:text-green-700 font-medium mb-4"
            >
              ← Back to Paths
            </button>
            <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-lg p-8 text-white mb-8">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-3xl font-bold mb-2">{selectedPath.title}</h1>
                  <p className="text-green-100 mb-4">{selectedPath.description}</p>
                  <div className="flex items-center space-x-6 text-sm">
                    <div className="flex items-center space-x-2">
                      <BookOpenIcon className="h-5 w-5" />
                      <span>{selectedPath.lessons} lessons</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <ClockIcon className="h-5 w-5" />
                      <span>{selectedPath.duration}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <StarIcon className="h-5 w-5" />
                      <span>{calculateProgress(selectedPath)}% Complete</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-bold mb-1">
                    {selectedPath.completed}/{selectedPath.lessons}
                  </div>
                  <div className="text-sm text-green-100">Lessons completed</div>
                </div>
              </div>
              <div className="mt-6">
                <div className="w-full bg-green-400 rounded-full h-3">
                  <div
                    className="bg-white h-3 rounded-full transition-all"
                    style={{ width: `${calculateProgress(selectedPath)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Lessons List */}
          <div className="space-y-4">
            {lessons.map((lesson, index) => (
              <div
                key={lesson.id}
                className={`bg-white rounded-xl shadow-sm border-2 transition-all ${
                  lesson.locked
                    ? 'border-gray-200 opacity-75'
                    : lesson.completed
                    ? 'border-green-200'
                    : 'border-blue-200 hover:border-blue-400 hover:shadow-md cursor-pointer'
                }`}
              >
                <div className="p-6 flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {/* Lesson Number/Status */}
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                        lesson.completed
                          ? 'bg-green-500 text-white'
                          : lesson.locked
                          ? 'bg-gray-200 text-gray-500'
                          : 'bg-blue-500 text-white'
                      }`}
                    >
                      {lesson.completed ? (
                        <CheckCircleIcon className="h-7 w-7" />
                      ) : lesson.locked ? (
                        <LockClosedIcon className="h-6 w-6" />
                      ) : (
                        index + 1
                      )}
                    </div>

                    {/* Lesson Info */}
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{lesson.title}</h3>
                      <p className="text-sm text-gray-600">
                        {lesson.completed
                          ? 'Completed ✓'
                          : lesson.locked
                          ? 'Complete previous lessons to unlock'
                          : 'Ready to start'}
                      </p>
                    </div>
                  </div>

                  {/* Action Button */}
                  <button
                    className={`px-6 py-3 rounded-lg font-semibold flex items-center space-x-2 transition-colors ${
                      lesson.locked
                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        : lesson.completed
                        ? 'bg-green-100 text-green-700 hover:bg-green-200'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                    disabled={lesson.locked}
                  >
                    {lesson.completed ? (
                      <>
                        <CheckCircleIcon className="h-5 w-5" />
                        <span>Review</span>
                      </>
                    ) : lesson.locked ? (
                      <>
                        <LockClosedIcon className="h-5 w-5" />
                        <span>Locked</span>
                      </>
                    ) : (
                      <>
                        <PlayIcon className="h-5 w-5" />
                        <span>Start Lesson</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default LearningPath;