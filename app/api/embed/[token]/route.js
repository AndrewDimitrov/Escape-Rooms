import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";

export async function GET(request, { params }) {
  try {
    const { token } = await params;

    // Connect to MongoDB
    await connectMongo();

    // Find project by embedToken
    const project = await Project.findOne({ embedToken: token });
    if (!project) {
      return new NextResponse("Project not found", { status: 404 });
    }

    if (!project.setupVerified) {
      try {
        const response = await fetch(
          `http://localhost:3000/api/projects/activity/${token}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (response.ok) {
          project.setupVerified = true;
        } else {
          console.error("Failed to verify project setup:", response.statusText);
        }
      } catch (verifyError) {
        console.error("Error during verification:", verifyError);
      }
    }

    // Create the JavaScript code that will be embedded
    const script = `
      (function() {
        // Get server origin from script URL
        const scriptElement = document.currentScript;
        const scriptUrl = new URL(scriptElement.src);
        const serverOrigin = scriptUrl.origin;

        const preloadedImages = {};

        function preloadBackgrounds() {
          const backgrounds = [
            { id: 'background1', url: \`\${serverOrigin}/background1.webp\` },
            { id: 'background2', url: \`\${serverOrigin}/background2.webp\` },
            { id: 'background3', url: \`\${serverOrigin}/background3.webp\` },
            { id: 'background4', url: \`\${serverOrigin}/background4.webp\` },
            { id: 'background5', url: \`\${serverOrigin}/background5.webp\` },
            { id: 'background3Completed', url: \`\${serverOrigin}/background3Completed.webp\` },
            { id: 'key', url: \`\${serverOrigin}/key.webp\` },
            { id: 'arrow', url: \`\${serverOrigin}/arrow.webp\` }
          ];

          const promises = backgrounds.map(bg => new Promise((resolve, reject) => {
            const img = new Image();
            
            // Add cache control and timestamp to ensure proper caching
            const urlWithCache = bg.url + '?cache=' + Date.now();
            img.src = urlWithCache;
            
            img.onload = () => {
              // Store the loaded image element, not just the URL
              preloadedImages[bg.id] = img;
              resolve(bg.id);
            };
            img.onerror = () => reject(bg.id);
          }));

          return Promise.all(promises);
        }
        
        // optionally expose the function to global scope:
        // Removed this section as we'll handle preloading in the main flow

        // Game state
        const projectId = "${project._id.toString()}";
        const discountValue = "${project.discountValue || 10}";
        const discountType = "${project.discountType || "percent"}";
        let gameStarted = false;
        let selectedItem = null;
        let collectedItems = [];
        let hasInteracted = false;
        let gameStartTime = null;
        let totalTimeSpent = 0;
        let gameCompleted = false;
        let dataSent = false;
        let currentBackground = 1; // Current background page (1, 2, 3, or 4)
        let gameActive = false; // Game timer active
        let timeRemaining = 55; // 1 minute
        let gameTimer = null;
        let timerExpired = false;

        // Batch tracking data
        const trackingData = {
          pageView: false,
          gameView: false,
          timeSpent: 0,
          noInteraction: false
        };

        // Track statistics function for immediate events (like coupon generation)
        async function trackEventImmediate(eventType, data = {}) {
          try {
            const response = await fetch(\`\${serverOrigin}/api/projects/\${projectId}/statistics/track\`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                eventType,
                ...data
              }),
              keepalive: true
            });

            if (!response.ok) {
              throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            return response.json();
          } catch (error) {
            console.error('Error tracking event:', error);
          }
        }

        // Batch track statistics function
        async function sendBatchedData() {
          if (dataSent) return;
          dataSent = true;

          try {
            const response = await fetch(\`\${serverOrigin}/api/projects/\${projectId}/statistics/track\`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                eventType: 'batch',
                batchData: trackingData
              }),
              keepalive: true
            });

            if (!response.ok) {
              throw new Error(\`HTTP error! status: \${response.status}\`);
            }

            return response.json();
          } catch (error) {
            console.error('Error sending batched data:', error);
          }
        }

        // Track page view (batched)
        trackingData.pageView = true;

        // Format time display
        function formatTime(seconds) {
          const mins = Math.floor(seconds / 60);
          const secs = seconds % 60;
          return \`\${mins}:\${secs.toString().padStart(2, '0')}\`;
        }

        // Update timer display
        function updateTimerDisplay() {
          const timerElement = document.getElementById('game-timer');
          if (timerElement) {
            timerElement.textContent = formatTime(timeRemaining);
            if (timeRemaining <= 15) {
              timerElement.style.background = 'linear-gradient(135deg, rgba(239, 68, 68, 0.9), rgba(220, 38, 38, 0.9))';
              timerElement.style.color = 'white';
              timerElement.style.borderColor = 'rgba(239, 68, 68, 0.5)';
            } else if (timeRemaining <= 35) {
              timerElement.style.background = 'linear-gradient(135deg, rgba(245, 158, 11, 0.9), rgba(217, 119, 6, 0.9))';
              timerElement.style.color = 'white';
              timerElement.style.borderColor = 'rgba(245, 158, 11, 0.5)';
            }
          }
        }

        // Start game timer
        function startGameTimer() {
          gameActive = true;
          gameTimer = setInterval(() => {
            timeRemaining--;
            updateTimerDisplay();
            
            if (timeRemaining <= 0) {
              clearInterval(gameTimer);
              gameActive = false;
              timerExpired = true;

              // Disable grid cells in background 4
              const gridCells = document.querySelectorAll('.grid-cell');
              gridCells.forEach(cell => {
                cell.style.opacity = '0.3';
                cell.style.cursor = 'not-allowed';
                cell.style.animation = 'none';
              });
              
              // Show time up message
              showTimeUpMessage();
            }
          }, 1000);
        }

        // Show redesigned time up message
        function showTimeUpMessage() {
          const timeUpMessage = document.createElement('div');
          timeUpMessage.style.position = 'absolute';
          timeUpMessage.style.top = '50%';
          timeUpMessage.style.left = '50%';
          timeUpMessage.style.transform = 'translate(-50%, -50%)';
          timeUpMessage.style.background = 'linear-gradient(135deg, rgba(239, 68, 68, 0.95), rgba(185, 28, 28, 0.95))';
          timeUpMessage.style.backdropFilter = 'blur(10px)';
          timeUpMessage.style.padding = '40px';
          timeUpMessage.style.borderRadius = '20px';
          timeUpMessage.style.textAlign = 'center';
          timeUpMessage.style.border = '2px solid rgba(255, 255, 255, 0.3)';
          timeUpMessage.style.boxShadow = '0 25px 50px rgba(0, 0, 0, 0.4)';
          timeUpMessage.style.zIndex = '20';
          timeUpMessage.style.color = 'white';
          timeUpMessage.style.animation = 'fadeInScale 0.5s ease-out';
          timeUpMessage.innerHTML = \`
            <div style="font-size: 60px; margin-bottom: 20px;">⏰</div>
            <h3 style="margin: 0 0 15px 0; color: white; font-size: 28px; font-weight: 700;">Time's Up!</h3>
            <p style="margin: 15px 0; color: rgba(255, 255, 255, 0.9); font-size: 18px;">The house remains locked...</p>
            <div style="background: rgba(255, 255, 255, 0.2); padding: 15px; border-radius: 12px; margin: 25px 0;">
              <p style="margin: 0; color: white; font-weight: 600; font-size: 16px;">Don't worry! You can try again anytime.</p>
            </div>
          \`;
          document.getElementById('escape-game').appendChild(timeUpMessage);
        }

        // Create and inject CSS
        const style = document.createElement('style');
        style.textContent = \`
          @keyframes fadeInScale {
            0% {
              opacity: 0;
              transform: translate(-50%, -50%) scale(0.7);
            }
            100% {
              opacity: 1;
              transform: translate(-50%, -50%) scale(1);
            }
          }

          .background-layer {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
            display: none;
          }

          .background-layer.active {
            display: block;
          }

          #escape-game-container {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            display: none;
            z-index: 99999;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
          }

          /* Calculate dimensions based on viewport */
          @media (min-width: 768px) {
            #escape-game-container {
              height: min(85vh, 85vw);
              width: min(85vh, 85vw);
            }
          }

          @media (max-width: 767px) {
            #escape-game-container {
              height: min(70vh, 85vw);
              width: 95vw;
              max-width: 500px;
            }
          }

          #escape-game {
            width: 100%;
            height: 100%;
            color: white;
            position: relative;
            display: flex;
            flex-direction: column;
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
            transition: background-image 0.3s ease;
          }

          .game-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 20px;
            position: relative;
            z-index: 99999;
          }

          .game-timer {
            background: linear-gradient(135deg, rgba(0, 0, 0, 0.95), rgba(0, 0, 0, 0.85));
            padding: 10px 20px;
            border-radius: 24px;
            font-weight: 600;
            font-size: 18px;
            color: white;
            border: 1px solid rgba(255, 255, 255, 0.15);
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            gap: 8px;
            justify-content: center;
            font-variant-numeric: tabular-nums;
          }

          .close-button {
            background: linear-gradient(135deg, rgba(239, 68, 68, 0.9), rgba(220, 38, 38, 0.9));
            border: none;
            color: white;
            font-size: 24px;
            cursor: pointer;
            width: 36px;
            height: 36px;
            border-radius: 50%;
            padding-top: 2px;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
            box-shadow: 0 2px 4px rgba(239, 68, 68, 0.3);
          }

          .close-button:hover {
            background: linear-gradient(135deg, rgba(220, 38, 38, 1), rgba(185, 28, 28, 1));
            transform: scale(1.1);
            box-shadow: 0 4px 8px rgba(239, 68, 68, 0.4);
          }

          @media (max-width: 767px) {
            .game-header {
              padding: 15px;
            }
            
            .close-button {
              width: 40px;
              height: 40px;
              font-size: 20px;
            }

            .game-timer {
              font-size: 14px;
              padding: 6px 12px;
              min-width: 60px;
            }
          }

          .game-content {
            flex: 1;
            position: relative;
            display: flex;
            flex-direction: column;
            padding: 0 20px;
            gap: 20px;
          }

          @media (max-width: 767px) {
            .game-content {
              padding: 0 15px;
              gap: 15px;
            }
          }

          .game-area {
            flex: 1;
            position: relative;
            border-radius: 8px;
            background: transparent;
            min-height: 0; /* Allow flex shrinking */
          }

          .inventory {
            display: flex;
            gap: 10px;
            background: rgba(0, 0, 0, 0.8);
            padding: 15px;
            border-radius: 8px;
            justify-content: center;
            margin-bottom: 20px;
            flex-shrink: 0;
          }

          @media (max-width: 767px) {
            .inventory {
              margin-bottom: 15px;
            }
          }

          .inventory-slot {
            width: 50px;
            height: 50px;
            border: 2px solid rgba(255, 255, 255, 0.3);
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(255, 255, 255, 0.1);
            transition: all 0.3s ease;
            flex-shrink: 0;
          }

          .inventory-slot.used-inventory {
            cursor: pointer;
          }

          .inventory-slot.filled {
            background: rgba(79, 70, 229, 0.8);
            border-color: #4F46E5;
            box-shadow: 0 4px 8px rgba(79, 70, 229, 0.3);
          }

          .inventory-slot.key-slot {
            border-color: rgba(255, 215, 0, 0.8);
            background: rgba(255, 215, 0, 0.1);
            box-shadow: 0 0 10px rgba(255, 215, 0, 0.3);
          }

          .grid-exit {
            background: rgba(239, 68, 68, 0.3) !important;
            border-color: rgba(239, 68, 68, 0.5) !important;
          }

          .grid-exit:hover {
            background: rgba(239, 68, 68, 0.5) !important;
            border-color: #EF4444 !important;
          }

          .grid-check {
            background: rgba(16, 185, 129, 0.3) !important;
            border-color: rgba(16, 185, 129, 0.5) !important;
          }

          .grid-check:hover {
            background: rgba(16, 185, 129, 0.5) !important;
            border-color: #10B981 !important;
          }

          .special-spot {
            position: absolute;
            width: 135px;
            height: 234px;
            bottom: 42px;
            right: 397px;
            opacity: 0;
            cursor: pointer;
          }

          /* 3x4 Grid for background 4 */
          .background-grid {
            position: absolute;
            top: 37.2%;
            left: 54%;
            width: 105px;
            height: 125px;
            display: none;
            grid-template-columns: repeat(3, 1fr);
            grid-template-rows: repeat(4, 1fr);
            gap: 8px;
          }

          .grid-cell {
            background: rgba(255, 255, 255, 0.1);
            border: 2px solid rgba(255, 255, 255, 0.3);
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            color: white;
            position: relative;
            cursor: pointer
          }

          .grid-cell:hover {
            background: rgba(79, 70, 229, 0.3);
            border-color: #4F46E5;
            transform: scale(1.05);
            box-shadow: 0 4px 8px rgba(79, 70, 229, 0.3);
          }

          .grid-cell.activated {
            background: rgba(79, 70, 229, 0.7);
            border-color: #4F46E5;
            box-shadow: 0 6px 12px rgba(79, 70, 229, 0.5);
          }

          .grid-exit {
            background: rgba(239, 68, 68, 0.3) !important;
            border-color: rgba(239, 68, 68, 0.5) !important;
          }

          .grid-exit:hover {
            background: rgba(239, 68, 68, 0.5) !important;
            border-color: #EF4444 !important;
          }

          .grid-check {
            background: rgba(16, 185, 129, 0.3) !important;
            border-color: rgba(16, 185, 129, 0.5) !important;
          }

          .grid-check:hover {
            background: rgba(16, 185, 129, 0.5) !important;
            border-color: #10B981 !important;
          }

          /* Return spot for background 4 */
          .return-spot, .return-spot-fridge {
            position: absolute;
            top: 20px;
            left: 20px;
            width: 50px;
            height: 50px;
            background: rgba(239, 68, 68, 0.8);
            border: 2px solid rgba(255, 255, 255, 0.8);
            border-radius: 50%;
            cursor: pointer;
            display: none;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            color: white;
            transition: all 0.3s ease;
            z-index: 15;
          }

          .return-spot:hove, .return-spot-fridge:hover {
            background: rgba(220, 38, 38, 1);
            transform: scale(1.1);
            box-shadow: 0 4px 8px rgba(239, 68, 68, 0.4);
          }

          .secret-area {
            position: absolute;
            top: 64%;
            left: 73.5%;
            width: 40px;
            height: 35px;
            background: transparent;
            cursor: pointer;
          }

          .secret-area-fridge {
            position: absolute;
            top: 38.2%;
            left: 83%;
            width: 42px;
            height: 42px;
            background: transparent;
            cursor: pointer;
          }

          @media (max-width: 767px) {
            .special-spot {
              width: 50px;
              height: 50px;
              bottom: 20px;
              right: 20px;
            }

            .return-spot {
              width: 40px;
              height: 40px;
              font-size: 20px;
            }

            .background-grid {
              top: 10%;
              left: 10%;
              width: 80%;
              height: 70%;
              gap: 6px;
              padding: 10px;
            }

            .grid-cell {
              font-size: 20px;
            }
          }

          .navigation-arrows {
            position: absolute;
            top: 70%;
            width: 50px;
            cursor: pointer;
            transition: all 0.3s ease;
          }

          .navigation-arrows:hover {
            transform: translateY(-50%) scale(1.15);
          }

          .navigation-arrows:active {
            transform: translateY(-50%) scale(1.05);
          }

          .navigation-arrows {
            opacity: 0.95;
            transition: opacity 0.3s ease, transform 0.2s ease;
          }

          .nav-left:hover {
            transform: scale(1.1) rotateY(0deg) !important;
          }

          .nav-right:hover {
            transform: scale(1.1) rotateY(180deg) !important; /* No rotation on the right arrow */
          }

          .nav-left, .nav-right {
            position: absolute;
            z-index: 5;
            cursor: pointer;
            width: 70px;
            object-fit: contain;
            transition: transform 0.2s ease;
          }

          .nav-left {
            left: 20px;
          }

          .nav-right {
            right: 20px;
          }

          .nav-left:hover, .nav-right:hover {
            transform: scale(1.1);
          }

          .nav-left:active, .nav-right:active {
            transform: scale(0.95);
          }

          @media (max-width: 767px) {
            .navigation-arrows {
              width: 40px;
              height: 40px;
              font-size: 20px;
            }

            .nav-left {
              left: 10px;
            }

            .nav-right {
              right: 10px;
            }
          }

          .intro-message-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.4);
            z-index: 99998;
          }

          .intro-message {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(255, 255, 255, 0.95); /* Subtle background */
            backdrop-filter: blur(8px); /* Lighter blur effect */
            padding: 20px 24px;
            border-radius: 16px;
            text-align: center;
            border: 1px solid rgba(79, 70, 229, 0.1); 
            box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
            z-index: 99999;
            width: 60%;
            color: #333;
          }

          .intro-message h3 {
            margin: 0;
            color: #363636;
            font-size: 20px;
            font-weight: 700;
            margin-bottom: 10px;
          }

          .discount-info {
            font-size: 20px;
            font-weight: 600;
            color: black;
          }

          .discount-info p {
            margin-top: 0px;
          }

          .start-game-button {
            background: #F59E0B;
            color: white;
            font-size: 18px;
            font-weight: 800;
            width: 100%;
            padding: 10px 0;
            border: none;
            border-radius: 6px;
            box-shadow: 0 6px #cd8500;
            transition: all 0.2s ease;
            cursor: pointer;
          }

          .start-game-button:hover {
            transform: translateY(4px);
            box-shadow: 0 2px #cd8500;
          }

          .start-game-button:active {
            transform: translateY(6px);
            box-shadow: 0 0 #cd8500;
          }

          @media (max-width: 767px) {
            .intro-message {
              padding: 30px 25px;
              max-width: 90%;
            }

            .intro-message h3 {
              font-size: 20px;
            }

            .intro-message p {
              font-size: 14px;
            }
          }

          .key-image {
            position: absolute;
            bottom: 27.5%;
            right: 20.3%;
            width: 22px;
            height: 22px;
            display: none;
            z-index: 5;
            cursor: pointer;
            transition: all 0.3s ease;
            animation: bounce 2s infinite;
          }

          @keyframes bounce {
            0%, 20%, 50%, 80%, 100% { transform: translateY(0) rotate(75deg); }
            40% { transform: translateY(-4px) rotate(75deg); }
            60% { transform: translateY(-2px) rotate(75deg); }
          }

          @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
          }
        \`;
        document.head.appendChild(style);

        
        // Function to update background and show/hide elements
        function updateBackground() {
          // Hide all background layers
          const allBackgrounds = document.querySelectorAll('.background-layer');
          allBackgrounds.forEach(bg => bg.classList.remove('active'));
          
          // Show the appropriate background
          if (currentBackground === 3 && background3Completed) {
            document.getElementById('background-3-completed').classList.add('active');
          } else {
            document.getElementById(\`background-\${currentBackground}\`).classList.add('active');
          }
          
          // Show/hide elements based on current background
          const secretArea = document.querySelector('.secret-area');
          const secretAreaFridge = document.querySelector('.secret-area-fridge');
          const backgroundGrid = document.querySelector('.background-grid');
          const returnSpot = document.querySelector('.return-spot');
          const navButtons = document.querySelectorAll('.navigation-arrows');
          const keyImage = document.querySelector('.key-image');
          const specialSpot = document.querySelector('.special-spot');
          const returnSpotFridge = document.querySelector('.return-spot-fridge');
          
          if (secretArea) {
            secretArea.style.display = currentBackground === 3 ? 'block' : 'none';
          }

          if (secretAreaFridge) {
            secretAreaFridge.style.display = currentBackground === 2 ? 'block' : 'none';
          }
          
          if (backgroundGrid) {
            backgroundGrid.style.display = currentBackground === 4 ? 'grid' : 'none';
          }
          
          if (returnSpot) {
            returnSpot.style.display = currentBackground === 4 ? 'flex' : 'none';
          }

          if (returnSpotFridge) {
            returnSpotFridge.style.display = currentBackground === 5 ? 'flex' : 'none';
          }
          
          // Show key image only in completed background 3
          if (keyImage) {
            keyImage.style.display = (currentBackground === 3 && background3Completed) ? 'block' : 'none';
          }
          
          // Show special spot only in background 1
          if (specialSpot) {
            specialSpot.style.display = currentBackground === 1 ? 'block' : 'none';
          }
          
          // Hide navigation arrows in background 4 and 5
          navButtons.forEach(btn => {
            if (currentBackground === 4 || currentBackground === 5) {
              btn.style.display = 'none';
            } else {
              btn.style.display = 'flex';
            }
          });
        }

        // Function to navigate backgrounds
        function navigateBackground(direction) {
          if (!gameActive) return; // Disable navigation before game starts
          
          if (direction === 'left') {
            // Skip background 4 when going left
            if (currentBackground === 1) {
              currentBackground = 3; // From 1 go to 3 (skipping 4)
            } else if (currentBackground === 3) {
              currentBackground = 2;
            } else if (currentBackground === 2) {
              currentBackground = 1;
            }
          } else {
            // Skip background 4 when going right  
            if (currentBackground === 1) {
              currentBackground = 2;
            } else if (currentBackground === 2) {
              currentBackground = 3;
            } else if (currentBackground === 3) {
              currentBackground = 1; // From 3 go to 1 (skipping 4)
            }
          }
          updateBackground();
        }

        // Start the actual game
        function startActualGame() {
          gameActive = true;
          generateSafeCode();
          startGameTimer();
          
          // Remove intro message
          const introMessage = document.querySelector('.intro-message');
          const introMessageOverlay = document.querySelector('.intro-message-overlay')
          if (introMessage) {
            introMessage.remove();
            introMessageOverlay.remove();
          }
          
          // Enable navigation arrows
          const navButtons = document.querySelectorAll('.navigation-arrows');
          navButtons.forEach(btn => {
            btn.style.opacity = '1';
            btn.style.pointerEvents = 'auto';
          });
        }

        // Create game container
        const container = document.createElement('div');
        container.id = 'escape-game-container';
        
        // Create game content with empty background images initially
        container.innerHTML = \`
          <div id="escape-game">
            <!-- Background layers with IDs - images will be set after preloading -->
            <div class="background-layer active" id="background-1"></div>
            <div class="background-layer" id="background-2"></div>
            <div class="background-layer" id="background-3"></div>
            <div class="background-layer" id="background-3-completed"></div>
            <div class="background-layer" id="background-4"></div>
            <div class="background-layer" id="background-5"></div>
            
            <div class="game-header">
              <div class="game-timer" id="game-timer">0:55</div>
              <button class="close-button">&times;</button>
            </div>
            
            <button class="navigation-arrows nav-left"></button>
            <button class="navigation-arrows nav-right"></button>
            
            <div class="intro-message-overlay"></div>
            <div class="intro-message">
              <h3>You’re locked in the house!</h3>
              <div class="discount-info">
                Escape within <span style="display: inline-block; margin-left: 0.3em; padding: 0.1em 0.2em; background-color: #F59E0B; color: white; font-weight: 700; font-size: 19px; border-radius: 4px;">0:55</span>
                <p>to unlock 
                  <span style="font-weight: 700; color: #16A34A; text-decoration: underline wavy #16A34A;">
                    \${discountValue}\${discountType === "fixed" ? "$" : "%"}</span> discount.
                </p>
              </div>
              <button class="start-game-button" onclick="window.startEscapeGame()">Start Game</button>
            </div>
            
            <div class="game-content">
              <div class="game-area" id="game-area">
                <div class="special-spot"></div>
                <div class="secret-area" style="display: none;"></div>
                <div class="secret-area-fridge" style="display: none;"></div>
                <div class="return-spot" style="display: none;">←</div>
                <div class="return-spot-fridge" style="display: none;">←</div>
                <div class="background-grid" style="display: none;">
                  <div class="grid-cell" data-cell="1">1</div>
                  <div class="grid-cell" data-cell="2">2</div>
                  <div class="grid-cell" data-cell="3">3</div>
                  <div class="grid-cell" data-cell="4">4</div>
                  <div class="grid-cell" data-cell="5">5</div>
                  <div class="grid-cell" data-cell="6">6</div>
                  <div class="grid-cell" data-cell="7">7</div>
                  <div class="grid-cell" data-cell="8">8</div>
                  <div class="grid-cell" data-cell="9">9</div>
                  <div class="grid-cell grid-exit" data-cell="X">X</div>
                  <div class="grid-cell" data-cell="0">0</div>
                  <div class="grid-cell grid-check" data-cell="✓">✓</div>
                </div>

                <div class="key-image" style="display: none;"></div>
              </div>

              <div class="inventory">
                <div class="inventory-slot" data-slot="1"></div>
                <div class="inventory-slot" data-slot="2"></div>
                <div class="inventory-slot" data-slot="3"></div>
              </div>
            </div>
          </div>
        \`;

        // Make start function globally accessible
        window.startEscapeGame = startActualGame;

        // Track user interaction
        function trackInteraction() {
          if (!hasInteracted) {
            hasInteracted = true;
            document.removeEventListener('click', trackInteraction);
          }
        }

        // Track time spent when user leaves page
        window.addEventListener('beforeunload', () => {
          if (gameStartTime && !gameCompleted) {
            const finalTime = Math.floor((Date.now() - gameStartTime) / 1000);
            if (finalTime > 0) {
              trackingData.timeSpent = finalTime;
            }
            sendBatchedData();
          }
        });

        // Show game function
        function showGame() {
          if (gameStarted) return;
          
          gameStarted = true;
          gameStartTime = Date.now();
          
          // Track game view (batched)
          trackingData.gameView = true;
          
          container.style.display = 'flex';
          updateBackground(); // Set initial background
          
          // Add interaction listeners after game is shown
          document.addEventListener('click', trackInteraction);
        }

        // Initialize game after preloading images
        function initializeGameAfterPreload() {
          // Set background images using the preloaded image elements
          // This approach uses the already loaded images from cache
          const bg1 = document.getElementById('background-1');
          const bg2 = document.getElementById('background-2');
          const bg3 = document.getElementById('background-3');
          const bg3Completed = document.getElementById('background-3-completed');
          const bg4 = document.getElementById('background-4');
          const bg5 = document.getElementById('background-5');
          
          // Append the preloaded images directly as background
          bg1.appendChild(preloadedImages.background1.cloneNode());
          bg2.appendChild(preloadedImages.background2.cloneNode());
          bg3.appendChild(preloadedImages.background3.cloneNode());
          bg3Completed.appendChild(preloadedImages.background3Completed.cloneNode());
          bg4.appendChild(preloadedImages.background4.cloneNode());
          bg5.appendChild(preloadedImages.background5.cloneNode());
          
          // Style the images to cover the full background
          [bg1, bg2, bg3, bg3Completed, bg4, bg5].forEach(bgDiv => {
            const img = bgDiv.querySelector('img');
            if (img) {
              img.style.width = '100%';
              img.style.height = '100%';
              img.style.objectFit = 'cover';
              img.style.position = 'absolute';
              img.style.top = '0';
              img.style.left = '0';
              img.style.zIndex = '-1';
            }
          });

          // Set up the key image - replace the div with img element
          const keyImageDiv = document.querySelector('.key-image');
          if (keyImageDiv && preloadedImages.key) {
            // Replace the div with the actual img element
            const keyImg = preloadedImages.key.cloneNode();
            keyImg.className = 'key-image';
            keyImg.style.position = 'absolute';
            keyImg.style.bottom = '27.5%';
            keyImg.style.right = '20.3%';
            keyImg.style.width = '22px';
            keyImg.style.height = '22px';
            keyImg.style.display = 'none';
            keyImg.style.zIndex = '5';
            keyImg.style.cursor = 'pointer';
            keyImg.style.transition = 'all 0.3s ease';
            keyImg.style.animation = 'bounce 2s infinite';
            keyImg.style.objectFit = 'contain';
            
            // Replace the div with the img
            keyImageDiv.parentNode.replaceChild(keyImg, keyImageDiv);
          }

          const leftArrowButton = document.querySelector('.nav-left');
          const rightArrowButton = document.querySelector('.nav-right');

          if (leftArrowButton && rightArrowButton && preloadedImages.arrow) {
            // Create the arrow image and clone the preloaded image
            const arrowImg = preloadedImages.arrow.cloneNode();
            arrowImg.className = 'navigation-arrows';

            // Replace the left arrow button with the left arrow image
            const leftArrowImg = arrowImg.cloneNode();
            leftArrowImg.classList.add('nav-left');
            leftArrowImg.style.left = '20px'; // Position to the left
            leftArrowButton.parentNode.replaceChild(leftArrowImg, leftArrowButton);
            
            // Replace the right arrow button with the right arrow image and flip it
            const rightArrowImg = arrowImg.cloneNode();
            rightArrowImg.classList.add('nav-right');
            rightArrowImg.style.right = '20px'; // Position to the right
            
            // Apply rotation and flip using CSS transformations
            rightArrowImg.style.transform = 'rotateY(-180deg)';
            
            rightArrowButton.parentNode.replaceChild(rightArrowImg, rightArrowButton);
          }
          
          // Now initialize the game
          initializeGame();
        }

        // Initialize game
        document.body.appendChild(container);
        
        // Wait for preloading to complete before initializing
        preloadBackgrounds()
          .then(() => {
            initializeGameAfterPreload();
            updateBackground();   // Show initial background
          })
          .catch(err => {
            console.error('Error preloading images:', err);
            // Initialize anyway to avoid freezing UI
            initializeGame();
            updateBackground();
          });

        let correctSequence = []; // Will be dynamically generated
        let background3Completed = false;
        let keyCollected = false; // Track if key is collected

        function generateSafeCode() {
          const firstDigit = '3';
          const secondDigit = '5'; // Number of plants
          const clockSum = 1 + 7 + 5 + 4; // Sum of clock digits = 17
          const thirdDigit = '1'; // First digit of 17
          const fourthDigit = '7'; // Second digit of 17
          
          correctSequence = [firstDigit, secondDigit, thirdDigit, fourthDigit];
        }

        // Add event listeners
        function initializeGame() {
          const gameContainer = document.getElementById('escape-game-container');
          const closeButton = gameContainer.querySelector('.close-button');
          const slots = document.querySelectorAll('.inventory-slot');
          const specialSpot = document.querySelector('.special-spot');
          const secretArea = document.querySelector('.secret-area');
          const secretAreaFridge = document.querySelector('.secret-area-fridge');
          const returnSpot = document.querySelector('.return-spot');
          const gridCells = document.querySelectorAll('.grid-cell');
          const navLeft = gameContainer.querySelector('.nav-left');
          const navRight = gameContainer.querySelector('.nav-right');
          const keyImage = document.querySelector('.key-image');
          const returnSpotFridge = document.querySelector('.return-spot-fridge');

          // Grid interaction state
          let gridSequence = [];

          closeButton.onclick = () => {
            gameContainer.style.display = 'none';
            
            // Track final time if game was started but not completed
            if (gameStartTime && !gameCompleted) {
              const finalTime = Math.floor((Date.now() - gameStartTime) / 1000);
              if (finalTime > 0) {
                trackingData.timeSpent = finalTime;
              }
              
              // Track no interaction if user didn't interact with game
              if (!hasInteracted) {
                trackingData.noInteraction = true;
              }
            }
            
            // Send batched data when closing
            sendBatchedData();
          };

          // Navigation event listeners
          navLeft.onclick = (e) => {
            e.stopPropagation();
            hasInteracted = true;
            navigateBackground('left');
          };

          navRight.onclick = (e) => {
            e.stopPropagation();
            hasInteracted = true;
            navigateBackground('right');
          };

          // Secret area click listener (background 3 to background 4)
          secretArea.onclick = (e) => {
            e.stopPropagation();
            if (!gameActive || background3Completed) return;      
            hasInteracted = true;
            if (currentBackground === 3) {
              currentBackground = 4;
              updateBackground();
            }
          };

          secretAreaFridge.onclick = (e) => {
            e.stopPropagation();
            if (!gameActive) return;      
            if (currentBackground === 2) {
              currentBackground = 5;
              updateBackground();
            }
          };

          // Return spot click listener (background 4 to background 3)
          returnSpot.onclick = (e) => {
            e.stopPropagation();
            if (!gameActive) return;
            hasInteracted = true;
            if (currentBackground === 4) {
              currentBackground = 3;
              updateBackground();
              // Reset grid sequence when returning
              gridSequence = [];
              gridCells.forEach(cell => {
                cell.classList.remove('activated');
              });
            }
          };

          returnSpotFridge.onclick = (e) => {
            e.stopPropagation();
            if (!gameActive) return;
            if (currentBackground === 5) {
              currentBackground = 2;
              updateBackground();
            }
          };

          // Grid cell click listeners
          gridCells.forEach(cell => {
            cell.onclick = (e) => {
              e.stopPropagation();
              if (!gameActive || timerExpired) return;
              
              hasInteracted = true;
              const cellValue = cell.getAttribute('data-cell');
              
              if (cellValue === 'X') {
                // Reset sequence
                gridSequence = [];
                gridCells.forEach(c => c.classList.remove('activated'));
                console.log('Grid sequence reset');
              } else if (cellValue === '✓') {
                // Check if sequence is correct
                const isCorrect = JSON.stringify(gridSequence) === JSON.stringify(correctSequence);
                if (isCorrect && gridSequence.length === correctSequence.length) {
                  background3Completed = true;
                  
                  // Visual feedback for success
                  cell.style.background = 'rgba(16, 185, 129, 0.8)';
                  setTimeout(() => {
                    currentBackground = 3;
                    updateBackground();
                  }, 1000);
                } else {
                  gridSequence = [];
                  gridCells.forEach(c => c.classList.remove('activated'));
                }
              } else {
                // Add digit to sequence
                if (gridSequence.length < 4) {
                  gridSequence.push(cellValue);
                  cell.classList.add('activated');
                  console.log('Grid sequence:', gridSequence);
                }
              }
            };
          });

          // Key image click listener
          function toggleInventorySlot(slot) {
            // If the slot already contains a key (i.e., it's filled)
            if (slot.classList.contains('filled')) {
              // Remove the 'filled' and 'key-slot' classes to "un-collect" the key
              slot.classList.remove('filled');
              slot.classList.remove('key-slot');
            } else {
              // Otherwise, add the key to the inventory slot
              slot.classList.add('filled');
              slot.classList.add('key-slot');
            }
          }

          // Key image click event handler (key collection)
          keyImage.onclick = (e) => {
            e.stopPropagation();
            if (!gameActive || keyCollected) return;

            hasInteracted = true;

            keyImage.remove();

            // Find the first empty slot
            const emptySlot = Array.from(slots).find(slot => !slot.classList.contains('filled'));
            if (emptySlot) {
              // Add the key to the inventory
              emptySlot.classList.add('filled');
              emptySlot.classList.add('key-slot');
              emptySlot.classList.add('used-inventory');

              // Clone the key image into the inventory slot
              if (preloadedImages.key) {
                const keyImg = preloadedImages.key.cloneNode();
                keyImg.style.width = '90%';
                keyImg.style.height = '90%';
                keyImg.style.objectFit = 'contain';
                emptySlot.appendChild(keyImg);
              }

              // Mark the key as collected
              keyCollected = true;
              collectedItems.push('key');
            }
          };

          // Add event listeners to inventory slots to allow toggling
          slots.forEach(slot => {
            slot.addEventListener('click', () => {
              toggleInventorySlot(slot);  // Toggle the inventory slot when clicked
            });
          });

          // Game completion handler
          specialSpot.onclick = async (e) => {
            e.stopPropagation();
            if (!gameActive || timerExpired || gameCompleted) return; // Prevent completion if time expired
            
            // Check if key is collected and selected in inventory
            const hasKeyInInventory = Array.from(slots).some(slot => slot.classList.contains('key-slot'));
            
            if (background3Completed && keyCollected && hasKeyInInventory) {
              gameCompleted = true;
              
              // Clear timer
              if (gameTimer) {
                clearInterval(gameTimer);
              }

              try {
                // Track final time spent (batched)
                if (gameStartTime) {
                  const finalTime = Math.floor((Date.now() - gameStartTime) / 1000);
                  if (finalTime > 0) {
                    trackingData.timeSpent = finalTime;
                  }
                }

                // Generate coupon
                const response = await fetch(\`\${serverOrigin}/api/projects/\${projectId}/statistics/coupons\`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json'
                  }
                });

                if (!response.ok) {
                  throw new Error(\`HTTP error! status: \${response.status}\`);
                }

                const data = await response.json();
                
                if (data.coupon) {
                  // Track game completion with coupon (immediate)
                  await trackEventImmediate('gameCompletion', { 
                    couponId: data.coupon._id.toString()
                  });
                  
                  // Send batched data after successful completion
                  sendBatchedData();

                  // Create overlay
                  const successMessageOverlay = document.createElement('div');
                  successMessageOverlay.style.position = 'fixed';
                  successMessageOverlay.style.top = '0';
                  successMessageOverlay.style.left = '0';
                  successMessageOverlay.style.width = '100%';
                  successMessageOverlay.style.height = '100%';
                  successMessageOverlay.style.background = 'rgba(0, 0, 0, 0.4)';
                  successMessageOverlay.style.zIndex = '99998';

                  // Create success message
                  const successMessage = document.createElement('div');
                  successMessage.style.position = 'absolute';
                  successMessage.style.top = '50%';
                  successMessage.style.left = '50%';
                  successMessage.style.transform = 'translate(-50%, -50%)';
                  successMessage.style.background = 'rgba(255, 255, 255, 0.95)';
                  successMessage.style.backdropFilter = 'blur(8px)';
                  successMessage.style.padding = '20px 24px';
                  successMessage.style.borderRadius = '16px';
                  successMessage.style.textAlign = 'center';
                  successMessage.style.border = '1px solid rgba(79, 70, 229, 0.1)';
                  successMessage.style.boxShadow = '0 12px 24px rgba(0, 0, 0, 0.1)';
                  successMessage.style.zIndex = '99999';
                  successMessage.style.width = '60%';
                  successMessage.style.color = '#333';
                  successMessage.style.cursor = 'pointer';
                  successMessage.style.userSelect = 'none';

                  // Initial message content
                  successMessage.innerHTML = \`
                    <h3 style="margin: 0; color: #363636; font-size: 20px; font-weight: 700; margin-bottom: 10px;">Nice work!</h3>
                    <div style="font-size: 20px; font-weight: 600; color: black;">
                      You cracked the code and made it out!
                      <div id="code-container" style="background: rgba(245, 158, 11, 0.1); color: #333; padding: 15px; border-radius: 8px; margin: 15px 0; min-height: 50px; display: flex; align-items: center; justify-content: center; font-family: 'Courier New', monospace; border: 1px solid rgba(245, 158, 11, 0.3);">
                        <span style="font-size: 16px; color: #666;">SUCCESS!</span>
                      </div>
                      <div id="discount-info" style="margin-top: 0px;">
                        You unlocked <span style="font-weight: 700; color: #16A34A; text-decoration: underline wavy #16A34A;">\${data.coupon.discountValue}\${data.coupon.discountType === "fixed" ? "$" : "%"} discount!</span>
                      </div>
                    </div>
                  \`;

                  let codeGenerated = false;

                  // Click handler for code generation
                  successMessage.onclick = (e) => {
                    e.stopPropagation();
                    if (codeGenerated) return;
                    
                    const codeContainer = successMessage.querySelector('#code-container');
                    
                    // Change to generating state
                    codeContainer.style.background = 'rgba(245, 158, 11, 0.2)';
                    codeContainer.style.border = '1px solid rgba(245, 158, 11, 0.5)';
                    
                    // Generating animation
                    let dots = '';
                    const generatingInterval = setInterval(() => {
                      dots = dots.length >= 3 ? '' : dots + '.';
                      codeContainer.innerHTML = \`
                        <span style="font-size: 16px; color: #333;">
                          Generating your code\${dots}
                        </span>
                      \`;
                    }, 300);
                    
                    // Show random characters first (hacker effect)
                    setTimeout(() => {
                      clearInterval(generatingInterval);
                      
                      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
                      const finalCode = data.coupon.code;
                      let currentCode = '';
                      let iterations = 0;
                      const maxIterations = 20;
                      
                      const scrambleInterval = setInterval(() => {
                        currentCode = '';
                        for (let i = 0; i < finalCode.length; i++) {
                          if (iterations > i * 2) {
                            currentCode += finalCode[i];
                          } else {
                            currentCode += chars[Math.floor(Math.random() * chars.length)];
                          }
                        }
                        
                        codeContainer.innerHTML = \`
                          <strong style="font-size: 24px; color: #333; font-family: 'Courier New', monospace;">
                            \${currentCode}
                          </strong>
                        \`;
                        
                        iterations++;
                        
                        if (iterations > maxIterations) {
                          clearInterval(scrambleInterval);
                          
                          // Final reveal
                          codeContainer.style.background = 'rgba(245, 158, 11, 0.3)';
                          codeContainer.style.border = '2px solid #F59E0B';
                          codeContainer.innerHTML = \`
                            <div>
                              <div style="font-size: 12px; color: #F59E0B; margin-bottom: 5px; font-weight: 600;">YOUR DISCOUNT CODE</div>
                              <strong style="font-size: 24px; color: #333; font-family: 'Courier New', monospace; font-weight: 800;">
                                \${finalCode}
                              </strong>
                            </div>
                          \`;
                          
                          codeGenerated = true;
                        }
                      }, 100);
                    }, 1500);
                  };

                  // Add both elements to the game
                  document.getElementById('escape-game').appendChild(successMessageOverlay);
                  document.getElementById('escape-game').appendChild(successMessage);
                }
              } catch (error) {
                console.error('Error completing game:', error);
                gameCompleted = false;
                gameStartTime = Date.now(); // Resume timing if game completion fails
              }
            } else {
              // Show specific hint messages
              let hintText = '';
              if (!background3Completed) {
                hintText = 'I need a key to leave.';
              } else if (!keyCollected) {
                hintText = 'Collect the key from the safe first!';
              } else if (!hasKeyInInventory) {
                hintText = 'Make sure the key is selected in your inventory!';
              }
              
              const hintMessage = document.createElement('div');
              hintMessage.style.position = 'absolute';
              hintMessage.style.top = '20px';
              hintMessage.style.left = '50%';
              hintMessage.style.transform = 'translateX(-50%)';
              hintMessage.style.background = 'rgba(245, 158, 11, 0.95)';
              hintMessage.style.color = 'white';
              hintMessage.style.padding = '15px 20px';
              hintMessage.style.borderRadius = '12px';
              hintMessage.style.fontSize = '14px';
              hintMessage.style.fontWeight = '600';
              hintMessage.style.zIndex = '15';
              hintMessage.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.3)';
              hintMessage.textContent = hintText;
              
              document.getElementById('escape-game').appendChild(hintMessage);
              
              setTimeout(() => {
                if (hintMessage.parentNode) {
                  hintMessage.remove();
                }
              }, 3000);
            }
          };
        }

        // Setup all trigger methods
        function setupTriggers() {
          ${
            project.settings.exitIntentEnabled
              ? `
          document.addEventListener('mouseleave', (e) => {
            if (e.clientY <= 0) {
              showGame();
            }
          });`
              : ""
          } 

          ${
            project.settings.timeSpentEnabled
              ? `
          let timeSpent = 0;
          const interval = setInterval(() => {
            if (!gameStarted) {
              if (timeSpent >= ${project.settings.timeSpentSeconds}) {
                showGame();
                clearInterval(interval);
              }
              timeSpent++;
            }
          }, 1000);`
              : ""
          }

          ${
            !project.settings.timeSpentEnabled &&
            !project.settings.exitIntentEnabled
              ? `setTimeout(showGame, ${
                  project.settings.timeSpentSeconds * 1000
                });`
              : ""
          }
        }

        // Start triggers after a short delay to ensure DOM is ready
        setTimeout(setupTriggers, 100);
      })();
    `;

    return new Response(script, {
      headers: {
        "Content-Type": "application/javascript",
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  } catch (error) {
    console.error("Error serving game script:", error);
    return new Response("Internal server error", { status: 500 });
  }
}
