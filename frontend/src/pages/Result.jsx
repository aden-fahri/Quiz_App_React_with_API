import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

function Result() {
  const { resultId } = useParams();
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/quiz/result/${resultId}`)
      .then(res => {
        setResult(res.data.data);
      })
      .catch(err => {
        console.error('Gagal mengambil hasil:', err);
      })
      .finally(() => setLoading(false));
  }, [resultId]);

  if (loading || !result) {
    return (
      <div className="container" style={{ textAlign: 'center', marginTop: '120px' }}>
        <h2 className="text-muted">Memuat hasil...</h2>
      </div>
    );
  }

  // Warna skor berdasarkan nilai
  const scoreColor =
    result.score >= 80 ? '#22c55e' :
      result.score >= 50 ? '#f59e0b' : '#ef4444';

  const message =
    result.score >= 80 ? "Luar Biasa!" :
      result.score >= 50 ? "Bagus! Terus Belajar" :
        "Ayo Coba Lagi!";

  return (
    <div className="container" style={{ maxWidth: '800px', margin: '0 auto' }}>

      {/* Score Card */}
      <div className="card" style={{
        textAlign: 'center',
        padding: '40px 20px',
        borderTop: `8px solid ${scoreColor}`
      }}>
        <h1 style={{ fontSize: '18px', color: '#64748b', marginBottom: '10px' }}>
          Hasil Quiz Kamu
        </h1>

        <div style={{
          fontSize: '72px',
          fontWeight: '800',
          color: scoreColor,
          margin: '20px 0'
        }}>
          {result.score}%
        </div>

        <p style={{ fontSize: '20px', fontWeight: '600' }}>
          {message}
        </p>
      </div>

      {/* Statistik */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px',
        margin: '30px 0'
      }}>
        <div className="card" style={{ textAlign: 'center', padding: '25px' }}>
          <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>Benar</div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#22c55e' }}>
            {result.correct_answers}
          </div>
        </div>

        <div className="card" style={{ textAlign: 'center', padding: '25px' }}>
          <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>Salah</div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#ef4444' }}>
            {result.total_questions - result.correct_answers}
          </div>
        </div>
      </div>

      {/* Review Jawaban */}
      <h2 style={{ marginBottom: '20px', fontSize: '24px', fontWeight: '700' }}>
        Review Jawaban
      </h2>

      {result.questions.map((item, idx) => (
        <div key={idx} className="card" style={{ padding: '25px', marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
            <span className="badge">Soal {idx + 1}</span>
            {item.is_correct ? (
              <span style={{ color: '#166534', fontWeight: '600' }}>✅ Benar</span>
            ) : (
              <span style={{ color: '#991b1b', fontWeight: '600' }}>❌ Salah</span>
            )}
          </div>

          <h3 style={{ fontSize: '18px', lineHeight: '1.6', marginBottom: '20px' }}>
            {item.question_text}
          </h3>

          <div style={{ fontSize: '15px', lineHeight: '1.7' }}>
            <p>
              <strong>Jawaban Kamu:</strong> {item.user_answer || '(Tidak dijawab)'}
            </p>

            {!item.is_correct && (
              <p style={{ color: '#166534' }}>
                <strong>Jawaban Benar:</strong> {item.correct_answer}
              </p>
            )}

            {item.explanation && (
              <div style={{
                marginTop: '20px',
                padding: '15px',
                backgroundColor: '#f8fafc',
                borderRadius: '10px',
                fontSize: '14px'
              }}>
                <strong>Penjelasan:</strong> {item.explanation}
              </div>
            )}
          </div>
        </div>
      ))}

      {/* Tombol Kembali */}
      <div style={{ textAlign: 'center', marginTop: '40px' }}>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/')}
          style={{ padding: '14px 40px', fontSize: '16px' }}
        >
          Kembali ke Menu Utama
        </button>
      </div>
    </div>
  );
}

export default Result;