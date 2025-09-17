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
          console.log("Project setup verified successfully");
          // Optionally update the local project object
          project.setupVerified = true;
        } else {
          console.error("Failed to verify project setup:", response.statusText);
        }
      } catch (verifyError) {
        console.error("Error during verification:", verifyError);
      }
    } else {
      console.log("Project already verified, skipping verification call");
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
            { id: 'background3Completed', url: \`\${serverOrigin}/background3Completed.webp\` }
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
        let timeRemaining = 60; // 1 minute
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
            if (timeRemaining <= 20) {
              timerElement.style.background = 'linear-gradient(135deg, rgba(239, 68, 68, 0.9), rgba(220, 38, 38, 0.9))';
              timerElement.style.color = 'white';
              timerElement.style.borderColor = 'rgba(239, 68, 68, 0.5)';
            } else if (timeRemaining <= 40) {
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
              
              // Disable special spot
              const specialSpot = document.querySelector('.special-spot');
              if (specialSpot) {
                specialSpot.style.opacity = '0.3';
                specialSpot.style.cursor = 'not-allowed';
                specialSpot.style.animation = 'none';
              }
              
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
              height: min(75vh, 85vw);
              width: min(75vh, 85vw);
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
            z-index: 10;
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
            width: 44px;
            height: 40px;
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

          .inventory-slot.filled {
            background: rgba(79, 70, 229, 0.8);
            border-color: #4F46E5;
            box-shadow: 0 4px 8px rgba(79, 70, 229, 0.3);
          }

          .item {
            width: 40px;
            height: 40px;
            border-radius: 8px;
            position: absolute;
            cursor: pointer;
            transition: all 0.3s ease;
            border: 2px solid white;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.5);
          }

          .item:hover {
            transform: scale(1.2);
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.7);
          }

          @media (max-width: 767px) {
            .item {
              width: 35px;
              height: 35px;
            }
          }

          .item-1 { background: #EF4444; }
          .item-2 { background: #10B981; }
          .item-3 { background: #F59E0B; }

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
            width: 60px;
            height: 60px;
            border: 3px dashed rgba(255, 255, 255, 0.8);
            border-radius: 50%;
            cursor: pointer;
            bottom: 30px;
            right: 30px;
            background: rgba(255, 255, 255, 0.2);
            transition: all 0.3s ease;
          }

          .special-spot:hover {
            border-color: #4F46E5;
            background: rgba(79, 70, 229, 0.3);
            transform: scale(1.1);
          }

          .special-spot.disabled {
            opacity: 0.3;
            cursor: not-allowed;
          }

          .special-spot.disabled:hover {
            transform: none;
            border-color: rgba(255, 255, 255, 0.8);
            background: rgba(255, 255, 255, 0.2);
          }

          /* 3x4 Grid for background 4 */
          .background-grid {
            position: absolute;
            top: 15%;
            left: 15%;
            width: 70%;
            height: 65%;
            display: none;
            grid-template-columns: repeat(3, 1fr);
            grid-template-rows: repeat(4, 1fr);
            gap: 8px;
            padding: 15px;
            background: rgba(0, 0, 0, 0.3);
            border-radius: 12px;
            border: 2px solid rgba(255, 255, 255, 0.2);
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
            font-size: 24px;
            font-weight: bold;
            color: white;
            position: relative;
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
          .return-spot {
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

          .return-spot:hover {
            background: rgba(220, 38, 38, 1);
            transform: scale(1.1);
            box-shadow: 0 4px 8px rgba(239, 68, 68, 0.4);
          }

          /* Transparent clickable area for background 3 */
          .secret-area {
            position: absolute;
            top: 64%;
            left: 73.5%;
            width: 40px;
            height: 35px;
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
            top: 50%;
            transform: translateY(-50%);
            background: linear-gradient(135deg, rgba(79, 70, 229, 0.9), rgba(99, 102, 241, 0.9));
            border: none;
            color: white;
            font-size: 24px;
            font-weight: bold;
            cursor: pointer;
            width: 50px;
            height: 50px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10;
            transition: all 0.3s ease;
            box-shadow: 0 4px 8px rgba(79, 70, 229, 0.3);
            border: 1px solid rgba(255, 255, 255, 0.2);
          }

          .navigation-arrows:hover {
            background: linear-gradient(135deg, rgba(99, 102, 241, 1), rgba(79, 70, 229, 1));
            transform: translateY(-50%) scale(1.15);
            box-shadow: 0 6px 12px rgba(79, 70, 229, 0.5);
          }

          .navigation-arrows:active {
            transform: translateY(-50%) scale(1.05);
          }

          .nav-left {
            left: 20px;
          }

          .nav-right {
            right: 20px;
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

          .intro-message {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(255, 255, 255, 0.98);
            backdrop-filter: blur(10px);
            padding: 40px;
            border-radius: 20px;
            text-align: center;
            border: 1px solid rgba(79, 70, 229, 0.2);
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
            z-index: 20;
            max-width: 85%;
            color: #1a1a1b;
          }

          .intro-message h3 {
            margin-top: 0;
            color: #4F46E5;
            font-size: 24px;
            font-weight: 700;
            margin-bottom: 15px;
          }

          .intro-message p {
            margin: 15px 0;
            color: #374151;
            font-size: 16px;
            line-height: 1.5;
          }

          .intro-message .discount-info {
            background: linear-gradient(135deg, rgba(79, 70, 229, 0.1), rgba(99, 102, 241, 0.1));
            color: #4F46E5;
            font-weight: 600;
            padding: 12px 20px;
            border-radius: 12px;
            margin: 20px 0;
            border: 1px solid rgba(79, 70, 229, 0.2);
          }

          .start-game-button {
            background: linear-gradient(135deg, #4F46E5, #7C3AED);
            border: none;
            color: white;
            padding: 15px 30px;
            border-radius: 12px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            margin-top: 20px;
            box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
          }

          .start-game-button:hover {
            background: linear-gradient(135deg, #7C3AED, #6366F1);
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(79, 70, 229, 0.4);
          }

          .start-game-button:active {
            transform: translateY(0);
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
            background-image: url('\${serverOrigin}/key.webp');
            background-size: contain;
            background-repeat: no-repeat;
            background-position: center;
            display: none;
            z-index: 5;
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
          const backgroundGrid = document.querySelector('.background-grid');
          const returnSpot = document.querySelector('.return-spot');
          const navButtons = document.querySelectorAll('.navigation-arrows');
          const keyImage = document.querySelector('.key-image');
          
          if (secretArea) {
            secretArea.style.display = currentBackground === 3 ? 'block' : 'none';
          }
          
          if (backgroundGrid) {
            backgroundGrid.style.display = currentBackground === 4 ? 'grid' : 'none';
          }
          
          if (returnSpot) {
            returnSpot.style.display = currentBackground === 4 ? 'flex' : 'none';
          }
          
          // Show key image only in completed background 3
          if (keyImage) {
            keyImage.style.display = (currentBackground === 3 && background3Completed) ? 'block' : 'none';
          }
          
          // Hide navigation arrows in background 4
          navButtons.forEach(btn => {
            if (currentBackground === 4) {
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
          if (introMessage) {
            introMessage.remove();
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
            
            <div class="game-header">
              <div class="game-timer" id="game-timer">1:00</div>
              <button class="close-button">&times;</button>
            </div>
            
            <button class="navigation-arrows nav-left" style="opacity: 0.3; pointer-events: none;">‹</button>
            <button class="navigation-arrows nav-right" style="opacity: 0.3; pointer-events: none;">›</button>
            
            <div class="intro-message">
              <h3>🏠 Escape the House Challenge</h3>
              <p>You forgot where you put your key, but luckily you have a reserve one inside the safe.</p>
              <div class="discount-info">
                Win a \${discountValue}\${discountType === "fixed" ? "$" : "%"} discount!
              </div>
              <p style="color: #6B7280; font-size: 14px;">What was the code again? You have 60 seconds to escape...</p>
              <button class="start-game-button" onclick="window.startEscapeGame()">🎮 Start Your Escape</button>
            </div>
            
            <div class="game-content">
              <div class="game-area" id="game-area">
                <div class="item item-1" style="top: 20%; left: 20%;"></div>
                <div class="item item-2" style="top: 50%; left: 60%;"></div>
                <div class="item item-3" style="top: 70%; left: 30%;"></div>
                <div class="special-spot"></div>
                <div class="secret-area" style="display: none;"></div>
                <div class="return-spot" style="display: none;">←</div>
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
          
          // Append the preloaded images directly as background
          bg1.appendChild(preloadedImages.background1.cloneNode());
          bg2.appendChild(preloadedImages.background2.cloneNode());
          bg3.appendChild(preloadedImages.background3.cloneNode());
          bg3Completed.appendChild(preloadedImages.background3Completed.cloneNode());
          bg4.appendChild(preloadedImages.background4.cloneNode());
          
          // Style the images to cover the full background
          [bg1, bg2, bg3, bg3Completed, bg4].forEach(bgDiv => {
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
          
          // Now initialize the game
          initializeGame();
        }

        // Initialize game
        document.body.appendChild(container);
        
        // Wait for preloading to complete before initializing
        preloadBackgrounds()
          .then(() => {
            console.log('All backgrounds preloaded');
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

        function generateSafeCode() {
          const firstDigit = Math.floor(Math.random() * 10).toString(); // Random 0-9
          const secondDigit = '4'; // Number of plants
          const clockSum = 1 + 7 + 5 + 4; // Sum of clock digits = 17
          const thirdDigit = '1'; // First digit of 17
          const fourthDigit = '7'; // Second digit of 17
          
          correctSequence = [firstDigit, secondDigit, thirdDigit, fourthDigit];
          console.log('Safe code generated:', correctSequence.join(''));
        }

        // Add event listeners
        function initializeGame() {
          const gameContainer = document.getElementById('escape-game-container');
          const closeButton = gameContainer.querySelector('.close-button');
          const items = document.querySelectorAll('.item');
          const slots = document.querySelectorAll('.inventory-slot');
          const specialSpot = document.querySelector('.special-spot');
          const secretArea = document.querySelector('.secret-area');
          const returnSpot = document.querySelector('.return-spot');
          const gridCells = document.querySelectorAll('.grid-cell');
          const navLeft = gameContainer.querySelector('.nav-left');
          const navRight = gameContainer.querySelector('.nav-right');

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
            if (!gameActive) return;
            hasInteracted = true;
            if (currentBackground === 3) {
              currentBackground = 4;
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
                  console.log('Correct sequence entered!');
                  
                  // Visual feedback for success
                  cell.style.background = 'rgba(16, 185, 129, 0.8)';
                  setTimeout(() => {
                    currentBackground = 3;
                    updateBackground();
                  }, 1000);
                } else {
                  // Wrong sequence
                  console.log('Wrong sequence. Expected:', correctSequence, 'Got:', gridSequence);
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

          items.forEach(item => {
            item.onclick = (e) => {
              e.stopPropagation();
              if (!gameActive) return; // Disable item collection before game starts
              
              hasInteracted = true;
              if (!collectedItems.includes(item.className)) {
                // Find first empty slot
                const emptySlot = Array.from(slots).find(slot => !slot.classList.contains('filled'));
                if (emptySlot) {
                  emptySlot.classList.add('filled');
                  emptySlot.style.background = window.getComputedStyle(item).backgroundColor;
                  collectedItems.push(item.className);
                  item.style.display = 'none';

                  // Check if all items are collected
                  if (collectedItems.length === 3) {
                    // Don't automatically enable special spot - require grid sequence too
                    console.log('All items collected! Now enter the code in background 4.');
                  }
                }
              }
            };
          });

          // Game completion handler
          specialSpot.onclick = async (e) => {
            e.stopPropagation();
            if (!gameActive || timerExpired || gameCompleted) return; // Prevent completion if time expired
            
            // Check if all items collected and correct grid sequence entered
            const correctGridSequence = JSON.stringify(gridSequence) === JSON.stringify(correctSequence);
            
            if (collectedItems.length === 3 && background3Completed) {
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

                  // Show success message
                  const successMessage = document.createElement('div');
                  successMessage.style.position = 'absolute';
                  successMessage.style.top = '50%';
                  successMessage.style.left = '50%';
                  successMessage.style.transform = 'translate(-50%, -50%)';
                  successMessage.style.background = 'linear-gradient(135deg, rgba(16, 185, 129, 0.95), rgba(5, 150, 105, 0.95))';
                  successMessage.style.backdropFilter = 'blur(10px)';
                  successMessage.style.padding = '40px';
                  successMessage.style.borderRadius = '20px';
                  successMessage.style.textAlign = 'center';
                  successMessage.style.border = '2px solid rgba(255, 255, 255, 0.3)';
                  successMessage.style.boxShadow = '0 25px 50px rgba(0, 0, 0, 0.4)';
                  successMessage.style.zIndex = '20';
                  successMessage.style.color = 'white';
                  successMessage.style.animation = 'fadeInScale 0.5s ease-out';
                  successMessage.innerHTML = \`
                    <div style="font-size: 60px; margin-bottom: 20px;">🎉</div>
                    <h3 style="margin: 0 0 15px 0; color: white; font-size: 28px; font-weight: 700;">Congratulations!</h3>
                    <p style="margin: 15px 0; color: rgba(255, 255, 255, 0.9); font-size: 18px;">You've successfully escaped!</p>
                    <div style="background: rgba(255, 255, 255, 0.2); padding: 20px; border-radius: 12px; margin: 25px 0;">
                      <p style="margin: 0 0 10px 0; color: white; font-weight: 600;">Your discount code:</p>
                      <div style="background: rgba(255, 255, 255, 0.9); color: #1F2937; padding: 15px; border-radius: 8px; margin: 10px 0;">
                        <strong style="font-size: 28px; font-family: monospace;">\${data.coupon.code}</strong>
                      </div>
                      <small style="color: rgba(255, 255, 255, 0.8); font-size: 16px;">\${data.coupon.discountValue}\${data.coupon.discountType === "fixed" ? "$" : "%"} off your next purchase!</small>
                    </div>
                  \`;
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
              if (collectedItems.length < 3) {
                hintText = 'Collect all 3 items first! (' + collectedItems.length + '/3 collected)';
              } else if (!correctGridSequence) {
                if (gridSequence.length === 0) {
                  hintText = 'Enter the safe code in background 4!';
                } else {
                  hintText = 'Wrong code! Try again in background 4.';
                  // Reset the grid
                  gridSequence = [];
                  gridCells.forEach(cell => {
                    cell.classList.remove('activated');
                  });
                }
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