document.addEventListener('DOMContentLoaded', () => {
  /* ═══════════════════ NAVBAR SCROLL & MENU ═══════════════════ */
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  hamburger.addEventListener('click', () => {
    // Simple toggle for mobile (can be expanded later)
    navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
    navLinks.style.flexDirection = 'column';
    navLinks.style.position = 'absolute';
    navLinks.style.top = '80px';
    navLinks.style.left = '0';
    navLinks.style.width = '100%';
    navLinks.style.background = '#0a0c0a';
    navLinks.style.padding = '20px';
    navLinks.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
  });

  /* ═══════════════════ SCROLL REVEAL ANIMATIONS ═══════════════════ */
  const revealElements = document.querySelectorAll('.reveal');
  
  const revealCallback = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        
        // Number counting animation for impact section
        if (entry.target.classList.contains('impact-card')) {
          const numEl = entry.target.querySelector('.impact-num');
          const targetNum = parseInt(numEl.getAttribute('data-target'));
          animateValue(numEl, 0, targetNum, 2000);
        }
        
        // Problem bar animation
        if (entry.target.classList.contains('problem-card')) {
          const bar = entry.target.querySelector('.problem-bar');
          const w = bar.getAttribute('data-w');
          setTimeout(() => { bar.style.width = w + '%'; }, 300);
        }

        observer.unobserve(entry.target);
      }
    });
  };

  const revealOptions = { threshold: 0.1, rootMargin: "0px 0px -50px 0px" };
  const revealObserver = new IntersectionObserver(revealCallback, revealOptions);
  
  revealElements.forEach(el => revealObserver.observe(el));

  function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // easeOutQuart
      const easeProgress = 1 - Math.pow(1 - progress, 4);
      obj.innerHTML = Math.floor(easeProgress * (end - start) + start);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }

  /* ═══════════════════ HERO CANVAS SCAN EFFECT ═══════════════════ */
  const scanCanvas = document.getElementById('scan-canvas');
  if (scanCanvas) {
    const ctx = scanCanvas.getContext('2d');
    let width, height;
    let lines = [];

    function initCanvas() {
      width = scanCanvas.width = scanCanvas.offsetWidth;
      height = scanCanvas.height = scanCanvas.offsetHeight;
      lines = [];
      for(let i = 0; i < 50; i++) {
        lines.push({
          y: Math.random() * height,
          speed: 1 + Math.random() * 2,
          alpha: Math.random() * 0.5
        });
      }
    }

    function drawScan() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(0, 255, 102, 0.05)';
      
      // Draw grid
      ctx.beginPath();
      for(let x=0; x<width; x+=50) { ctx.moveTo(x,0); ctx.lineTo(x,height); }
      for(let y=0; y<height; y+=50) { ctx.moveTo(0,y); ctx.lineTo(width,y); }
      ctx.strokeStyle = 'rgba(0, 255, 102, 0.05)';
      ctx.stroke();

      // Moving lines
      lines.forEach(line => {
        line.y += line.speed;
        if(line.y > height) line.y = 0;
        
        ctx.fillStyle = `rgba(0, 255, 102, ${line.alpha})`;
        ctx.fillRect(0, line.y, width, 2);
      });

      requestAnimationFrame(drawScan);
    }

    initCanvas();
    drawScan();
    window.addEventListener('resize', initCanvas);
  }

  /* ═══════════════════ AI DEMO LOGIC ═══════════════════ */
  const presetBtns = document.querySelectorAll('.preset-btn');
  const viewerImg = document.getElementById('viewer-img');
  const btnAnalyze = document.getElementById('btn-analyze');
  const analyzeText = document.getElementById('analyze-text');
  const viewerFrame = document.getElementById('viewer-frame');
  const outputIdle = document.getElementById('output-idle');
  const outputResults = document.getElementById('output-results');
  const outputBadge = document.getElementById('output-badge');
  const aiInsightText = document.getElementById('ai-insight-text');
  
  const barHealthy = document.getElementById('bar-healthy');
  const barStress = document.getElementById('bar-stress');
  const barDamage = document.getElementById('bar-damage');
  
  const pctHealthy = document.getElementById('pct-healthy');
  const pctStress = document.getElementById('pct-stress');
  const pctDamage = document.getElementById('pct-damage');
  
  const overlayCanvas = document.getElementById('overlay-canvas');
  const oCtx = overlayCanvas.getContext('2d');

  // Preset Data (simulated AI output)
  const demoData = [
    { 
      id: 0, src: 'drone_healthy.png', 
      healthy: 92, stress: 8, damage: 0,
      insight: "Vegetation shows robust chlorophyll levels. Soil moisture appears optimal. No immediate action required.",
      status: 'Healthy', badgeColor: 'rgba(0, 255, 102, 0.2)', textColor: '#00ff66'
    },
    { 
      id: 1, src: 'drone_stress.png', 
      healthy: 45, stress: 52, damage: 3,
      insight: "Significant yellowing detected in Sector 4B. Spectral signature indicates severe water stress. Recommend targeted irrigation.",
      status: 'Water Stress', badgeColor: 'rgba(255, 213, 0, 0.2)', textColor: '#ffd500'
    },
    { 
      id: 2, src: 'drone_damaged.png', 
      healthy: 30, stress: 25, damage: 45,
      insight: "High concentration of necrotic tissue identified. Pattern suggests possible fungal infection spreading from central cluster. Urgent inspection needed.",
      status: 'Damage Alert', badgeColor: 'rgba(255, 51, 51, 0.2)', textColor: '#ff3333'
    }
  ];

  let currentSelection = demoData[0];
  let isAnalyzing = false;

  // Handle Preset Selection
  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (isAnalyzing) return;
      
      presetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const idx = parseInt(btn.getAttribute('data-idx'));
      currentSelection = demoData[idx];
      
      // Reset Viewer
      viewerImg.src = currentSelection.src;
      viewerFrame.classList.remove('complete');
      viewerFrame.classList.remove('analyzing');
      
      // Reset Output
      outputResults.style.display = 'none';
      outputIdle.style.display = 'flex';
      
      // Reset Button
      btnAnalyze.disabled = false;
      analyzeText.innerText = 'Run AI Analysis';
    });
  });

  // Handle Analyze Action
  btnAnalyze.addEventListener('click', () => {
    if (isAnalyzing) return;
    isAnalyzing = true;
    
    // UI State: Analyzing
    btnAnalyze.disabled = true;
    analyzeText.innerText = 'Processing Imagery...';
    viewerFrame.classList.add('analyzing');
    
    outputIdle.style.display = 'none';
    outputResults.style.display = 'flex';
    
    // Reset bars
    barHealthy.style.width = '0%';
    barStress.style.width = '0%';
    barDamage.style.width = '0%';
    pctHealthy.innerText = '0%';
    pctStress.innerText = '0%';
    pctDamage.innerText = '0%';
    
    outputBadge.innerText = 'Analyzing…';
    outputBadge.style.background = 'rgba(255,255,255,0.1)';
    outputBadge.style.color = '#fff';
    aiInsightText.innerText = 'Processing multispectral data points...';

    // Simulate AI Processing Time
    setTimeout(() => {
      completeAnalysis();
    }, 2500);
  });

  function completeAnalysis() {
    viewerFrame.classList.remove('analyzing');
    viewerFrame.classList.add('complete');
    
    analyzeText.innerText = 'Analysis Complete';
    
    // Animate Output Bars
    barHealthy.style.width = currentSelection.healthy + '%';
    barStress.style.width = currentSelection.stress + '%';
    barDamage.style.width = currentSelection.damage + '%';
    
    animateValue(pctHealthy, 0, currentSelection.healthy, 1000);
    animateValue(pctStress, 0, currentSelection.stress, 1000);
    animateValue(pctDamage, 0, currentSelection.damage, 1000);
    
    // Update Text
    setTimeout(() => {
      pctHealthy.innerText = currentSelection.healthy + '%';
      pctStress.innerText = currentSelection.stress + '%';
      pctDamage.innerText = currentSelection.damage + '%';
      
      outputBadge.innerText = currentSelection.status;
      outputBadge.style.background = currentSelection.badgeColor;
      outputBadge.style.color = currentSelection.textColor;
      
      aiInsightText.innerText = currentSelection.insight;
      isAnalyzing = false;
      
      drawOverlay(currentSelection.id);
    }, 1000);
  }

  function drawOverlay(id) {
    const w = overlayCanvas.width = overlayCanvas.offsetWidth;
    const h = overlayCanvas.height = overlayCanvas.offsetHeight;
    oCtx.clearRect(0, 0, w, h);
    
    // Draw simulated AI bounding boxes/masks based on the selected image
    if (id === 0) {
      // Mostly healthy, draw some green highlights
      oCtx.fillStyle = 'rgba(0, 255, 102, 0.15)';
      oCtx.strokeStyle = 'rgba(0, 255, 102, 0.8)';
      oCtx.lineWidth = 2;
      
      oCtx.beginPath(); oCtx.rect(w*0.1, h*0.2, w*0.3, h*0.4); oCtx.fill(); oCtx.stroke();
      oCtx.beginPath(); oCtx.rect(w*0.5, h*0.5, w*0.4, h*0.3); oCtx.fill(); oCtx.stroke();
      
    } else if (id === 1) {
      // Water stress, yellow highlights
      oCtx.fillStyle = 'rgba(255, 213, 0, 0.2)';
      oCtx.strokeStyle = 'rgba(255, 213, 0, 0.8)';
      oCtx.lineWidth = 2;
      
      // Draw organic-ish shapes for stress zones
      oCtx.beginPath();
      oCtx.moveTo(w*0.2, h*0.2); oCtx.lineTo(w*0.8, h*0.3); oCtx.lineTo(w*0.7, h*0.7); oCtx.lineTo(w*0.3, h*0.6);
      oCtx.closePath();
      oCtx.fill(); oCtx.stroke();
      
    } else if (id === 2) {
      // Damage, red highlights
      oCtx.fillStyle = 'rgba(255, 51, 51, 0.25)';
      oCtx.strokeStyle = 'rgba(255, 51, 51, 0.8)';
      oCtx.lineWidth = 2;
      
      oCtx.beginPath(); oCtx.arc(w*0.5, h*0.5, Math.min(w,h)*0.3, 0, Math.PI*2); oCtx.fill(); oCtx.stroke();
      
      // Draw crosshairs
      oCtx.beginPath();
      oCtx.moveTo(w*0.5 - 20, h*0.5); oCtx.lineTo(w*0.5 + 20, h*0.5);
      oCtx.moveTo(w*0.5, h*0.5 - 20); oCtx.lineTo(w*0.5, h*0.5 + 20);
      oCtx.stroke();
    }
  }
  
  // Custom upload interaction (visual only for demo)
  const fileUpload = document.getElementById('file-upload');
  const uploadTrigger = document.getElementById('upload-trigger');
  
  uploadTrigger.addEventListener('click', () => {
    fileUpload.click();
  });
  
  fileUpload.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        viewerImg.src = e.target.result;
        
        // Reset state
        presetBtns.forEach(b => b.classList.remove('active'));
        viewerFrame.classList.remove('complete');
        viewerFrame.classList.remove('analyzing');
        outputResults.style.display = 'none';
        outputIdle.style.display = 'flex';
        btnAnalyze.disabled = false;
        analyzeText.innerText = 'Run AI Analysis';
        
        // Mock custom selection
        currentSelection = {
          id: 3, src: e.target.result,
          healthy: 60, stress: 30, damage: 10,
          insight: "Custom image analyzed. Moderate water stress detected across central region. Overall health is fair.",
          status: 'Analysis Complete', badgeColor: 'rgba(255, 213, 0, 0.2)', textColor: '#ffd500'
        };
      }
      reader.readAsDataURL(e.target.files[0]);
    }
  });

});
