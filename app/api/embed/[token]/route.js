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
      return new Response("Project not found", { status: 404 });
    }

    // Get the first active coupon
    const activeCoupons = project.getActiveCoupons();
    const coupon = activeCoupons[0];
    if (!coupon) {
      return new Response("No active coupons found", { status: 404 });
    }

    // Create the JavaScript code that will be embedded
    const script = `
      (function() {
        // First, verify the page load
        console.log('Escape Room script loaded...');
        
        ${
          !project.setupVerified
            ? `
        // Initial setup verification - only runs once
        const scriptElement = document.currentScript;
        const scriptUrl = new URL(scriptElement.src);
        const serverOrigin = scriptUrl.origin;
        
        // Make verification request
        fetch(\`\${serverOrigin}/api/projects/activity/${token}\`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          }
        })
        .then(response => response.json())
        .then(data => {
          // If verification was successful or already verified
          if (data.verified || data.success) {
            // Create and dispatch verification event to both contexts
            const verificationEvent = new CustomEvent('escapeRoomVerified', {
              detail: {
                token: '${token}',
                serverOrigin
              }
            });
            // Dispatch in client's website
            document.dispatchEvent(verificationEvent);
            
            // Try to dispatch to parent if in iframe
            try {
              if (window.parent && window.parent !== window) {
                window.parent.document.dispatchEvent(verificationEvent);
              }
            } catch (e) {
              // Ignore cross-origin errors
              console.log('Could not dispatch to parent - cross-origin restriction');
            }
          }
        })
        .catch(error => console.error('Verification error:', error));`
            : ""
        }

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
            width: 320px;
            color: white;
            text-align: center;
            position: relative;
          }

          .escalator {
            width: 280px;
            height: 200px;
            margin: 20px auto;
            background: #2a2a2b;
            border-radius: 8px;
            position: relative;
            overflow: hidden;
          }

          .doors {
            position: absolute;
            top: 0;
            width: 50%;
            height: 100%;
            background: #3a3a3b;
            transition: transform 1s ease;
          }

          .door-left {
            left: 0;
            transform-origin: left;
          }

          .door-right {
            right: 0;
            transform-origin: right;
          }

          .doors.open .door-left {
            transform: translateX(-100%);
          }

          .doors.open .door-right {
            transform: translateX(100%);
          }

          .note {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #f0f0f0;
            padding: 15px;
            border-radius: 5px;
            color: #1a1a1b;
            font-size: 14px;
            display: none;
          }

          .game-button {
            background: #4F46E5;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            margin: 5px;
            font-size: 14px;
          }

          .game-button:hover {
            background: #4338CA;
          }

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
        \`;
        document.head.appendChild(style);

        // Create game container
        const container = document.createElement('div');
        container.id = 'escape-game-container';
        
        // Create game content
        container.innerHTML = \`
          <div id="escape-game">
            <button class="close-button">&times;</button>
            <h2>Escape Room Challenge</h2>
            <p>Find the secret code hidden in the escalator!</p>
            
            <div class="escalator">
              <div class="doors">
                <div class="door-left"></div>
                <div class="door-right"></div>
                <div class="note">
                  Congratulations! 🎉<br>
                  Your discount code is:<br>
                  <strong>${coupon.code}</strong><br>
                  <small>${coupon.discountPercentage}% off</small>
                </div>
              </div>
            </div>

            <div id="game-controls">
              <button class="game-button" id="inspect-button">Inspect Escalator</button>
              <button class="game-button" id="open-button" style="display: none;">Open Doors</button>
            </div>
          </div>
        \`;

        // Game state
        let gameStarted = false;
        let timeSpentInterval = null;
        let timeSpent = 0;  // Add this line to declare timeSpent

        // Add event listeners
        function initializeGame() {
          const gameContainer = document.getElementById('escape-game-container');
          const closeButton = gameContainer.querySelector('.close-button');
          const inspectButton = document.getElementById('inspect-button');
          const openButton = document.getElementById('open-button');
          const doors = document.querySelector('.doors');
          const note = document.querySelector('.note');

          closeButton.onclick = () => {
            gameContainer.style.display = 'none';
          };

          inspectButton.onclick = () => {
            inspectButton.style.display = 'none';
            openButton.style.display = 'inline-block';
          };

          openButton.onclick = () => {
            doors.classList.add('open');
            setTimeout(() => {
              note.style.display = 'block';
              openButton.style.display = 'none';
            }, 1000);
          };
        }

        // Show game after delay or on exit intent
        function showGame() {
          if (!gameStarted) {
            gameStarted = true;
            const container = document.getElementById('escape-game-container');
            container.style.display = 'flex';
            
            // Clear any existing intervals when game is shown
            if (timeSpentInterval) {
              clearInterval(timeSpentInterval);
              timeSpentInterval = null;
            }
          }
        }

        // Initialize game
        document.body.appendChild(container);
        initializeGame();

        // Setup all trigger methods
        function setupTriggers() {
          // Exit intent detection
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

          // Time spent tracking
          ${
            project.settings.timeSpentEnabled
              ? `
          let timeSpent = 0;  // Initialize timeSpent
          timeSpentInterval = setInterval(() => {
            if (!gameStarted) {
              const timeSpentElement = document.getElementById('time-spent-debug');
              if (timeSpentElement) {
                timeSpentElement.textContent = timeSpent;
              }
              
              if (timeSpent >= ${project.settings.timeSpentSeconds}) {
                showGame();
              }
              timeSpent++;
            } else {
              clearInterval(timeSpentInterval);
            }
          }, 1000);`
              : ""
          }

          // Initial delay trigger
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
