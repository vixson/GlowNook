window.onload = function () {
  // Initialize Three.js scene for the 3D model viewer
  const threeCanvas = document.getElementById('three-canvas');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, threeCanvas.offsetWidth / threeCanvas.offsetHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ canvas: threeCanvas, alpha: true });
  renderer.setSize(threeCanvas.offsetWidth, threeCanvas.offsetHeight);
  renderer.setPixelRatio(window.devicePixelRatio);

  // Yarn ball geometry
  const geometry = new THREE.SphereGeometry(1.5, 32, 32);
  const material = new THREE.MeshPhysicalMaterial({
    color: 0x966868,
    roughness: 0.8,
    metalness: 0.2,
    clearcoat: 0.5,
    clearcoatRoughness: 0.8,
  });
  const yarnBall = new THREE.Mesh(geometry, material);
  scene.add(yarnBall);

  // Add lighting
  const ambientLight = new THREE.AmbientLight(0x404040);
  scene.add(ambientLight);
  const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
  directionalLight.position.set(5, 5, 5).normalize();
  scene.add(directionalLight);

  camera.position.z = 5;

  // Mouse interaction for rotation and zoom
  let isDragging = false;
  let previousMousePosition = { x: 0, y: 0 };

  threeCanvas.addEventListener('mousedown', (e) => {
    isDragging = true;
  });
  threeCanvas.addEventListener('mouseup', () => {
    isDragging = false;
  });
  threeCanvas.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const deltaMove = {
      x: e.offsetX - previousMousePosition.x,
      y: e.offsetY - previousMousePosition.y
    };
    yarnBall.rotation.y += deltaMove.x * 0.01;
    yarnBall.rotation.x += deltaMove.y * 0.01;
    previousMousePosition = { x: e.offsetX, y: e.offsetY };
  });

  threeCanvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    camera.position.z += e.deltaY * 0.01;
    camera.position.z = Math.max(1, Math.min(10, camera.position.z));
  });

  function animate() {
    requestAnimationFrame(animate);
    yarnBall.rotation.y += 0.005; // Gentle auto-rotation
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    const width = threeCanvas.offsetWidth;
    const height = threeCanvas.offsetHeight;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  });

  // Tone.js and Sound Effects
  const ambientMusic = document.getElementById('ambient-music');
  const sounds = {
    click: new Tone.Player("https://cdn.pixabay.com/audio/2021/08/04/audio_976313b190.mp3").toDestination(),
    pull: new Tone.Player("https://cdn.pixabay.com/audio/2022/03/09/audio_4874c93549.mp3").toDestination()
  };

  // Start music on first user interaction
  document.addEventListener('click', () => {
    if (ambientMusic.paused) {
      ambientMusic.play().catch(e => console.error("Ambient music playback failed:", e));
    }
  }, { once: true });

  const productCards = document.querySelectorAll('.product-card');
  productCards.forEach(card => {
    const hoverSound = card.getAttribute('data-sounds').includes('click') ? sounds.click : null;
    const clickSound = card.getAttribute('data-sounds').includes('pull') ? sounds.pull : null;

    if (hoverSound) {
      card.addEventListener('mouseenter', () => {
        hoverSound.start();
      });
    }

    if (clickSound) {
      card.addEventListener('click', () => {
        clickSound.start();
      });
    }
  });

  // Yarn Animation with Canvas
  function drawYarn(canvas, color) {
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
    const w = canvas.width;
    const h = canvas.height;
    const center = { x: w / 2, y: h / 2 };

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;

    const segments = 100;
    let angle = 0;
    let radius = 0;
    const spiralSpeed = 0.5;
    const spiralTightness = 0.2;

    function animateYarn(timestamp) {
      ctx.clearRect(0, 0, w, h);
      ctx.beginPath();

      for (let i = 0; i < segments; i++) {
        const x = center.x + radius * Math.cos(angle);
        const y = center.y + radius * Math.sin(angle);

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

        angle += 0.1;
        radius += spiralTightness;
      }
      ctx.stroke();

      if (radius < Math.min(w, h) / 2) {
        requestAnimationFrame(animateYarn);
      }
    }
  }

  const yarnCanvases = document.querySelectorAll('.yarn-animation');
  yarnCanvases.forEach(canvas => {
    canvas.parentElement.addEventListener('mouseenter', () => {
      const randomColor = '#' + Math.floor(Math.random() * 16777215).toString(16);
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear previous animation

      const w = canvas.width;
      const h = canvas.height;
      const center = { x: w / 2, y: h / 2 };
      const segments = 200;
      let angle = 0;
      let radius = 0;
      const spiralTightness = 0.5;
      let frame = 0;

      function animateSpiral() {
        frame++;
        if (frame > segments) {
          return;
        }

        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = randomColor;
        ctx.lineWidth = 2;
        ctx.beginPath();

        for (let i = 0; i < frame; i++) {
          const currentAngle = i * 0.1;
          const currentRadius = i * spiralTightness;
          const x = center.x + currentRadius * Math.cos(currentAngle);
          const y = center.y + currentRadius * Math.sin(currentAngle);

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
        requestAnimationFrame(animateSpiral);
      }
      animateSpiral();
    });

    canvas.parentElement.addEventListener('mouseleave', () => {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    });
  });
};