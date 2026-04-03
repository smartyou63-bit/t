document.addEventListener('DOMContentLoaded', () => {
  const tabStudy = document.getElementById('tab-study');
  const tabGame = document.getElementById('tab-game');
  const viewStudy = document.getElementById('view-study');
  const viewGame = document.getElementById('view-game');
  
  const danSelector = document.getElementById('dan-selector');
  const danTitle = document.getElementById('dan-title');
  const danList = document.getElementById('dan-list');
  
  const scoreEl = document.getElementById('score');
  const comboTextEl = document.getElementById('combo-text');
  const quizContainer = document.querySelector('.quiz-container');
  const quizQuestion = document.getElementById('quiz-question');
  const quizOptions = document.getElementById('quiz-options');
  const btnStartGame = document.getElementById('btn-start-game');

  const rainbowColors = ['#ff6b6b', '#feca57', '#1dd1a1', '#5f27cd', '#54a0ff', '#ff9f43', '#ee5253', '#0abde3'];

  // State
  let gameState = {
    score: 0,
    combo: 0,
    isPlaying: false,
    currentQ: null,
    questionsCount: 0
  };

  // ----- Tabs -----
  tabStudy.addEventListener('click', () => switchTab('study'));
  tabGame.addEventListener('click', () => switchTab('game'));

  function switchTab(tab) {
    if (tab === 'study') {
      tabStudy.classList.add('active');
      tabGame.classList.remove('active');
      viewStudy.classList.add('active');
      viewGame.classList.remove('active');
    } else {
      tabGame.classList.add('active');
      tabStudy.classList.remove('active');
      viewGame.classList.add('active');
      viewStudy.classList.remove('active');
    }
  }

  // ----- Study Mode -----
  function initStudyMode() {
    for (let i = 2; i <= 9; i++) {
      const btn = document.createElement('button');
      btn.className = 'dan-btn bounce';
      btn.textContent = `${i}`;
      btn.style.backgroundColor = rainbowColors[i - 2];
      btn.style.boxShadow = `0 4px 0 ${darkenColor(rainbowColors[i - 2], 40)}`;
      
      btn.addEventListener('click', () => showDan(i, btn.style.backgroundColor));
      danSelector.appendChild(btn);
    }
  }

  function showDan(dan, color) {
    danTitle.textContent = `⭐ ${dan}단 ⭐`;
    danTitle.style.color = color;
    danList.innerHTML = '';
    
    danTitle.classList.remove('tada');
    void danTitle.offsetWidth;
    danTitle.classList.add('tada');

    for (let i = 1; i <= 9; i++) {
      const row = document.createElement('div');
      row.className = 'dan-item';
      
      const text = document.createElement('span');
      text.textContent = `${dan} x ${i} = ${dan * i}`;
      
      const audioBtn = document.createElement('button');
      audioBtn.className = 'voice-btn';
      audioBtn.textContent = '🔊';
      audioBtn.title = '읽어주기';
      audioBtn.onclick = () => speak(`${dan} 곱하기 ${i}는 ${dan * i}`);

      row.appendChild(text);
      row.appendChild(audioBtn);
      danList.appendChild(row);
    }
  }

  // Text-To-Speech
  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel(); // Stop any currently playing
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ko-KR';
    utterance.rate = 1.0; 
    utterance.pitch = 1.3; 
    window.speechSynthesis.speak(utterance);
  }

  // ----- Game Mode -----
  btnStartGame.addEventListener('click', startGame);

  function startGame() {
    gameState = { score: 0, combo: 0, isPlaying: true, questionsCount: 0 };
    updateScoreBoard();
    btnStartGame.style.display = 'none';
    quizContainer.style.display = 'block';
    nextQuestion();
  }

  function nextQuestion() {
    if (gameState.questionsCount >= 10) {
      endGame();
      return;
    }

    const num1 = Math.floor(Math.random() * 8) + 2; 
    const num2 = Math.floor(Math.random() * 9) + 1; 
    const answer = num1 * num2;
    
    gameState.currentQ = { num1, num2, answer };
    gameState.questionsCount++;

    quizQuestion.textContent = `${num1} x ${num2} = ?`;
    
    const options = new Set([answer]);
    // Generate valid random wrong options
    while(options.size < 4) {
      const wrongAnswer = (Math.floor(Math.random() * 8) + 2) * (Math.floor(Math.random() * 9) + 1);
      options.add(wrongAnswer);
    }
    
    const optionsArray = Array.from(options).sort(() => Math.random() - 0.5);
    
    quizOptions.innerHTML = '';
    optionsArray.forEach((opt, index) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.textContent = opt;
      btn.style.color = darkenColor(rainbowColors[index % rainbowColors.length], 20);
      btn.addEventListener('click', () => checkAnswer(opt, btn));
      quizOptions.appendChild(btn);
    });
  }

  function checkAnswer(selectedAnswer, btn) {
    if (!gameState.isPlaying) return;

    if (selectedAnswer === gameState.currentQ.answer) {
      // Correct
      document.body.classList.add('correct-flash');
      setTimeout(() => document.body.classList.remove('correct-flash'), 500);
      
      gameState.score += 10;
      gameState.combo++;
      updateScoreBoard();
      
      if (window.confetti) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.7 },
          colors: rainbowColors
        });
      }

      setTimeout(nextQuestion, 800);
    } else {
      // Wrong
      document.body.classList.add('incorrect-flash');
      quizContainer.classList.add('shake');
      setTimeout(() => {
        document.body.classList.remove('incorrect-flash');
        quizContainer.classList.remove('shake');
      }, 500);
      
      gameState.combo = 0;
      updateScoreBoard();
    }
  }

  function updateScoreBoard() {
    scoreEl.textContent = gameState.score;
    if (gameState.combo > 1) {
      const messages = ["좋았어!", "최고야!", "천재발견!", "불타오르네!🔥", "우주최강!"];
      comboTextEl.textContent = `${gameState.combo}연속 정답! ${messages[Math.min(gameState.combo - 2, messages.length - 1)]}`;
    } else {
      comboTextEl.textContent = '';
    }
  }

  function endGame() {
    gameState.isPlaying = false;
    quizQuestion.textContent = `축하해! 총 ${gameState.score}점! 🌟`;
    quizOptions.innerHTML = '';
    btnStartGame.style.display = 'block';
    btnStartGame.textContent = '다시 하기 🚀';
    
    if (window.confetti) {
      const duration = 3000;
      const end = Date.now() + duration;
      (function frame() {
        confetti({
          particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, colors: rainbowColors
        });
        confetti({
          particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors: rainbowColors
        });
        if (Date.now() < end) requestAnimationFrame(frame);
      }());
    }
  }

  // Utility to darken hex color for borders/shadows
  function darkenColor(hex, percent) {
    let num = parseInt(hex.replace('#',''), 16),
    amt = Math.round(2.55 * percent),
    R = (num >> 16) - amt,
    B = (num >> 8 & 0x00FF) - amt,
    G = (num & 0x0000FF) - amt;
    return '#' + (0x1000000 + (R<255?R<1?0:R:255)*0x10000 + (B<255?B<1?0:B:255)*0x100 + (G<255?G<1?0:G:255)).toString(16).slice(1);
  }

  initStudyMode();
});
