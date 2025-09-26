import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Brain, ArrowLeft, ArrowRight, CheckCircle, Star, Clock, Activity, Heart, Target, Zap } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import ThemeToggle from '../components/ThemeToggle';

interface FormData {
  nickname: string;
  email: string;
  password: string;
  confirmPassword: string;
  questionnaire?: Record<string, unknown>;
}

const questionCategories = [
  {
    title: 'General Wellbeing',
    color: 'blue',
    icon: Heart,
    questions: [
      {
        id: 'stressLevel',
        type: 'scale',
        question: 'On a scale of 1-10, what is your current stress level?',
        min: 1,
        max: 10,
        labels: ['Very Low', 'Very High'] as [string, string]
      },
      {
        id: 'stressFrequency',
        type: 'select',
        question: 'How often do you feel stressed during the week?',
        options: ['Rarely', 'Sometimes', 'Often', 'Almost Always']
      },
      {
        id: 'stressSituations',
        type: 'multiSelect',
        question: 'What situations commonly cause you stress?',
        options: ['Work/School', 'Relationships', 'Finances', 'Health', 'Social situations', 'Time management', 'Future uncertainty']
      }
    ]
  },
  {
    title: 'Lifestyle & Daily Habits',
    color: 'green',
    icon: Activity,
    questions: [
      {
        id: 'sleepHours',
        type: 'timeSelect',
        question: 'How many hours of sleep do you typically get per night?',
        min: 4,
        max: 12,
        step: 0.5
      },
      {
        id: 'exerciseFrequency',
        type: 'select',
        question: 'How often do you exercise or engage in physical activity?',
        options: ['Never', 'Once a week', '2-3 times a week', '4-5 times a week', 'Daily']
      },
      {
        id: 'screenTime',
        type: 'hourSelect',
        question: 'How many hours per day do you spend on screens (work excluded)?',
        min: 0,
        max: 12,
        step: 1
      }
    ]
  },
  {
    title: 'Coping & Stress Management',
    color: 'purple',
    icon: Target,
    questions: [
      {
        id: 'copingMethods',
        type: 'multiSelect',
        question: 'Which methods do you currently use to cope with stress?',
        options: ['Deep breathing', 'Exercise', 'Meditation', 'Music', 'Talking to friends', 'Watching TV/Movies', 'Reading', 'Journaling', 'None']
      },
      {
        id: 'supportAvailable',
        type: 'select',
        question: 'How much support do you feel you have in managing stress?',
        options: ['No support', 'Limited support', 'Some support', 'Strong support network']
      },
      {
        id: 'relaxationExperience',
        type: 'scale',
        question: 'How experienced are you with relaxation techniques?',
        min: 1,
        max: 5,
        labels: ['Complete beginner', 'Very experienced'] as [string, string]
      }
    ]
  },
  {
    title: 'Work/School & Environment',
    color: 'orange',
    icon: Clock,
    questions: [
      {
        id: 'workload',
        type: 'select',
        question: 'How would you describe your current workload or responsibilities?',
        options: ['Very light', 'Manageable', 'Heavy but manageable', 'Overwhelming']
      },
      {
        id: 'personalTime',
        type: 'scale',
        question: 'How much time do you have for personal activities and self-care?',
        min: 1,
        max: 5,
        labels: ['Almost none', 'Plenty of time'] as [string, string]
      },
      {
        id: 'environmentalSupport',
        type: 'starRating',
        question: 'How supportive is your work/school environment for mental wellbeing?',
        max: 5
      }
    ]
  },
  {
    title: 'Self-Reflection & Goals',
    color: 'teal',
    icon: Zap,
    questions: [
      {
        id: 'improvementGoals',
        type: 'multiSelect',
        question: 'What aspects of stress management would you most like to improve?',
        options: ['Recognizing stress early', 'Quick stress relief techniques', 'Long-term stress prevention', 'Better sleep', 'Time management', 'Emotional regulation', 'Building resilience']
      },
      {
        id: 'motivationFactors',
        type: 'multiSelect',
        question: 'What motivates you to manage stress better?',
        options: ['Better health', 'Improved relationships', 'Career success', 'Personal happiness', 'Being a better parent/partner', 'Achieving goals']
      },
      {
        id: 'idealDay',
        type: 'select',
        question: 'What would your ideal stress-free day look like?',
        options: ['Productive and accomplished', 'Relaxed and peaceful', 'Social and connected', 'Creative and inspiring', 'Active and energetic']
      }
    ]
  }
];

export default function SignUpPage() {
  const [step, setStep] = useState<'account' | 'questionnaire'>('account');
  const [currentCategory, setCurrentCategory] = useState(0);
  const [formData, setFormData] = useState<FormData>({
    nickname: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [questionnaireData, setQuestionnaireData] = useState<Record<string, unknown>>({});
  interface Errors {
    nickname?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    general?: string;
  }
  const [errors, setErrors] = useState<Errors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const validateAccountForm = () => {
    const newErrors: Errors = {};

    if (!formData.nickname.trim()) {
      newErrors.nickname = 'Nickname is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateAccountForm()) {
      setStep('questionnaire');
    }
  };

  const handleQuestionnaireNext = () => {
    if (currentCategory < questionCategories.length - 1) {
      setCurrentCategory(currentCategory + 1);
    } else {
      handleFinalSubmit();
    }
  };

  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    try {
      const success = await signup({
        ...formData,
        questionnaire: questionnaireData
      });

      if (success) {
        // Show success animation
        await new Promise(resolve => setTimeout(resolve, 1000));
        navigate('/home');
      } else {
        setErrors({ general: 'Failed to create account. Please try again.' });
      }
    } catch {
      setErrors({ general: 'An error occurred. Please try again.' });
    }
    setIsSubmitting(false);
  };

  const updateQuestionnaireData = (questionId: string, value: unknown) => {
    setQuestionnaireData(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  interface Question {
    id: string;
    type: string;
    question: string;
    min?: number;
    max?: number;
    step?: number;
    labels?: [string, string];
    options?: string[];
  }

  const renderQuestionInput = (question: Question) => {
    const value = questionnaireData[question.id];

    switch (question.type) {
      case 'scale':
        return (
          <div className="space-y-4">
            <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
              <span>{question.labels?.[0]}</span>
              <span>{question.labels?.[1]}</span>
            </div>
            <div className="flex items-center space-x-2">
              {(typeof question.min === 'number' && typeof question.max === 'number') ? (
                (typeof question.min === 'number' && typeof question.max === 'number'
                  ? Array.from({ length: (question.max ?? 0) - (question.min ?? 0) + 1 }, (_, i) => (question.min ?? 0) + i).map((num) => (
                    <motion.button
                      key={num}
                      onClick={() => updateQuestionnaireData(question.id, num)}
                      className={`w-12 h-12 rounded-full border-2 transition-all ${value === num
                          ? 'bg-blue-500 border-blue-500 text-white'
                          : 'border-gray-300 dark:border-gray-600 hover:border-blue-400'
                        }`}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {num}
                    </motion.button>
                  ))
                  : null)
              ) : null}
            </div>
          </div>
        );

      case 'select':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Array.isArray(question.options) &&
              question.options.map((option: string, index: number) => (
                <motion.button
                  key={option}
                  onClick={() => updateQuestionnaireData(question.id, option)}
                  className={`p-4 rounded-xl text-left transition-all ${value === option
                      ? 'bg-blue-500 text-white'
                      : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-blue-400'
                    }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  {option}
                </motion.button>
              ))}
          </div>
        );

      case 'multiSelect': {
        const selectedOptions: string[] = Array.isArray(value) ? value : [];
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Array.isArray(question.options) &&
              question.options.map((option: string, index: number) => {
                const isSelected = selectedOptions.includes(option);
                return (
                  <motion.button
                    key={option}
                    onClick={() => {
                      const newSelection = isSelected
                        ? selectedOptions.filter((item: string) => item !== option)
                        : [...selectedOptions, option];
                      updateQuestionnaireData(question.id, newSelection);
                    }}
                    className={`p-4 rounded-xl text-left transition-all flex items-center space-x-3 ${isSelected
                        ? 'bg-blue-500 text-white'
                        : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-blue-400'
                      }`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${isSelected ? 'border-white bg-white' : 'border-gray-400'
                      }`}>
                      {isSelected && <CheckCircle className="w-4 h-4 text-blue-500" />}
                    </div>
                    <span>{option}</span>
                  </motion.button>
                );
              })}
          </div>
        );
      }

      case 'starRating':
        return (
          <div className="flex items-center space-x-2">
            {[1, 2, 3, 4, 5].map((num) => (
              <motion.button
                key={num}
                onClick={() => updateQuestionnaireData(question.id, num)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <Star
                  className={`w-8 h-8 ${(value as number) >= num ? 'text-yellow-400 fill-current' : 'text-gray-300'
                    }`}
                />
              </motion.button>
            ))}
          </div>
        );

      case 'timeSelect':
        return (
          <div className="space-y-4">
            <div className="flex justify-center">
              <div className="bg-blue-50 dark:bg-blue-900/20 px-6 py-4 rounded-xl">
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 text-center">
                  {typeof value === 'number' ? value : question.min} hours
                </div>
              </div>
            </div>
            <input
              type="range"
              min={question.min}
              max={question.max}
              step={question.step}
              value={typeof value === 'number' ? value : question.min}
              onChange={(e) => updateQuestionnaireData(question.id, parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
              <span>{question.min}h</span>
              <span>{question.max}h</span>
            </div>
          </div>
        );

      case 'hourSelect':
        return (
          <div className="space-y-4">
            <div className="flex justify-center">
              <div className="bg-blue-50 dark:bg-blue-900/20 px-6 py-4 rounded-xl">
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 text-center">
                  {typeof value === 'number' ? value : question.min}h/day
                </div>
              </div>
            </div>
            <input
              type="range"
              min={question.min}
              max={question.max}
              step={question.step}
              value={typeof value === 'number' ? value : question.min}
              onChange={(e) => updateQuestionnaireData(question.id, parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
              <span>{question.min}</span>
              <span>{question.max}</span>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <motion.header
        className="px-6 py-4 flex justify-between items-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Link to="/" className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-800 dark:text-white">StressBot</span>
        </Link>
        <ThemeToggle />
      </motion.header>

      <div className="px-6 py-8">
        <div className="max-w-2xl mx-auto">
          <AnimatePresence mode="wait">
            {step === 'account' && (
              <motion.div
                key="account"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-8"
              >
                {/* Progress */}
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-2 mb-4">
                    <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                      1
                    </div>
                    <div className="w-16 h-1 bg-gray-200 dark:bg-gray-700"></div>
                    <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center text-sm">
                      2
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Step 1 of 2</p>
                </div>

                {/* Form */}
                <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg">
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                    Create Your Account
                  </h1>
                  <p className="text-gray-600 dark:text-gray-300 mb-8">
                    Let's start your journey to better stress management
                  </p>

                  <form onSubmit={handleAccountSubmit} className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Nickname
                      </label>
                      <input
                        type="text"
                        value={formData.nickname}
                        onChange={(e) => setFormData(prev => ({ ...prev, nickname: e.target.value }))}
                        className={`w-full px-4 py-3 rounded-xl border transition-colors ${errors.nickname
                            ? 'border-red-500 focus:ring-red-500'
                            : 'border-gray-300 dark:border-gray-600 focus:ring-blue-500'
                          } dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2`}
                        placeholder="How should we call you?"
                      />
                      {errors.nickname && (
                        <p className="mt-1 text-sm text-red-500">{errors.nickname}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        className={`w-full px-4 py-3 rounded-xl border transition-colors ${errors.email
                            ? 'border-red-500 focus:ring-red-500'
                            : 'border-gray-300 dark:border-gray-600 focus:ring-blue-500'
                          } dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2`}
                        placeholder="your@email.com"
                      />
                      {errors.email && (
                        <p className="mt-1 text-sm text-red-500">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Password
                      </label>
                      <input
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                        className={`w-full px-4 py-3 rounded-xl border transition-colors ${errors.password
                            ? 'border-red-500 focus:ring-red-500'
                            : 'border-gray-300 dark:border-gray-600 focus:ring-blue-500'
                          } dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2`}
                        placeholder="At least 8 characters"
                      />
                      {errors.password && (
                        <p className="mt-1 text-sm text-red-500">{errors.password}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Confirm Password
                      </label>
                      <input
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        className={`w-full px-4 py-3 rounded-xl border transition-colors ${errors.confirmPassword
                            ? 'border-red-500 focus:ring-red-500'
                            : 'border-gray-300 dark:border-gray-600 focus:ring-blue-500'
                          } dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2`}
                        placeholder="Confirm your password"
                      />
                      {errors.confirmPassword && (
                        <p className="mt-1 text-sm text-red-500">{errors.confirmPassword}</p>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white py-3 rounded-xl font-semibold hover:scale-105 transition-transform flex items-center justify-center space-x-2"
                    >
                      <span>Continue to Assessment</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </form>

                  <div className="mt-6 text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Already have an account?{' '}
                      <Link to="/login" className="text-blue-500 hover:text-blue-600 font-medium">
                        Sign in
                      </Link>
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 'questionnaire' && (
              <motion.div
                key="questionnaire"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                {/* Progress */}
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-2 mb-4">
                    <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center">
                      <CheckCircle className="w-5 h-5" />
                    </div>
                    <div className="w-16 h-1 bg-blue-500"></div>
                    <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                      2
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Step 2 of 2</p>
                </div>

                {/* Category Progress */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Category {currentCategory + 1} of {questionCategories.length}
                    </h2>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {Math.round(((currentCategory + 1) / questionCategories.length) * 100)}% Complete
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <motion.div
                      className="h-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${((currentCategory + 1) / questionCategories.length) * 100}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>

                {/* Current Category */}
                <motion.div
                  key={currentCategory}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg"
                >
                  <div className="flex items-center space-x-3 mb-6">
                    {React.createElement(questionCategories[currentCategory].icon, {
                      className: 'w-8 h-8 text-blue-500'
                    })}
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {questionCategories[currentCategory].title}
                    </h1>
                  </div>

                  <div className="space-y-8">
                    {questionCategories[currentCategory].questions.map((question, index) => (
                      <motion.div
                        key={question.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="space-y-4"
                      >
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                          {question.question}
                        </h3>
                        {renderQuestionInput(question)}
                      </motion.div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => {
                        if (currentCategory > 0) {
                          setCurrentCategory(currentCategory - 1);
                        } else {
                          setStep('account');
                        }
                      }}
                      className="flex items-center space-x-2 px-6 py-3 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                    >
                      <ArrowLeft className="w-5 h-5" />
                      <span>Back</span>
                    </button>

                    <button
                      onClick={handleQuestionnaireNext}
                      disabled={isSubmitting}
                      className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-8 py-3 rounded-xl font-semibold hover:scale-105 transition-transform flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Creating Account...</span>
                        </>
                      ) : (
                        <>
                          <span>{currentCategory === questionCategories.length - 1 ? 'Complete' : 'Next'}</span>
                          <ArrowRight className="w-5 h-5" />
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Add custom styles for range slider */}
      <style>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #3B82F6;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        .slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #3B82F6;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
      `}</style>
    </div>
  );
}