import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

function Quiz() {
  const { categoryId } = useParams();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [answered, setAnswered] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/quiz/questions?category_id=${categoryId}&limit=5`)
      .then(res => {
        setQuestions(res.data.data || []);
      })
      .catch(err => console.error('Gagal mengambil soal:', err))
      .finally(() => setLoading(false));
  }, [categoryId]);

  useEffect(() => {
    if (timeLeft <= 0) {
      handleNext();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, currentIndex]);

  const currentQuestion = questions[currentIndex];

  const handleSelect = (optionId) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: optionId
    }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setTimeLeft(30);
      setAnswered(false);
    } else {
      submitQuiz();
    }
  };

  const submitQuiz = async () => {
    setSubmitting(true);
    try {
      const res = await api.post('/quiz/submit', {
        category_id: parseInt(categoryId),
        answers: selectedAnswers,
        time_taken: 200
      });
      navigate(`/result/${res.data.result.quiz_result_id}`);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="container" style={{ textAlign: 'center', marginTop: '100px' }}><h2 className="text-muted">Loading soal...</h2></div>;

  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="container" style={{ maxWidth: '750px' }}>
      {/* Progress Card */}
      <div className="card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
          <span className="badge" style={{ background: '#f1f5f9', color: '#64748b' }}>
            Soal {currentIndex + 1} dari {questions.length}
          </span>
          <span className={`timer ${timeLeft <= 10 ? 'danger' : ''}`}>
            {timeLeft}s
          </span>
        </div>
        <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
          <div className="progress-fill" style={{ width: `${progress}%`, height: '100%', background: 'var(--gradient)' }}></div>
        </div>
      </div>

      {/* Question Card */}
      <div className="card">
        <h2 style={{ marginBottom: '25px', fontSize: '20px', fontWeight: '700', lineHeight: '1.5' }}>
          {currentQuestion.question_text}
        </h2>

        <div className="options-list">
          {currentQuestion.options.map(opt => (
            <button
              key={opt.id}
              className={`option ${selectedAnswers[currentQuestion.id] === opt.id ? 'selected' : ''}`}
              onClick={() => handleSelect(opt.id)}
              disabled={answered}
            >
              {opt.option_text}
            </button>
          ))}
        </div>
      </div>

      {/* Action Button */}
      <button
        className="btn btn-primary"
        style={{ width: '100%', padding: '16px' }}
        onClick={handleNext}
        disabled={submitting || (!selectedAnswers[currentQuestion.id] && !answered)}
      >
        {submitting ? "Mengirim..." : currentIndex === questions.length - 1 ? "Selesai & Lihat Hasil" : "Soal Selanjutnya →"}
      </button>
    </div>
  );
}

export default Quiz;