const game = {
  meat: null,
  coat: null,
  fry: null,
  topping: null
};

const gamePreview = document.querySelector('#game-preview');
const gameResult = document.querySelector('#game-result');
const gameProgressText = document.querySelector('#game-progress-text');
const gameProgressFill = document.querySelector('#game-progress-fill');
const gameCaption = document.querySelector('#game-preview-caption');
const gamePlateDescription = document.querySelector('#game-plate-desc');
const gameButtons = document.querySelectorAll('[data-game-field]');

const gameWords = {
  meat: { thin: '얇고 넓은', thick: '두툼한' },
  coat: { fine: '고운 빵가루', rough: '왕바삭 빵가루' },
  fry: { golden: '노릇하게 튀긴', deep: '진하게 튀긴' },
  topping: { plain: '기본', sauce: '소스를 듬뿍 올린', cheese: '치즈를 듬뿍 올린' }
};

function updateGame() {
  for (const field of Object.keys(game)) {
    gamePreview.dataset[field] = game[field] || 'none';
  }

  gameButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(game[button.dataset.gameField] === button.dataset.gameValue));
  });

  const chosen = Object.values(game).filter(Boolean).length;
  gameProgressText.textContent = `성장도 ${chosen} / 4`;
  gameProgressFill.style.width = `${chosen * 25}%`;

  if (chosen === 0) {
    gameCaption.textContent = '첫 번째 선택을 기다리는 돈가스예요.';
    gamePlateDescription.textContent = '아직 재료를 고르지 않은 돈가스 접시';
  } else {
    const current = [
      game.meat && gameWords.meat[game.meat],
      game.coat && gameWords.coat[game.coat],
      game.fry && gameWords.fry[game.fry],
      game.topping && gameWords.topping[game.topping]
    ].filter(Boolean);
    gameCaption.textContent = chosen === 4 ? '나만의 돈가스 완성! 다른 선택도 눌러 보세요.' : `${chosen}단계 성장했어요. 다음 재료도 골라 주세요!`;
    gamePlateDescription.textContent = `현재 선택: ${current.join(', ')}`;
  }
  document.querySelector('#game-3d-stage').setAttribute('aria-label', `${gamePlateDescription.textContent}. 방향키로 접시를 돌려 볼 수 있습니다`);

  if (chosen === 4) {
    const meat = game.meat === 'thick' ? '두툼한' : '얇고 바삭한';
    const finish = game.topping === 'cheese' ? '치즈' : game.topping === 'sauce' ? '소스' : '오리지널';
    const crisp = game.coat === 'rough' ? '왕바삭' : '고소한';
    document.querySelector('#game-result-title').textContent = `${meat} ${crisp} ${finish} 돈가스`;
    document.querySelector('#game-result-description').textContent = `${gameWords.coat[game.coat]}를 입혀 ${gameWords.fry[game.fry]} 뒤, ${gameWords.topping[game.topping]} 모습으로 완성했어요.`;
    gameResult.hidden = false;
  } else {
    gameResult.hidden = true;
  }

  window.dispatchEvent(new CustomEvent('tonkatsu:change', { detail: { ...game } }));
}

gameButtons.forEach((button) => {
  button.addEventListener('click', () => {
    game[button.dataset.gameField] = button.dataset.gameValue;
    updateGame();
  });
});

document.querySelector('#game-reset').addEventListener('click', () => {
  for (const field of Object.keys(game)) game[field] = null;
  updateGame();
  gameButtons[0].focus();
});

updateGame();
