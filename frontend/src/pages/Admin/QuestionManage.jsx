import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAdminQuestions, getAdminCategories, createQuestion, updateQuestion, deleteQuestion } from '../../services/api';

function QuestionManage() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const initialFormState = {
    category_id: '',
    question_text: '',
    explanation: '',
    points: 10,
    time_limit: 30,
    options: [
      { option_text: '', is_correct: false },
      { option_text: '', is_correct: false },
      { option_text: '', is_correct: false },
      { option_text: '', is_correct: false }
    ]
  };

  const [formData, setFormData] = useState(initialFormState);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [qRes, cRes] = await Promise.all([getAdminQuestions(), getAdminCategories()]);
      setQuestions(qRes.data);
      setCategories(cRes.data);
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.options.some(opt => opt.is_correct)) {
      setErrorMsg('Pilih satu jawaban yang benar!');
      return;
    }
    if (!formData.options.every(opt => opt.option_text.trim() !== '')) {
      setErrorMsg('Semua pilihan jawaban harus diisi!');
      return;
    }

    // Ensure numeric types and include defaults
    const dataToSubmit = {
      ...formData,
      category_id: parseInt(formData.category_id) || null,
      points: parseInt(formData.points) || 0,
      time_limit: parseInt(formData.time_limit) || 30,
      is_active: true
    };

    setIsSubmitting(true);
    try {
      if (isEditing) {
        await updateQuestion(formData.id, dataToSubmit);
      } else {
        await createQuestion(dataToSubmit);
      }
      setShowModal(false);
      setFormData(initialFormState);
      fetchData();
    } catch (error) {
      const msg = error.response?.data?.message || 'Gagal menyimpan soal. Silakan periksa koneksi atau input Anda.';
      setErrorMsg(msg);
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Hapus soal ini?')) {
      try {
        await deleteQuestion(id);
        fetchData();
      } catch (err) { console.error('Gagal menghapus'); }
    }
  };

  const handleEdit = (q) => {
    setFormData({
      id: q.id,
      category_id: q.category_id,
      question_text: q.question_text,
      explanation: q.explanation || '',
      points: q.points,
      time_limit: q.time_limit,
      options: q.options.map(o => ({ id: o.id, option_text: o.option_text, is_correct: !!o.is_correct }))
    });
    setIsEditing(true);
    setShowModal(true);
  };

  // Group questions by category
  const groupedQuestions = categories.map(cat => ({
    ...cat,
    questions: questions.filter(q => q.category_id === cat.id)
  })).filter(cat => cat.questions.length > 0);

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <button onClick={() => navigate('/admin')} className="btn btn-outline" style={{ padding: '8px 16px', marginBottom: '10px' }}>
            ← Kembali
          </button>
          <h1 style={{ fontSize: '28px', fontWeight: '800' }}>Manajemen Soal</h1>
        </div>
        <button onClick={() => { setIsEditing(false); setFormData(initialFormState); setShowModal(true); }} className="btn btn-primary">
          + Tambah Soal
        </button>
      </div>

      <div className="grouped-questions">
        {groupedQuestions.length === 0 && questions.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            Belum ada soal yang dibuat. Klik "+ Tambah Soal" untuk memulai.
          </div>
        )}

        {groupedQuestions.map(group => (
          <div key={group.id} className="category-group" style={{ marginBottom: '40px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px', borderBottom: '2px solid var(--primary)', paddingBottom: '8px' }}>

              <h2 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--primary)' }}>{group.name}</h2>
              <span className="badge" style={{ background: '#e0e7ff', color: '#4338ca', fontSize: '12px' }}>{group.questions.length} Soal</span>
            </div>

            <div className="questions-list" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {group.questions.map((q) => (
                <div key={q.id} className="card" style={{ padding: '0', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                  <div
                    onClick={() => setExpandedId(expandedId === q.id ? null : q.id)}
                    style={{ padding: '16px 20px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', gap: '10px', marginBottom: '8px' }}>
                        <span className="badge" style={{ background: '#f1f5f9', color: '#64748b' }}>{q.points} Poin</span>
                        <span className="badge" style={{ background: '#fff7ed', color: '#c2410c' }}>{q.time_limit} Detik</span>
                      </div>
                      <h3 style={{ fontSize: '15px', fontWeight: '700', lineHeight: '1.5' }}>{q.question_text}</h3>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', marginLeft: '15px' }}>
                      <button onClick={(e) => { e.stopPropagation(); handleEdit(q); }} className="btn btn-outline" style={{ padding: '5px 10px', fontSize: '12px', minWidth: '60px' }}>Edit</button>
                      <button onClick={(e) => { e.stopPropagation(); handleDelete(q.id); }} className="btn btn-outline" style={{ padding: '5px 10px', fontSize: '12px', color: '#ef4444', borderColor: '#fee2e2', minWidth: '60px' }}>Hapus</button>
                    </div>
                  </div>

                  {expandedId === q.id && (
                    <div style={{ padding: '0 20px 20px', background: '#f8fafc', borderTop: '1px solid var(--border)' }}>
                      <div style={{ marginTop: '15px' }}>
                        <p style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Pilihan Jawaban:</p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          {q.options.map((opt, oIdx) => (
                            <div key={oIdx} style={{ padding: '10px 12px', background: opt.is_correct ? '#dcfce7' : 'white', border: '1px solid', borderColor: opt.is_correct ? '#86efac' : '#e2e8f0', borderRadius: '8px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <span style={{ fontSize: '14px' }}>{opt.is_correct ? '✅' : '⚪'}</span>
                              <span style={{ color: opt.is_correct ? '#166534' : '#475569', fontWeight: opt.is_correct ? '600' : '400' }}>{opt.option_text}</span>
                            </div>
                          ))}
                        </div>
                        {q.explanation && (
                          <div style={{ marginTop: '15px', padding: '12px', background: '#fffbeb', borderRadius: '8px', fontSize: '13px', border: '1px solid #fef3c7', color: '#92400e' }}>
                            <strong>💡 Penjelasan:</strong> {q.explanation}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Handle questions without valid category */}
        {questions.filter(q => !categories.some(cat => cat.id === q.category_id)).length > 0 && (
          <div className="category-group" style={{ marginBottom: '40px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px', borderBottom: '2px solid #94a3b8', paddingBottom: '8px' }}>

              <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#64748b' }}>Tanpa Kategori</h2>
            </div>
            <div className="questions-list" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {questions.filter(q => !categories.some(cat => cat.id === q.category_id)).map((q) => (
                <div key={q.id} className="card" style={{ padding: '0', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                   <div
                    onClick={() => setExpandedId(expandedId === q.id ? null : q.id)}
                    style={{ padding: '16px 20px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', gap: '10px', marginBottom: '8px' }}>
                        <span className="badge" style={{ background: '#f1f5f9', color: '#64748b' }}>{q.points} Poin</span>
                      </div>
                      <h3 style={{ fontSize: '15px', fontWeight: '700', lineHeight: '1.5' }}>{q.question_text}</h3>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', marginLeft: '15px' }}>
                      <button onClick={(e) => { e.stopPropagation(); handleEdit(q); }} className="btn btn-outline" style={{ padding: '5px 10px', fontSize: '12px', minWidth: '60px' }}>Edit</button>
                      <button onClick={(e) => { e.stopPropagation(); handleDelete(q.id); }} className="btn btn-outline" style={{ padding: '5px 10px', fontSize: '12px', color: '#ef4444', borderColor: '#fee2e2', minWidth: '60px' }}>Hapus</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '750px', borderRadius: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: '800' }}>{isEditing ? 'Edit Soal' : 'Tambah Soal Baru'}</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#94a3b8' }}>&times;</button>
            </div>

            {errorMsg && (
              <div style={{ marginBottom: '20px', padding: '12px', background: '#fee2e2', color: '#b91c1c', borderRadius: '10px', fontSize: '14px', fontWeight: '600', border: '1px solid #fecaca' }}>
                ⚠️ {errorMsg}
              </div>
            )}
            
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
                <div className="form-group">
                  <label className="form-label">KATEGORI</label>
                  <select className="form-input" value={formData.category_id} onChange={e => setFormData({ ...formData, category_id: e.target.value })} required>
                    <option value="">Pilih Kategori</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">POIN</label>
                  <input type="number" className="form-input" value={formData.points} onChange={e => setFormData({ ...formData, points: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">WAKTU (DETIK)</label>
                  <input type="number" className="form-input" value={formData.time_limit} onChange={e => setFormData({ ...formData, time_limit: e.target.value })} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">TEKS SOAL</label>
                <textarea className="form-input" rows="3" value={formData.question_text} onChange={e => setFormData({ ...formData, question_text: e.target.value })} required placeholder="Ketikkan pertanyaan di sini..."></textarea>
              </div>

              <div className="form-group">
                <label className="form-label">PILIHAN JAWABAN (Centang yang benar)</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  {formData.options.map((opt, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '10px', alignItems: 'center', padding: '10px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                      <input
                        type="radio"
                        name="correct_answer"
                        checked={opt.is_correct}
                        onChange={() => {
                          const newOpts = formData.options.map((o, i) => ({ ...o, is_correct: i === idx }));
                          setFormData({ ...formData, options: newOpts });
                        }}
                        style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                      />
                      <input
                        className="form-input"
                        placeholder={`Pilihan ${idx + 1}`}
                        value={opt.option_text}
                        onChange={e => {
                          const newOpts = [...formData.options];
                          newOpts[idx].option_text = e.target.value;
                          setFormData({ ...formData, options: newOpts });
                        }}
                        required
                        style={{ border: 'none', background: 'transparent', padding: '5px' }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">PENJELASAN (OPSIONAL)</label>
                <textarea className="form-input" rows="2" value={formData.explanation} onChange={e => setFormData({ ...formData, explanation: e.target.value })} placeholder="Berikan penjelasan untuk jawaban yang benar..."></textarea>
              </div>

              <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline" style={{ flex: 1, padding: '12px' }}>Batal</button>
                <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ flex: 1, padding: '12px' }}>
                  {isSubmitting ? 'Menyimpan...' : (isEditing ? 'Simpan Perubahan' : 'Tambah Soal')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default QuestionManage;
