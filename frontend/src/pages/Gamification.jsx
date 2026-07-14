import { useState } from 'react';
import { useNotifications } from '../contexts/NotificationContext';
import './Gamification.css';

export default function Gamification() {
  const { addToast } = useNotifications();
  const [xp, setXp] = useState(2450);
  const [triviaAnswer, setTriviaAnswer] = useState(null);
  const [triviaStatus, setTriviaStatus] = useState('unanswered'); // 'unanswered', 'correct', 'incorrect'

  // Confetti helper state
  const [showConfetti, setShowConfetti] = useState(false);

  // Predictions state
  const [predictions, setPredictions] = useState({
    match1: null, // 'brazil', 'draw', 'france'
    match2: null, // 'argentina', 'draw', 'germany'
  });

  // Checkpoints passport checkpoints
  const [checkpoints, setCheckpoints] = useState([
    { id: 'gate_b', name: 'Turnstile Gate B Scanner', scanned: true, xp: 100 },
    { id: 'sec_114', name: 'Section 114 Eco-Refill Stn', scanned: false, xp: 150 },
    { id: 'mega_store', name: 'Stadium Megastore QR Code', scanned: false, xp: 150 },
    { id: 'monument', name: 'Fan Zone Trophy Pedestal', scanned: false, xp: 200 },
  ]);

  const triggerCelebration = (earnedXp) => {
    setXp(prev => prev + earnedXp);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
  };

  const handleTriviaAnswer = (ans) => {
    if (triviaStatus !== 'unanswered') return;
    setTriviaAnswer(ans);
    if (ans === '1994') {
      setTriviaStatus('correct');
      triggerCelebration(150);
      addToast('🎉 Correct Answer! +150 XP. USA hosted their first World Cup in 1994. Good job!', 'success');
    } else {
      setTriviaStatus('incorrect');
      addToast('❌ Incorrect Answer. Try again on tomorrow\'s challenge!', 'danger');
    }
  };

  const handleScanCheckpoint = (idx) => {
    const cp = checkpoints[idx];
    if (cp.scanned) return;

    const updated = [...checkpoints];
    updated[idx].scanned = true;
    setCheckpoints(updated);

    triggerCelebration(cp.xp);
    addToast(`⚡ Checkpoint Unlocked! +${cp.xp} XP at ${cp.name}.`, 'success');
  };

  const handlePredict = (match, choice) => {
    setPredictions(prev => ({ ...prev, [match]: choice }));
    triggerCelebration(50);
    addToast('🔮 Prediction Locked! +50 XP registered in the Global League.', 'success');
  };

  return (
    <div className="gamification-page animate-fade-in">
      {/* Dynamic Confetti celebration shower */}
      {showConfetti && (
        <div className="confetti-overlay">
          <div className="celebration-text animate-bounce-in">GOAL!!! ⚽🏆</div>
          <div className="confetti-particles">
            {Array.from({length: 40}).map((_, idx) => (
              <span key={idx} style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                backgroundColor: ['var(--fifa-gold)', 'var(--fifa-green-accent)', 'var(--fifa-blue)', 'var(--fifa-crimson)'][idx % 4]
              }}></span>
            ))}
          </div>
        </div>
      )}

      {/* Header Profile Stats */}
      <div className="passport-header card-glass">
        <div className="passport-profile">
          <div className="passport-avatar">🧑‍💻</div>
          <div>
            <h2>Alex Morgan</h2>
            <span style={{fontSize:'var(--font-size-xs)', color:'var(--text-secondary)'}}>Global Fan Passport #USA-9830</span>
          </div>
        </div>

        <div className="passport-stats">
          <div className="xp-progress-container">
            <div className="xp-values">
              <strong>Level 4 Fan</strong>
              <span>{xp} / 3000 XP</span>
            </div>
            <div className="xp-bar-outer">
              <div className="xp-bar-inner" style={{width: `${(xp / 3000) * 100}%`}}></div>
            </div>
          </div>

          <div className="passport-rank-badge">
            <span style={{fontSize:10, color:'var(--text-muted)'}}>WORLDWIDE RANK</span>
            <strong>#421</strong>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="gamification-grid">
        
        {/* Left column */}
        <div className="gamification-col">
          {/* Daily Trivia */}
          <div className="card">
            <h3 className="chart-title">❓ Daily Trivia Challenge</h3>
            <p style={{fontSize:'var(--font-size-sm)', color:'var(--text-secondary)', marginBottom:'var(--space-3)'}}>
              Answer correctly to earn +150 XP towards your level progression:
            </p>
            <div className="trivia-question-box">
              <strong>In what year did the United States first host the FIFA World Cup?</strong>
              <div className="trivia-answers">
                <button
                  className={`trivia-btn ${triviaAnswer === '1970' ? 'incorrect' : ''} ${triviaStatus !== 'unanswered' ? 'disabled' : ''}`}
                  onClick={() => handleTriviaAnswer('1970')}
                  disabled={triviaStatus !== 'unanswered'}
                >
                  1970
                </button>
                <button
                  className={`trivia-btn ${triviaAnswer === '1994' ? 'correct' : ''} ${triviaStatus !== 'unanswered' ? 'disabled' : ''}`}
                  onClick={() => handleTriviaAnswer('1994')}
                  disabled={triviaStatus !== 'unanswered'}
                >
                  1994 {triviaStatus === 'correct' && '✓'}
                </button>
                <button
                  className={`trivia-btn ${triviaAnswer === '2014' ? 'incorrect' : ''} ${triviaStatus !== 'unanswered' ? 'disabled' : ''}`}
                  onClick={() => handleTriviaAnswer('2014')}
                  disabled={triviaStatus !== 'unanswered'}
                >
                  2014
                </button>
              </div>
            </div>
          </div>

          {/* Predictor League */}
          <div className="card">
            <h3 className="chart-title">🔮 Prediction League</h3>
            <div className="predictions-list">
              {/* Match 1 */}
              <div className="prediction-match">
                <div className="predict-header">
                  <span>⚽ Quarter-Finals • July 10</span>
                  <span>+50 XP</span>
                </div>
                <div className="predict-teams">
                  <strong>Brazil 🇧🇷</strong> vs <strong>France 🇫🇷</strong>
                </div>
                <div className="predict-choices">
                  <button className={`choice-btn ${predictions.match1 === 'brazil' ? 'selected' : ''}`} onClick={() => handlePredict('match1', 'brazil')}>
                    🇧🇷 Brazil Win
                  </button>
                  <button className={`choice-btn ${predictions.match1 === 'draw' ? 'selected' : ''}`} onClick={() => handlePredict('match1', 'draw')}>
                    🤝 Draw
                  </button>
                  <button className={`choice-btn ${predictions.match1 === 'france' ? 'selected' : ''}`} onClick={() => handlePredict('match1', 'france')}>
                    🇫🇷 France Win
                  </button>
                </div>
              </div>

              {/* Match 2 */}
              <div className="prediction-match">
                <div className="predict-header">
                  <span>⚽ Quarter-Finals • July 11</span>
                  <span>+50 XP</span>
                </div>
                <div className="predict-teams">
                  <strong>Argentina 🇦🇷</strong> vs <strong>Germany 🇩🇪</strong>
                </div>
                <div className="predict-choices">
                  <button className={`choice-btn ${predictions.match2 === 'argentina' ? 'selected' : ''}`} onClick={() => handlePredict('match2', 'argentina')}>
                    🇦🇷 Argentina Win
                  </button>
                  <button className={`choice-btn ${predictions.match2 === 'draw' ? 'selected' : ''}`} onClick={() => handlePredict('match2', 'draw')}>
                    🤝 Draw
                  </button>
                  <button className={`choice-btn ${predictions.match2 === 'germany' ? 'selected' : ''}`} onClick={() => handlePredict('match2', 'germany')}>
                    🇩🇪 Germany Win
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="gamification-col">
          {/* Digital Passport Scanner Checkpoints */}
          <div className="card">
            <h3 className="chart-title">🎫 Digital Checkpoints Passport</h3>
            <p style={{fontSize:'var(--font-size-xs)', color:'var(--text-secondary)', marginBottom:'var(--space-3)'}}>
              Scan physical QR codes placed inside host stadiums to check in and verify your attendance.
            </p>
            <div className="checkpoints-list">
              {checkpoints.map((cp, idx) => (
                <div key={cp.id} className={`checkpoint-row ${cp.scanned ? 'scanned' : ''}`}>
                  <div>
                    <span className="chk-status">{cp.scanned ? '✅' : '⬜'}</span>
                    <span className="chk-name">{cp.name}</span>
                  </div>
                  {!cp.scanned ? (
                    <button className="btn btn-secondary btn-sm" onClick={() => handleScanCheckpoint(idx)}>
                      Scan QR (+{cp.xp} XP)
                    </button>
                  ) : (
                    <span className="badge badge-success">Stamped</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Achievement Badges */}
          <div className="card">
            <h3 className="chart-title">🎖️ Earned Badges</h3>
            <div className="badges-grid">
              <div className="badge-item">
                <span className="badge-logo-icon">🏟️</span>
                <strong>Stadium Wanderer</strong>
                <span>Visit 2 stadiums</span>
              </div>
              <div className="badge-item">
                <span className="badge-logo-icon">🎓</span>
                <strong>Trivia Guru</strong>
                <span>Correct answers x5</span>
              </div>
              <div className="badge-item">
                <span className="badge-logo-icon">🌱</span>
                <strong>Eco Fan</strong>
                <span>Use 3 water stations</span>
              </div>
              <div className="badge-item locked">
                <span className="badge-logo-icon">🔮</span>
                <strong>World Cup Oracle</strong>
                <span>Lock 10 predictions</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
