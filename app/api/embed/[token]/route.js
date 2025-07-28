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

    // Create the JavaScript code that will be embedded
    const script = `
      (function() {
        // First, verify the page load
        console.log('Escape Room script loaded...');
        
        // Get server origin from script URL
        const scriptElement = document.currentScript;
        const scriptUrl = new URL(scriptElement.src);
        const serverOrigin = scriptUrl.origin;

        // Game state
        const projectId = "${project._id.toString()}";
        let gameStarted = false;
        let selectedItem = null;
        let collectedItems = [];
        let hasInteracted = false;
        let gameStartTime = null;
        let totalTimeSpent = 0;
        let gameCompleted = false;

        // Track statistics function
        async function trackEvent(eventType, data = {}) {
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

        // Track page view
        trackEvent('pageView');

        // Create and inject CSS
        const style = document.createElement('style');
        style.textContent = \`
          #escape-game-container {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: none;
            justify-content: center;
            align-items: center;
            z-index: 99999;
          }

          #escape-game {
            background: #1a1a1b;
            border-radius: 12px;
            padding: 20px;
            width: 600px;
            height: 400px;
            color: white;
            position: relative;
            display: flex;
            gap: 20px;
          }

          .game-area {
            flex: 1;
            border: 1px solid #333;
            border-radius: 8px;
            position: relative;
            cursor: pointer;
          }

          .inventory {
            width: 150px;
            display: flex;
            flex-direction: column;
            gap: 10px;
          }

          .inventory-slot {
            height: 50px;
            border: 1px solid #333;
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #2a2a2b;
          }

          .inventory-slot.filled {
            background: #4F46E5;
          }

          .item {
            width: 30px;
            height: 30px;
            border-radius: 4px;
            position: absolute;
            cursor: pointer;
            transition: all 0.3s ease;
          }

          .item:hover {
            transform: scale(1.1);
          }

          .item-1 { background: #EF4444; }
          .item-2 { background: #10B981; }
          .item-3 { background: #F59E0B; }

          .close-button {
            position: absolute;
            top: 10px;
            right: 10px;
            background: none;
            border: none;
            color: white;
            font-size: 20px;
            cursor: pointer;
          }

          .special-spot {
            position: absolute;
            width: 40px;
            height: 40px;
            border: 2px dashed #666;
            border-radius: 50%;
            cursor: pointer;
          }
        \`;
        document.head.appendChild(style);

        // Create game container
        const container = document.createElement('div');
        container.id = 'escape-game-container';
        
        // Create game content
        container.innerHTML = \`
          <div id="escape-game">
            <button class="close-button">&times;</button>
            
            <div class="game-area" id="game-area">
              <div class="item item-1" style="top: 20%; left: 20%;"></div>
              <div class="item item-2" style="top: 50%; left: 60%;"></div>
              <div class="item item-3" style="top: 70%; left: 30%;"></div>
              <div class="special-spot" style="bottom: 20px; right: 20px;"></div>
            </div>

            <div class="inventory">
              <div class="inventory-slot" data-slot="1"></div>
              <div class="inventory-slot" data-slot="2"></div>
              <div class="inventory-slot" data-slot="3"></div>
            </div>
          </div>
        \`;

        // Track user interaction
        function trackInteraction() {
          if (!hasInteracted) {
            hasInteracted = true;
            document.removeEventListener('click', trackInteraction);
            document.removeEventListener('scroll', trackInteraction);
            document.removeEventListener('keydown', trackInteraction);
          }
        }

        // Track time spent when user leaves page
        window.addEventListener('beforeunload', () => {
          if (gameStartTime && !gameCompleted) {
            const finalTime = Math.floor((Date.now() - gameStartTime) / 1000);
            if (finalTime > 0) {
              trackEvent('timeSpent', { seconds: finalTime });
            }
          }
        });

        // Show game after delay or on exit intent
        function showGame() {
          if (!gameStarted) {
            gameStarted = true;
            gameStartTime = Date.now(); // Start timing when game shows
            const container = document.getElementById('escape-game-container');
            container.style.display = 'flex';
            
            // Track game view
            trackEvent('gameView');

            // Add interaction listeners after game is shown
            document.addEventListener('click', trackInteraction);
            document.addEventListener('scroll', trackInteraction);
            document.addEventListener('keydown', trackInteraction);
          }
        }

        // Initialize game
        document.body.appendChild(container);
        initializeGame();

        // Add event listeners
        function initializeGame() {
          const gameContainer = document.getElementById('escape-game-container');
          const closeButton = gameContainer.querySelector('.close-button');
          const items = document.querySelectorAll('.item');
          const slots = document.querySelectorAll('.inventory-slot');
          const specialSpot = document.querySelector('.special-spot');

          closeButton.onclick = () => {
            gameContainer.style.display = 'none';
          };

          items.forEach(item => {
            item.onclick = () => {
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
                    specialSpot.style.borderColor = '#4F46E5';
                    specialSpot.style.animation = 'pulse 1s infinite';
                  }
                }
              }
            };
          });

          // Game completion handler
          specialSpot.onclick = async () => {
            if (!gameCompleted) {
              gameCompleted = true;

              try {
                // Track final time spent
                if (gameStartTime) {
                  const finalTime = Math.floor((Date.now() - gameStartTime) / 1000);
                  if (finalTime > 0) {
                    await trackEvent('timeSpent', { seconds: finalTime });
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
                  // Track game completion with coupon
                  await trackEvent('gameCompletion', { 
                    couponId: data.coupon._id.toString()
                  });

                  // Show success message
                  const successMessage = document.createElement('div');
                  successMessage.style.position = 'absolute';
                  successMessage.style.top = '50%';
                  successMessage.style.left = '50%';
                  successMessage.style.transform = 'translate(-50%, -50%)';
                  successMessage.style.background = '#1a1a1b';
                  successMessage.style.padding = '20px';
                  successMessage.style.borderRadius = '8px';
                  successMessage.style.textAlign = 'center';
                  successMessage.innerHTML = \`
                    <h3>Congratulations! 🎉</h3>
                    <p>Your discount code is:</p>
                    <strong>\${data.coupon.code}</strong><br>
                    <small>\${data.coupon.discountPercentage}% off</small>
                  \`;
                  document.getElementById('game-area').appendChild(successMessage);
                }
              } catch (error) {
                console.error('Error completing game:', error);
                gameCompleted = false;
                gameStartTime = Date.now(); // Resume timing if game completion fails
              }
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
