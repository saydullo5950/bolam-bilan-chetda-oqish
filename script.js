(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const scenes = $$('.scene');
  const navDots = $$('.nav-dot');
  const chapterIndicator = $('#chapterIndicator');
  const topbar = $('#topbar');
  const toast = $('#toast');
  let toastTimer;

  // A tiny star field keeps the atmosphere alive without external assets.
  const starLayer = $('#stars');
  for (let i = 0; i < 68; i++) {
    const star = document.createElement('i');
    star.className = 'star';
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    star.style.opacity = `${0.15 + Math.random() * 0.65}`;
    star.style.setProperty('--dur', `${2.5 + Math.random() * 5}s`);
    star.style.animationDelay = `${Math.random() * 4}s`;
    starLayer.appendChild(star);
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
  }

  function goToScene(id) {
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  navDots.forEach(dot => dot.addEventListener('click', () => goToScene(dot.dataset.target)));
  $$('[data-next]').forEach(button => button.addEventListener('click', () => goToScene(button.dataset.next)));
  $('#openGift').addEventListener('click', () => {
    $('#giftStage').classList.add('opened');
    showToast('Sehrli sayohat boshlandi ✦');
    setTimeout(() => goToScene('portal'), 350);
  });
  $('#enterPortal').addEventListener('click', () => {
    $('#enterPortal').classList.add('entering');
    showToast('Keyingi manzilga uchamiz...');
    setTimeout(() => goToScene('flight'), 420);
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const active = entry.target;
      const chapter = active.dataset.chapter || '01';
      chapterIndicator.textContent = `${chapter} / 06`;
      navDots.forEach(dot => dot.classList.toggle('active', dot.dataset.target === active.id));
      topbar.classList.toggle('scrolled', active.id !== 'home');
    });
  }, { threshold: 0.55 });
  scenes.forEach(scene => observer.observe(scene));

  // University dream cards.
  const dreamModal = $('#dreamModal');
  $$('.dream-card').forEach(card => card.addEventListener('click', () => {
    $('#modalTitle').textContent = card.dataset.title;
    $('#modalCopy').textContent = card.dataset.copy;
    dreamModal.classList.add('open');
    dreamModal.setAttribute('aria-hidden', 'false');
  }));
  function closeDreamModal() {
    dreamModal.classList.remove('open');
    dreamModal.setAttribute('aria-hidden', 'true');
  }
  $('#closeDreamModal').addEventListener('click', closeDreamModal);
  dreamModal.addEventListener('click', event => { if (event.target === dreamModal) closeDreamModal(); });

  // A small scrapbook with four pages.
  const pages = [
    { label: 'A NEW CITY', title: 'Yangi shahar', text: 'Notanish ko‘chalar, yangi taassurotlar va katta imkoniyatlar.', art: 'art-city', number: '02' },
    { label: 'LITTLE MOMENTS', title: 'Oddiy, chiroyli kunlar', text: 'Darsdan keyingi suhbatlar, kulgili voqealar va iliq xotiralar.', art: 'art-cafe', number: '03' },
    { label: 'A BIG MILESTONE', title: 'Maqsadlar sari', text: 'Har bir kichik qadam katta orzularimizga yaqinlashtirsin.', art: 'art-sky', number: '04' },
    { label: 'ONE DAY, WE DID IT', title: 'Orzular ro‘yobi', text: 'Mehnat va sabr bilan erishilgan natijalarni bir kun faxr bilan eslash.', art: 'art-grad', number: '05' }
  ];
  let pageIndex = 0;
  const art = $('.polaroid-art');
  function renderPage() {
    const page = pages[pageIndex];
    $('#pageNumber').textContent = page.number;
    $('#pageLabel').textContent = page.label;
    $('#pageTitle').textContent = page.title;
    $('#pageText').textContent = page.text;
    art.className = `polaroid-art ${page.art}`;
    $('#albumCurrent').textContent = String(pageIndex + 1).padStart(2, '0');
    $('#prevPage').disabled = pageIndex === 0;
    $('#nextPage').disabled = pageIndex === pages.length - 1;
    $('#albumBook').classList.remove('page-turn');
    void $('#albumBook').offsetWidth;
    $('#albumBook').classList.add('page-turn');
  }
  $('#prevPage').addEventListener('click', () => { if (pageIndex > 0) { pageIndex--; renderPage(); } });
  $('#nextPage').addEventListener('click', () => { if (pageIndex < pages.length - 1) { pageIndex++; renderPage(); } });

  // Every click in the garden grows a flower. Keep the total bounded on small devices.
  const garden = $('#gardenField');
  const petalColors = ['#f1b8d4', '#d3b6f0', '#f6d9a6', '#e7bddf', '#c7c5f3'];
  let flowerCount = 0;
  garden.addEventListener('click', event => {
    if (event.target.closest('.garden-hint')) $('.garden-hint').style.display = 'none';
    const bounds = garden.getBoundingClientRect();
    const x = Math.max(10, Math.min(bounds.width - 60, event.clientX - bounds.left - 27));
    const y = Math.max(18, Math.min(bounds.height - 5, event.clientY - bounds.top - 100));
    const flower = document.createElement('div');
    flower.className = 'flower';
    flower.style.left = `${x}px`;
    flower.style.top = `${y}px`;
    flower.style.setProperty('--petal', petalColors[flowerCount % petalColors.length]);
    flower.style.setProperty('--lean', `${(Math.random() * 24 - 12).toFixed(1)}deg`);
    flower.innerHTML = '<span class="flower-stem"></span><span class="flower-leaf"></span><span class="flower-head"><i></i></span>';
    garden.appendChild(flower);
    flowerCount++;
    if (flowerCount === 1) showToast('Birinchi gul ochildi ✿');
    if (flowerCount === 5) showToast('Bog‘ingiz yanada chiroyli bo‘lib boryapti ✧');
    if (flowerCount > 24) {
      const oldest = $('.flower', garden);
      if (oldest && oldest !== flower) oldest.remove();
    }
  });

  // Letter: type the message once the envelope is opened.
  const letterText = 'Bugun bu kichkina olamni siz uchun yaratdim. Balki hozircha chet elda o‘qish, yangi joylarni ko‘rish va katta maqsadlarga erishish faqat orzudir. Ammo har bir katta yo‘l kichkina bir niyatdan boshlanadi. O‘qishimiz, izlanishimiz va o‘z ustimizda ishlashimiz bilan shu orzularga yaqinlashamiz. Bir kuni bu sahifani qayta ochib, bugungi kunimizni tabassum bilan eslash nasib qilsin. Hozircha esa orzu qilishdan va harakat qilishdan to‘xtamaylik. Sizga omad, quvonch va eng chiroyli kunlarni tilayman.';
  const letterOverlay = $('#letterOverlay');
  let typingTimer;
  $('#openLetter').addEventListener('click', () => {
    letterOverlay.classList.add('open');
    letterOverlay.setAttribute('aria-hidden', 'false');
    const target = $('#letterBody');
    target.textContent = '';
    clearInterval(typingTimer);
    let position = 0;
    typingTimer = setInterval(() => {
      target.textContent += letterText[position] || '';
      position++;
      if (position >= letterText.length) clearInterval(typingTimer);
    }, 24);
  });
  function closeLetter() {
    letterOverlay.classList.remove('open');
    letterOverlay.setAttribute('aria-hidden', 'true');
    clearInterval(typingTimer);
  }
  $('#closeLetter').addEventListener('click', closeLetter);
  letterOverlay.addEventListener('click', event => { if (event.target === letterOverlay) closeLetter(); });

  // Optional original ambient tones, started only after the visitor presses the sound button.
  let audioContext = null;
  let oscillators = [];
  let masterGain = null;
  const soundButton = $('#soundToggle');
  function startAmbient() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) { showToast('Bu brauzer audio effektni qo‘llab-quvvatlamaydi.'); return false; }
    audioContext = audioContext || new AudioCtx();
    if (audioContext.state === 'suspended') audioContext.resume();
    masterGain = audioContext.createGain();
    masterGain.gain.setValueAtTime(0, audioContext.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.035, audioContext.currentTime + 1.5);
    masterGain.connect(audioContext.destination);
    [174.61, 220, 261.63].forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.value = index === 0 ? 0.8 : 0.42;
      oscillator.connect(gain);
      gain.connect(masterGain);
      oscillator.start();
      oscillators.push(oscillator);
    });
    return true;
  }
  function stopAmbient() {
    if (masterGain && audioContext) {
      masterGain.gain.cancelScheduledValues(audioContext.currentTime);
      masterGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.18);
      setTimeout(() => {
        oscillators.forEach(oscillator => { try { oscillator.stop(); } catch (_) {} });
        oscillators = [];
      }, 800);
    }
  }
  soundButton.addEventListener('click', () => {
    const enabled = soundButton.getAttribute('aria-pressed') === 'true';
    if (enabled) {
      stopAmbient();
      soundButton.setAttribute('aria-pressed', 'false');
      $('.sound-label', soundButton).textContent = 'Ovoz yoqish';
    } else {
      if (startAmbient()) {
        soundButton.setAttribute('aria-pressed', 'true');
        $('.sound-label', soundButton).textContent = 'Ovoz o‘chirish';
      }
    }
  });

  // Escape closes any open overlay; keyboard arrows turn the album while it is visible.
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') { closeDreamModal(); closeLetter(); }
    if (document.getElementById('album').getBoundingClientRect().top < window.innerHeight * 0.65 && document.getElementById('album').getBoundingClientRect().bottom > 0) {
      if (event.key === 'ArrowRight' && !$('#nextPage').disabled) $('#nextPage').click();
      if (event.key === 'ArrowLeft' && !$('#prevPage').disabled) $('#prevPage').click();
    }
  });
})();
