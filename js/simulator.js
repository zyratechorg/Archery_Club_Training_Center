document.addEventListener('DOMContentLoaded', () => {
  // Simulator State
  let currentMode = 'beginner'; // 'beginner' or 'olympic'
  let shotsInCurrentEnd = [];
  let totalSessionScore = 0;
  let windSpeed = 0; // in mph
  let windAngle = 0; // in radians
  const maxShotsPerEnd = 6;

  // DOM Elements
  const targetSvg = document.getElementById('target-face');
  const arrowsContainer = document.getElementById('arrows-container');
  const btnBeginner = document.getElementById('sim-mode-beginner');
  const btnOlympic = document.getElementById('sim-mode-olympic');
  const lblLastScore = document.getElementById('sim-last-score');
  const lblEndScore = document.getElementById('sim-end-score');
  const lblTotalScore = document.getElementById('sim-total-score');
  const trackerDots = document.querySelectorAll('.shot-tracker .shot-dot');
  const weatherType = document.getElementById('sim-weather-type');
  const windContainer = document.getElementById('sim-wind-container');
  const windArrow = document.getElementById('sim-wind-arrow');
  const windSpeedText = document.getElementById('sim-wind-speed');
  const coachMessage = document.getElementById('sim-coach-message');
  const coachFeedbackBox = document.querySelector('.coach-feedback-box');
  const btnResetEnd = document.getElementById('sim-btn-reset-end');
  const btnResetAll = document.getElementById('sim-btn-reset-all');

  // Initialize
  updateWind();

  // Mode Toggles
  btnBeginner.addEventListener('click', () => {
    if (currentMode === 'beginner') return;
    currentMode = 'beginner';
    btnBeginner.classList.add('active');
    btnOlympic.classList.remove('active');
    resetEnd();
    updateWind();
    showCoachMessage("Switched to Beginner Mode. Shooting at 18 meters indoors. Very stable conditions. Give it a try!");
  });

  btnOlympic.addEventListener('click', () => {
    if (currentMode === 'olympic') return;
    currentMode = 'olympic';
    btnOlympic.classList.add('active');
    btnBeginner.classList.remove('active');
    resetEnd();
    updateWind();
    showCoachMessage("Switched to Olympic Mode. 70-meter outdoor distance. Hand-sway and wind drift are active. Calibrate your release!");
  });

  // SVG Click Handler for Shot Shooting
  targetSvg.addEventListener('click', (e) => {
    if (shotsInCurrentEnd.length >= maxShotsPerEnd) {
      showCoachMessage("End complete! Click 'Reset End' to clear target lanes for your next round.");
      pulseFeedbackBox();
      return;
    }

    // 1. Calculate Relative Click Coordinates
    const rect = targetSvg.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 200;
    const clickY = ((e.clientY - rect.top) / rect.height) * 200;

    // 2. Add Biomechanical & Environmental Drifts
    let errorX = 0;
    let errorY = 0;
    let windOffset = { x: 0, y: 0 };

    if (currentMode === 'beginner') {
      // 18m Indoor: minimal sway, no wind
      errorX = (Math.random() - 0.5) * 6;
      errorY = (Math.random() - 0.5) * 6;
    } else {
      // 70m Outdoor: significant sway + wind drift
      // Wind drift formula: speed * scale * direction vector
      windOffset.x = windSpeed * Math.cos(windAngle) * 0.9;
      windOffset.y = windSpeed * Math.sin(windAngle) * 0.9;

      // Hand sway / physical release inconsistency simulation
      errorX = (Math.random() - 0.5) * 20;
      errorY = (Math.random() - 0.5) * 20;
    }

    // Calculate final arrow coordinates
    let finalX = clickX + windOffset.x + errorX;
    let finalY = clickY + windOffset.y + errorY;

    // Clamp coordinates to target boundaries
    finalX = Math.max(2, Math.min(198, finalX));
    finalY = Math.max(2, Math.min(198, finalY));

    // 3. Compute Distance from Center (100, 100)
    const finalDx = finalX - 100;
    const finalDy = finalY - 100;
    const distance = Math.sqrt(finalDx * finalDx + finalDy * finalDy);

    // 4. Calculate Score Based on Standard Target Rings
    let score = 0;
    if (distance <= 5) score = 10;
    else if (distance <= 15) score = 9;
    else if (distance <= 25) score = 8;
    else if (distance <= 35) score = 7;
    else if (distance <= 45) score = 6;
    else if (distance <= 55) score = 5;
    else if (distance <= 65) score = 4;
    else if (distance <= 75) score = 3;
    else if (distance <= 85) score = 2;
    else if (distance <= 95) score = 1;
    else score = 0;

    // 5. Create and Add SVG Arrow Shot Marker
    const arrowMarker = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    arrowMarker.setAttribute("cx", finalX);
    arrowMarker.setAttribute("cy", finalY);
    arrowMarker.setAttribute("r", "3.5");
    arrowMarker.setAttribute("class", "arrow-shot");
    
    // Custom style based on score (yellow for gold ring, red for red ring, gold/red contrast for shots)
    if (score === 10) {
      arrowMarker.setAttribute("fill", "#00ff66"); // Neon green for inner 10
      arrowMarker.setAttribute("stroke", "#ffffff");
    } else if (score > 0) {
      arrowMarker.setAttribute("fill", "#d4af37"); // Gold arrow body representation
      arrowMarker.setAttribute("stroke", "#ffffff");
    } else {
      arrowMarker.setAttribute("fill", "#ff3333"); // Red dot for target miss
      arrowMarker.setAttribute("stroke", "#ffffff");
    }
    arrowMarker.setAttribute("stroke-width", "0.5");
    arrowsContainer.appendChild(arrowMarker);

    // 6. Record State & Update Scoring
    shotsInCurrentEnd.push({ x: finalX, y: finalY, score: score });
    totalSessionScore += score;

    const currentEndTotal = shotsInCurrentEnd.reduce((sum, s) => sum + s.score, 0);

    // 7. Update Scoreboard UI
    lblLastScore.innerText = score === 0 ? "Miss" : score;
    lblEndScore.innerText = currentEndTotal;
    lblTotalScore.innerText = totalSessionScore;

    // 8. Update Shot Dot Indicators
    const shotIndex = shotsInCurrentEnd.length - 1;
    if (trackerDots[shotIndex]) {
      trackerDots[shotIndex].classList.remove('active');
      if (score > 0) {
        trackerDots[shotIndex].classList.add('filled');
      } else {
        trackerDots[shotIndex].classList.add('missed');
      }
    }
    
    // Highlight next shot indicator
    if (shotsInCurrentEnd.length < maxShotsPerEnd) {
      if (trackerDots[shotsInCurrentEnd.length]) {
        trackerDots[shotsInCurrentEnd.length].classList.add('active');
      }
    }

    // 9. Generate Coach Biomechanical Stance Advice
    let message = "";
    const angle = Math.atan2(finalDy, finalDx) * (180 / Math.PI);

    if (score === 10) {
      message = "Bullseye! Superb draw stability and clean finger tab release. Repeat that exact expansion posture.";
    } else if (score >= 8) {
      message = "Strong shot. Good shoulder alignment. Just stabilize your breathing routine slightly before string expansion.";
    } else if (score > 0) {
      // Analyze shot offset sector
      if (angle >= 110 || angle <= -110) {
        message = "Shot went Left. Check your anchor contact point. Ensure your face contact position is firm.";
      } else if (angle > -110 && angle < -30) {
        message = "Shot went High. Check your string draw length. Ensure you do not lift your chin at full extension.";
      } else if (angle >= -30 && angle < 45) {
        message = "Shot went Right. Ensure you are not 'plucking' the string with your release fingers. Draw straight back.";
      } else {
        message = "Shot went Low. Keep your bow arm extended. Avoid dropping the bow wrist immediately after release.";
      }
    } else {
      message = "Complete Target Miss. Focus on target line safety. Re-establish your fundamental stance before drawing again.";
    }

    // If end is finished
    if (shotsInCurrentEnd.length === maxShotsPerEnd) {
      message += " End complete! Click 'Reset End' to start the next 6-arrow round.";
    }

    showCoachMessage(message);
    pulseFeedbackBox();
    
    // For Olympic mode, slightly change wind speed after every shot to simulate real-world wind shifts
    if (currentMode === 'olympic') {
      shiftWindSlightly();
    }
  });

  // Reset Actions
  btnResetEnd.addEventListener('click', resetEnd);
  btnResetAll.addEventListener('click', resetAll);

  // Helper Functions
  function showCoachMessage(msg) {
    coachMessage.innerText = `"${msg}"`;
  }

  function pulseFeedbackBox() {
    coachFeedbackBox.classList.add('pulse');
    setTimeout(() => {
      coachFeedbackBox.classList.remove('pulse');
    }, 450);
  }

  function resetEnd() {
    // Clear shots markers
    arrowsContainer.innerHTML = '';
    shotsInCurrentEnd = [];
    
    // Reset scoreboard end display
    lblEndScore.innerText = '0';
    lblLastScore.innerText = '-';

    // Reset shot dots indicators
    trackerDots.forEach((dot, index) => {
      dot.className = 'shot-dot';
      if (index === 0) {
        dot.classList.add('active');
      }
    });

    if (currentMode === 'olympic') {
      updateWind();
      showCoachMessage("End reset. Target lanes clear. New wind direction shifted. Align your sights and release.");
    } else {
      showCoachMessage("End reset. Target lanes clear. Let's practice consistent posture drills.");
    }
    pulseFeedbackBox();
  }

  function resetAll() {
    resetEnd();
    totalSessionScore = 0;
    lblTotalScore.innerText = '0';
    showCoachMessage("All stats reset. Ready to start your training session from scratch. Take your time.");
    pulseFeedbackBox();
  }

  function updateWind() {
    if (currentMode === 'beginner') {
      weatherType.innerText = "Indoor (Climate Controlled)";
      windContainer.style.display = 'none';
      windSpeed = 0;
    } else {
      weatherType.innerText = "Outdoor (Crosswind)";
      windContainer.style.display = 'flex';
      
      // Random wind: 3 to 18 mph
      windSpeed = Math.floor(Math.random() * 16) + 3;
      // Random angle (0 to 360 degrees in radians)
      windAngle = Math.random() * Math.PI * 2;

      // Update UI elements
      const windAngleDegrees = Math.floor(windAngle * (180 / Math.PI));
      windArrow.style.transform = `rotate(${windAngleDegrees}deg)`;
      windSpeedText.innerText = `${windSpeed} mph`;
    }
  }

  function shiftWindSlightly() {
    // Modify speed by +/- 2 mph and angle by +/- 15 degrees
    windSpeed += Math.floor(Math.random() * 5) - 2;
    windSpeed = Math.max(1, Math.min(25, windSpeed));

    const angleShift = (Math.random() - 0.5) * 30 * (Math.PI / 180);
    windAngle += angleShift;

    // Update UI elements
    const windAngleDegrees = Math.floor(windAngle * (180 / Math.PI));
    windArrow.style.transform = `rotate(${windAngleDegrees}deg)`;
    windSpeedText.innerText = `${windSpeed} mph`;
  }
});
