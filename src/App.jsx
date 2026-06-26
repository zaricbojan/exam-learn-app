import React, { useState, useEffect } from 'react';
import { BookOpen, CheckCircle, XCircle, BarChart3, ChevronRight, RotateCcw, Search, ArrowLeft } from 'lucide-react';
import questionsData from './data/questions.json';

export default function App() {
  const [view, setView] = useState('dashboard'); // dashboard, study, exam, results
  const [stats, setStats] = useState(() => {
    const saved = localStorage.getItem('examAppStats');
    return saved ? JSON.parse(saved) : { correct: [], wrong: [], answered: [] };
  });

  const [currentQueue, setCurrentQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [examAnswers, setExamAnswers] = useState({});
  const [studyFeedback, setStudyFeedback] = useState(null);

  useEffect(() => {
    localStorage.setItem('examAppStats', JSON.stringify(stats));
  }, [stats]);

  const startSession = (mode, filter) => {
    let queue = [...questionsData];
    if (filter === 'wrong') {
      queue = queue.filter(q => stats.wrong.includes(q.id));
      // Spaced repetition simulation: prioritize wrong questions
      if (queue.length === 0) {
        alert("No wrong questions to review!");
        return;
      }
    } else {
      // Shuffle for randomness
      queue = queue.sort(() => Math.random() - 0.5);
    }

    setCurrentQueue(queue);
    setCurrentIndex(0);
    setStudyFeedback(null);
    setExamAnswers({});
    setView(mode);
  };

  const handleStudyAnswer = (option, question) => {
    const isCorrect = option === question.correctAnswer;
    setStudyFeedback({ selected: option, isCorrect });
    
    setStats(prev => {
      const newStats = { ...prev };
      if (!newStats.answered.includes(question.id)) newStats.answered.push(question.id);
      
      if (isCorrect) {
        if (!newStats.correct.includes(question.id)) newStats.correct.push(question.id);
        newStats.wrong = newStats.wrong.filter(id => id !== question.id);
      } else {
        if (!newStats.wrong.includes(question.id)) newStats.wrong.push(question.id);
        newStats.correct = newStats.correct.filter(id => id !== question.id);
      }
      return newStats;
    });
  };

  const nextStudyQuestion = () => {
    if (currentIndex + 1 < currentQueue.length) {
      setCurrentIndex(prev => prev + 1);
      setStudyFeedback(null);
    } else {
      setView('dashboard');
    }
  };

  const handleExamAnswer = (option, questionId) => {
    setExamAnswers(prev => ({ ...prev, [questionId]: option }));
  };

  const submitExam = () => {
    // Update stats based on exam performance
    currentQueue.forEach(q => {
      const selected = examAnswers[q.id];
      const isCorrect = selected === q.correctAnswer;
      setStats(prev => {
        const newStats = { ...prev };
        if (!newStats.answered.includes(q.id)) newStats.answered.push(q.id);
        if (isCorrect) {
          if (!newStats.correct.includes(q.id)) newStats.correct.push(q.id);
          newStats.wrong = newStats.wrong.filter(id => id !== q.id);
        } else {
          if (!newStats.wrong.includes(q.id)) newStats.wrong.push(q.id);
          newStats.correct = newStats.correct.filter(id => id !== q.id);
        }
        return newStats;
      });
    });
    setView('results');
  };

  const renderDashboard = () => {
    const total = questionsData.length;
    const progress = Math.round((stats.answered.length / total) * 100) || 0;
    const successRate = stats.answered.length > 0 
      ? Math.round((stats.correct.length / stats.answered.length) * 100) 
      : 0;

    return (
      <div className="p-6 max-w-md mx-auto space-y-8">
        <h1 className="text-3xl font-bold text-white mb-2">Exam Prep</h1>
        
        {/* Stats Card */}
        <div className="bg-gray-800 p-5 rounded-2xl shadow-lg border border-gray-700">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-200">Your Progress</h2>
            <BarChart3 className="text-blue-400" />
          </div>
          <div className="w-full bg-gray-700 rounded-full h-3 mb-2">
            <div className="bg-blue-500 h-3 rounded-full" style={{ width: `${progress}%` }}></div>
          </div>
          <p className="text-sm text-gray-400 mb-4">{stats.answered.length} of {total} questions answered</p>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-900 p-3 rounded-xl text-center border border-gray-700">
              <span className="block text-2xl font-bold text-green-400">{successRate}%</span>
              <span className="text-xs text-gray-400">Success Rate</span>
            </div>
            <div className="bg-gray-900 p-3 rounded-xl text-center border border-gray-700">
              <span className="block text-2xl font-bold text-red-400">{stats.wrong.length}</span>
              <span className="text-xs text-gray-400">To Review</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4">
          <button onClick={() => startSession('study', 'all')} className="w-full flex items-center justify-between bg-blue-600 hover:bg-blue-700 p-4 rounded-xl transition shadow-lg">
            <div className="flex items-center gap-3 text-white font-medium text-lg">
              <BookOpen /> Study All
            </div>
            <ChevronRight className="text-blue-200" />
          </button>
          
          <button onClick={() => startSession('study', 'wrong')} className="w-full flex items-center justify-between bg-orange-600 hover:bg-orange-700 p-4 rounded-xl transition shadow-lg">
            <div className="flex items-center gap-3 text-white font-medium text-lg">
              <RotateCcw /> Review Mistakes
            </div>
            <ChevronRight className="text-orange-200" />
          </button>

          <button onClick={() => startSession('exam', 'all')} className="w-full flex items-center justify-between bg-purple-600 hover:bg-purple-700 p-4 rounded-xl transition shadow-lg">
            <div className="flex items-center gap-3 text-white font-medium text-lg">
              <CheckCircle /> Full Exam Mode
            </div>
            <ChevronRight className="text-purple-200" />
          </button>
        </div>
      </div>
    );
  };

  const renderStudyMode = () => {
    const q = currentQueue[currentIndex];
    if (!q) return null;

    return (
      <div className="flex flex-col h-screen max-w-md mx-auto bg-gray-900">
        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-900 sticky top-0">
          <button onClick={() => setView('dashboard')} className="p-2 bg-gray-800 rounded-full text-gray-300"><ArrowLeft size={20}/></button>
          <span className="text-sm font-semibold text-gray-400">Study Mode: {currentIndex + 1} / {currentQueue.length}</span>
          <div className="w-8"></div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 pb-24 space-y-6">
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 bg-gray-800 text-xs font-medium text-blue-400 rounded-full">{q.chapter}</span>
            <h2 className="text-xl font-bold text-white leading-snug">{q.question}</h2>
          </div>

          <div className="space-y-3">
            {q.options.map((opt, i) => {
              let btnClass = "w-full text-left p-4 rounded-xl border-2 transition font-medium text-gray-200 ";
              if (!studyFeedback) {
                btnClass += "bg-gray-800 border-gray-700 hover:border-blue-500 active:bg-gray-700";
              } else {
                if (opt === q.correctAnswer) btnClass += "bg-green-900/30 border-green-500 text-green-100";
                else if (studyFeedback.selected === opt) btnClass += "bg-red-900/30 border-red-500 text-red-100";
                else btnClass += "bg-gray-800 border-gray-800 opacity-50";
              }

              return (
                <button key={i} disabled={!!studyFeedback} onClick={() => handleStudyAnswer(opt, q)} className={btnClass}>
                  {opt}
                </button>
              );
            })}
          </div>

          {studyFeedback && (
            <div className="p-5 bg-gray-800 rounded-xl space-y-3 border border-gray-700 animate-in fade-in slide-in-from-bottom-4">
              <h3 className={`font-bold text-lg flex items-center gap-2 ${studyFeedback.isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                {studyFeedback.isCorrect ? <CheckCircle /> : <XCircle />}
                {studyFeedback.isCorrect ? 'Correct!' : 'Incorrect'}
              </h3>
              <p className="text-sm text-gray-300"><strong>Explanation:</strong> {q.explanations.correct}</p>
              {!studyFeedback.isCorrect && (
                <div className="mt-2 pt-2 border-t border-gray-700">
                  <p className="text-xs text-gray-400">Why your answer was wrong: <br/>{q.explanations.wrong.find(w => w.includes(studyFeedback.selected) || true)}</p>
                </div>
              )}
              <button onClick={nextStudyQuestion} className="w-full mt-4 bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition">
                {currentIndex + 1 === currentQueue.length ? 'Finish' : 'Next Question'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderExamMode = () => {
    const q = currentQueue[currentIndex];
    if (!q) return null;

    return (
      <div className="flex flex-col h-screen max-w-md mx-auto bg-gray-900">
        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-900 sticky top-0">
          <button onClick={() => setView('dashboard')} className="p-2 bg-gray-800 rounded-full text-gray-300"><ArrowLeft size={20}/></button>
          <div className="flex flex-col items-center">
            <span className="text-sm font-semibold text-purple-400">Exam Mode</span>
            <span className="text-xs text-gray-500">{currentIndex + 1} of {currentQueue.length}</span>
          </div>
          <div className="w-8"></div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 pb-24 space-y-6">
          <h2 className="text-xl font-bold text-white leading-snug">{q.question}</h2>
          
          <div className="space-y-3">
            {q.options.map((opt, i) => {
              const isSelected = examAnswers[q.id] === opt;
              return (
                <button 
                  key={i} 
                  onClick={() => handleExamAnswer(opt, q.id)} 
                  className={`w-full text-left p-4 rounded-xl border-2 transition font-medium ${isSelected ? 'bg-purple-900/40 border-purple-500 text-white' : 'bg-gray-800 border-gray-700 text-gray-300'}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 bg-gray-900 border-t border-gray-800 sticky bottom-0 flex gap-3">
           <button 
             disabled={currentIndex === 0} 
             onClick={() => setCurrentIndex(prev => prev - 1)} 
             className="flex-1 py-3 bg-gray-800 text-gray-300 rounded-xl font-semibold disabled:opacity-50"
           >
             Prev
           </button>
           {currentIndex + 1 === currentQueue.length ? (
             <button onClick={submitExam} className="flex-1 py-3 bg-purple-600 text-white rounded-xl font-semibold">Submit</button>
           ) : (
             <button onClick={() => setCurrentIndex(prev => prev + 1)} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-semibold">Next</button>
           )}
        </div>
      </div>
    );
  };

  const renderResults = () => {
    let score = 0;
    currentQueue.forEach(q => {
      if (examAnswers[q.id] === q.correctAnswer) score++;
    });
    const percentage = Math.round((score / currentQueue.length) * 100);
    
    let grade = 'F';
    if (percentage >= 90) grade = 'A';
    else if (percentage >= 80) grade = 'B';
    else if (percentage >= 70) grade = 'C';
    else if (percentage >= 60) grade = 'D';

    return (
      <div className="p-6 max-w-md mx-auto space-y-8 bg-gray-900 min-h-screen">
        <div className="text-center space-y-2 mt-8">
          <h1 className="text-4xl font-bold text-white">Exam Finished</h1>
          <p className="text-gray-400">Here is your performance summary</p>
        </div>

        <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 text-center space-y-4">
          <div className="text-6xl font-black text-purple-400">{percentage}%</div>
          <div className="flex justify-center gap-6">
            <div><span className="block text-2xl font-bold text-white">{score}/{currentQueue.length}</span><span className="text-xs text-gray-400">Score</span></div>
            <div><span className="block text-2xl font-bold text-white">{grade}</span><span className="text-xs text-gray-400">Grade</span></div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-bold text-white">Review Mistakes</h3>
          {currentQueue.filter(q => examAnswers[q.id] !== q.correctAnswer).map((q, i) => (
            <div key={i} className="bg-gray-800 p-4 rounded-xl border border-red-900/50 space-y-2">
              <p className="font-semibold text-gray-200">{q.question}</p>
              <p className="text-sm text-red-400">Your Answer: {examAnswers[q.id] || 'None'}</p>
              <p className="text-sm text-green-400">Correct: {q.correctAnswer}</p>
              <p className="text-xs text-gray-400 mt-2">{q.explanations.correct}</p>
            </div>
          ))}
          {score === currentQueue.length && <p className="text-green-400 text-center">Perfect score! No mistakes to review.</p>}
        </div>

        <button onClick={() => setView('dashboard')} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition">
          Return to Dashboard
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-900 selection:bg-blue-500/30">
      {view === 'dashboard' && renderDashboard()}
      {view === 'study' && renderStudyMode()}
      {view === 'exam' && renderExamMode()}
      {view === 'results' && renderResults()}
    </div>
  );
}