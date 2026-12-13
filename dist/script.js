const projects = {
  world: {
    title: '이인호의 돈까스 세상',
    image: './assets/cutlet-set-upscaled-v2.jpg',
    alt: '밥과 반찬을 곁들인 돈까스 정식',
    summary: '사진과 따뜻한 색으로 돈까스의 여러 매력을 담은 웹 무드보드',
    description: '다섯 장의 돈까스 사진을 크림색, 황금색, 소스 갈색과 함께 엮은 포트폴리오 웹사이트입니다.',
    why: '돈까스의 바삭한 느낌과 한 접시마다 다른 모습을 한곳에서 보여주기 위해 만들었습니다.',
    how: '첫 화면에서 아래로 내려 작품 카드를 고르세요. 카드를 누르면 사진과 작업 설명을 볼 수 있습니다.',
    improve: '더 선명한 사진과 각 사진에 얽힌 이야기를 추가하고 싶습니다.',
    url: './'
  },
  inside: {
    title: '바삭한 단면', image: './assets/cutlet-closeup-upscaled.jpg', alt: '속이 보이는 돈까스 단면',
    summary: '잘린 한 조각으로 보는 돈까스의 속',
    description: '돈까스를 잘랐을 때 보이는 속과 튀김옷의 질감을 중심으로 정리한 사진 작품입니다.',
    why: '겉모습만 볼 때와 다른 돈까스의 단면을 보여주고 싶었습니다.',
    how: '작품 열기를 누르면 원본 사진을 새 탭에서 볼 수 있습니다.',
    improve: '단면이 더 또렷하게 보이는 고화질 사진으로 바꾸고 싶습니다.',
    url: './assets/cutlet-closeup-upscaled.jpg'
  },
  plate: {
    title: '한 접시의 조합', image: './assets/assorted-cutlet-upscaled.jpg', alt: '곁들임과 함께 담긴 튀김 요리',
    summary: '곁들임과 접시 무늬가 만드는 분위기',
    description: '음식뿐 아니라 곁들임과 접시의 무늬까지 함께 보이는 사진 작품입니다.',
    why: '한 접시 안에서 음식과 그릇이 어울리는 모습을 담고 싶었습니다.',
    how: '작품 열기를 누르면 원본 사진을 새 탭에서 볼 수 있습니다.',
    improve: '접시 전체가 더 선명하게 보이도록 사진의 크기와 밝기를 개선하고 싶습니다.',
    url: './assets/assorted-cutlet-upscaled.jpg'
  },
  cheese: {
    title: '고소한 토핑', image: './assets/cheese-cutlet-upscaled.jpg', alt: '치즈를 올린 돈까스와 밥',
    summary: '치즈가 더해진 돈까스 한 그릇',
    description: '돈까스 위에 올린 치즈와 함께 담긴 밥, 소스를 보여주는 사진 작품입니다.',
    why: '토핑 하나로 달라지는 돈까스의 모습을 보여주고 싶었습니다.',
    how: '작품 열기를 누르면 원본 사진을 새 탭에서 볼 수 있습니다.',
    improve: '토핑이 더 잘 보이는 구도의 사진도 추가하고 싶습니다.',
    url: './assets/cheese-cutlet-upscaled.jpg'
  },
  sauce: {
    title: '소스의 색', image: './assets/sauce-cutlet-upscaled.jpg', alt: '소스를 올린 돈까스와 밥, 샐러드',
    summary: '짙은 소스가 완성한 한 접시',
    description: '돈까스 위의 짙은 소스와 곁들임 음식의 색을 함께 담은 사진 작품입니다.',
    why: '소스가 돈까스 사진의 분위기를 어떻게 바꾸는지 보여주고 싶었습니다.',
    how: '작품 열기를 누르면 원본 사진을 새 탭에서 볼 수 있습니다.',
    improve: '소스의 질감까지 잘 보이는 가까운 사진을 더하고 싶습니다.',
    url: './assets/sauce-cutlet-upscaled.jpg'
  }
};

const dialog = document.querySelector('.project-dialog');
const dialogImage = dialog.querySelector('.dialog-image');

document.querySelectorAll('[data-project]').forEach((card) => {
  card.addEventListener('click', () => {
    const project = projects[card.dataset.project];
    if (!project) return;
    dialogImage.src = project.image;
    dialogImage.alt = project.alt;
    dialog.querySelector('#dialog-title').textContent = project.title;
    dialog.querySelector('.dialog-summary').textContent = project.summary;
    dialog.querySelector('.dialog-meta').textContent = '만든 때 2026.11 · 상태 공개 중';
    for (const key of ['description', 'why', 'how', 'improve']) {
      dialog.querySelector(`[data-detail="${key}"]`).textContent = project[key];
    }
    dialog.querySelector('.open-work').href = project.url;
    dialog.showModal();
  });
});

dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => dialogImage.removeAttribute('src'));
