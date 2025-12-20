import { NextResponse } from "next/server";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";

export async function GET(request, { params }) {
  const ERROR_CODES = {
    DB_001: {
      code: "DB_001",
      message: "Failed to connect to MongoDB",
      severity: "CRITICAL",
    },
    DB_002: {
      code: "DB_002",
      message: "Project not found",
      severity: "ERROR",
    },
    NET_001: {
      code: "NET_001",
      message: "Failed to track statistics",
      severity: "WARNING",
    },
    NET_002: {
      code: "NET_002",
      message: "Failed to generate coupon",
      severity: "ERROR",
    },
    IMG_001: {
      code: "IMG_001",
      message: "Failed to preload images",
      severity: "WARNING",
    },
  };

  const logError = (code, info = {}, err = null) => {
    const error = ERROR_CODES[code];
    console.error(`[${error.severity}] ${code}: ${error.message}`, info, err);
  };

  try {
    const { token } = await params;

    // Connect to MongoDB
    try {
      await connectMongo();
    } catch (dbError) {
      logError("DB_001", { token }, dbError);
      return new Response("Service unavailable", { status: 503 });
    }

    // Find project by embedToken
    const project = await Project.findOne({ embedToken: token });
    if (!project) {
      logError("DB_002", { token });
      return new NextResponse("Project not found", { status: 404 });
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
            img.onerror = () => {
              console.error('[IMG_001] Image failed to load:', { 
                imageId: bg.id, 
                url: bg.url,
                timestamp: new Date().toISOString()
              });
              reject(bg.id);
            };
          }));

          return Promise.all(promises);
        }
        
        // optionally expose the function to global scope:
        // Removed this section as we'll handle preloading in the main flow

        // Game state
        const projectId = "${project._id.toString()}";
        const discountValue = "${project.settings.discountValue || 10}";
        const discountType = "${project.settings.discountType || "percent"}";
        let gameStarted = false;
        let selectedItem = null;
        let collectedItems = [];
        let hasInteracted = false;
        let gameStartTime = null;
        let totalTimeSpent = 0;
        let lockedScrollPosition = 0;
        let gameCompleted = false;
        let dataSent = false;
        let currentBackground = 2;
        let gameActive = false; // Game timer active
        let timeRemaining = 90; // 1min. 30sec.
        let timerPaused = false;
        let gameTimer = null;
        let timerExpired = false;
        let keyTaken = false;

        const excludedReferrers = ${JSON.stringify(
          project.settings?.excludedReferrers || []
        )};
        const referrerMode = "${
          project.settings?.excludedReferrersMode || "exclude"
        }";

// Platform detection (runs once, stores in memory)
var detectedReferral = null;
var platformDomains = {
  facebook: ['l.facebook.com', 'facebook.com', 'fb.com', 'm.facebook.com'],
  twitter: ['t.co', 'twitter.com', 'x.com'],
  google: ['google.com', 'google.co.uk', 'google.ca'],
  instagram: ['instagram.com', 'l.instagram.com'],
  linkedin: ['linkedin.com', 'lnkd.in'],
  tiktok: ['tiktok.com']
};

var uaMarkers = {
  facebook: ['FBAN', 'FBAV', 'FB_IAB'],
  instagram: ['Instagram'],
  tiktok: ['TikTok', 'musical_ly']
};

var platform = null;
var confidence = 'unknown';
var signal = null;

// Check URL parameters first (strong signal of redirect)
var urlParams = new URLSearchParams(window.location.search);
console.log('[REFERRAL] Checking URL parameters:', window.location.search);

if (urlParams.has('fbclid')) {
  platform = 'facebook';
  confidence = 'strong';
  signal = 'url_param';
  console.log('[REFERRAL] DETECTED from URL param - Platform: facebook | Parameter: fbclid | Confidence: strong');
} else if (urlParams.has('gclid')) {
  platform = 'google';
  confidence = 'strong';
  signal = 'url_param';
  console.log('[REFERRAL] DETECTED from URL param - Platform: google | Parameter: gclid | Confidence: strong');
} else if (urlParams.has('msclkid')) {
  platform = 'microsoft';
  confidence = 'strong';
  signal = 'url_param';
  console.log('[REFERRAL] DETECTED from URL param - Platform: microsoft | Parameter: msclkid | Confidence: strong');
} else {
  console.log('[REFERRAL] No tracking parameters found');
}

// Check document.referrer if no URL param detection
if (!platform) {
  var referer = document.referrer.toLowerCase();
  console.log('[REFERRAL] document.referrer:', document.referrer);

  if (referer) {
    for (var plat in platformDomains) {
      var domains = platformDomains[plat];
      for (var i = 0; i < domains.length; i++) {
        if (referer.indexOf(domains[i]) !== -1) {
          platform = plat;
          confidence = 'strong';
          signal = 'referer';
          console.log('[REFERRAL] MATCH FOUND - Platform:', plat, '| Domain:', domains[i], '| Confidence: strong');
          break;
        }
      }
      if (platform) break;
    }
  } else {
    console.log('[REFERRAL] No referrer header found');
  }
}

// Check User-Agent if still no detection
if (!platform) {
  var ua = navigator.userAgent;
  console.log('[REFERRAL] Checking User-Agent:', ua);
  
  for (var plat in uaMarkers) {
    var markers = uaMarkers[plat];
    for (var i = 0; i < markers.length; i++) {
      if (ua.indexOf(markers[i]) !== -1) {
        platform = plat;
        confidence = 'strong';
        signal = 'user-agent';
        console.log('[REFERRAL] UA MATCH - Platform:', plat, '| Marker:', markers[i], '| Confidence: strong');
        break;
      }
    }
    if (platform) break;
  }
}

// Store detection result
if (platform && confidence === 'strong') {
  detectedReferral = {
    platform: platform,
    confidence: confidence,
    signal: signal,
    detectedAt: new Date().toISOString()
  };
  console.log('[REFERRAL] Detection stored:', detectedReferral);
} else {
  console.log('[REFERRAL] No platform detected - confidence: unknown');
}

function isReferrerAllowed() {
  const referrers = ${JSON.stringify(
    project.settings?.excludedReferrers || []
  )};
  const mode = "${project.settings?.excludedReferrersMode || "exclude"}";
  
  console.log('[REFERRAL] isReferrerAllowed - mode:', mode, '| configured referrers:', referrers);
  
  // If no referrers configured:
  // EXCLUDE mode: allow everyone (nothing to exclude)
  // INCLUDE mode: block everyone (no one to include)
  if (!referrers || referrers.length === 0) {
    const allowed = mode === 'exclude';
    console.log('[REFERRAL] No referrers configured - mode:', mode, '- Result:', allowed ? 'ALLOWED (exclude mode with empty list)' : 'BLOCKED (include mode with empty list)');
    return allowed;
  }
  
  // If we detected a platform (fbclid, gclid, etc.), use that for matching
  if (detectedReferral && detectedReferral.platform) {
    console.log('[REFERRAL] Using detected platform for matching:', detectedReferral.platform);
    
    // Map platform to domain for comparison
    const platformToDomain = {
      facebook: 'facebook.com',
      google: 'google.com',
      twitter: 'twitter.com',
      instagram: 'instagram.com',
      linkedin: 'linkedin.com',
      tiktok: 'tiktok.com',
      microsoft: 'microsoft.com'
    };
    
    const detectedDomain = platformToDomain[detectedReferral.platform];
    
    const matchesAny = referrers.some(function(allowed) {
      try {
        let allowedUrl = allowed.trim();
        if (!allowedUrl) return false;
        
        if (!allowedUrl.match(/^https?:\\/\\//i)) {
          allowedUrl = 'https://' + allowedUrl;
        }
        
        const allowedUrlObj = new URL(allowedUrl);
        const allowedHostname = allowedUrlObj.hostname.toLowerCase().replace(/^www\\./, '');
        
        const matches = detectedDomain === allowedHostname || 
               detectedDomain.endsWith('.' + allowedHostname) ||
               allowedHostname.endsWith('.' + detectedDomain);
        
        if (matches) {
          console.log('[REFERRAL] Detected platform matches configured domain:', allowedHostname);
        }
        
        return matches;
      } catch (e) {
        return false;
      }
    });
    
    const allowed = mode === 'include' ? matchesAny : !matchesAny;
    
    if (mode === 'exclude') {
      console.log('[REFERRAL] EXCLUDE mode - Platform matches list:', matchesAny, '- Result:', allowed ? 'ALLOWED (not in exclude list)' : 'BLOCKED (in exclude list)');
    } else {
      console.log('[REFERRAL] INCLUDE mode - Platform matches list:', matchesAny, '- Result:', allowed ? 'ALLOWED (in include list)' : 'BLOCKED (not in include list)');
    }
    
    return allowed;
  }
  
  // Fallback to checking document.referrer
  const referrer = document.referrer;
  
  if (!referrer) {
    const allowed = mode === 'exclude';
    console.log('[REFERRAL] No referrer or platform detected - mode:', mode, '- Result:', allowed ? 'ALLOWED (exclude mode allows no referrer)' : 'BLOCKED (include mode requires referrer match)');
    return allowed;
  }
  
  try {
    const referrerUrl = new URL(referrer.toLowerCase());
    const referrerHostname = referrerUrl.hostname.replace(/^www\\./, '');
    console.log('[REFERRAL] Checking referrer hostname:', referrerHostname);
    
    const matchesAny = referrers.some(function(allowed) {
      try {
        let allowedUrl = allowed.trim();
        if (!allowedUrl) return false;
        
        if (!allowedUrl.match(/^https?:\\/\\//i)) {
          allowedUrl = 'https://' + allowedUrl;
        }
        
        const allowedUrlObj = new URL(allowedUrl);
        const allowedHostname = allowedUrlObj.hostname.toLowerCase().replace(/^www\\./, '');
        
        const matches = referrerHostname === allowedHostname || 
               referrerHostname.endsWith('.' + allowedHostname);
        
        if (matches) {
          console.log('[REFERRAL] Referrer matches configured domain:', allowedHostname);
        }
        
        return matches;
      } catch (e) {
        return false;
      }
    });
    
    const allowed = mode === 'include' ? matchesAny : !matchesAny;
    
    if (mode === 'exclude') {
      console.log('[REFERRAL] EXCLUDE mode - Referrer matches list:', matchesAny, '- Result:', allowed ? 'ALLOWED (not in exclude list)' : 'BLOCKED (in exclude list)');
    } else {
      console.log('[REFERRAL] INCLUDE mode - Referrer matches list:', matchesAny, '- Result:', allowed ? 'ALLOWED (in include list)' : 'BLOCKED (not in include list)');
    }
    
    return allowed;
    
  } catch (error) {
    console.log('[REFERRAL] Error parsing referrer:', error);
    return mode === 'exclude';
  }
}

function isCorrectDomain() {
  let websiteUrl = ${JSON.stringify(
    project.settings?.websiteUrl || project.websiteUrl || ""
  )};
  websiteUrl = websiteUrl.trim();
  
  console.log('[REFERRAL] isCorrectDomain - configured URL:', websiteUrl, '| current hostname:', window.location.hostname);
  
  if (!websiteUrl || websiteUrl === "null" || websiteUrl === "undefined") {
    console.log('[REFERRAL] No domain restriction - ALLOWED');
    return true;
  }
  
  try {
    if (!websiteUrl.startsWith("http://") && !websiteUrl.startsWith("https://")) {
      websiteUrl = "https://" + websiteUrl;
    }

    const configuredUrl = new URL(websiteUrl);
    const currentHostname = window.location.hostname.toLowerCase();
    const allowedHostname = configuredUrl.hostname.toLowerCase();
    
    const normalizedCurrent = currentHostname.replace(/^www\\./, '');
    const normalizedAllowed = allowedHostname.replace(/^www\\./, '');

    const matches = normalizedCurrent === normalizedAllowed || 
           normalizedCurrent.endsWith('.' + normalizedAllowed);
    
    console.log('[REFERRAL] Domain check:', matches ? 'ALLOWED' : 'BLOCKED', '| normalized current:', normalizedCurrent, '| normalized allowed:', normalizedAllowed);
    return matches;
    
  } catch (error) {
    console.log('[REFERRAL] Error parsing domain:', error);
    return true;
  }
}

const isBlocked = !isReferrerAllowed() || !isCorrectDomain();

console.log('[REFERRAL] =================================');
console.log('[REFERRAL] FINAL RESULT:', isBlocked ? 'BLOCKED ❌' : 'ALLOWED ✅');
console.log('[REFERRAL] =================================');

if (isBlocked) {
  return;
}

        // Batch tracking data
        const trackingData = {
          pageView: true,
          gameView: false,
          timeSpent: 0,
          noInteraction: true,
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
            console.error('[NET_001] Failed to track statistics:', { 
              eventType, 
              projectId, 
              error: error.message, 
              timestamp: new Date().toISOString() 
            });          
          }
        }

        // Batch track statistics function
        function sendBatchedData(useBeacon = false) {
          if (dataSent) return;
          dataSent = true;

          const payload = {
            eventType: 'batch',
            batchData: trackingData,
          };

          fetch(\`\${serverOrigin}/api/projects/\${projectId}/statistics/track\`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
            keepalive: true,
          }).catch((error) => {
            console.error('[NET_001] Error sending batched data:', {
              projectId,
              error: error.message,
              timestamp: new Date().toISOString()
            });
          });
        }

        // Format time display
        function formatTime(seconds) {
          const mins = Math.floor(seconds / 60);
          const secs = seconds % 60;
          return \`\${mins}:\${secs.toString().padStart(2, '0')}\`;
        }

        // Update timer display
        function updateTimerDisplay() {
          const timerElement = shadow.getElementById('game-timer');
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
            if (!timerPaused) {  // Only decrement if not paused
              timeRemaining--;
              updateTimerDisplay();
              
              if (timeRemaining <= 0) {
                clearInterval(gameTimer);
                gameActive = false;
                timerExpired = true;
                
                // Show time up message
                showTimeUpMessage();
              }
            }
          }, 1000);
        }

        // Show redesigned time up message
        function showTimeUpMessage() {
          const timeUpMessage = shadow.getElementById('time-up-message');
          const messageOverlay = shadow.getElementById('message-overlay');
          
          messageOverlay.classList.remove('hidden');
          timeUpMessage.classList.remove('hidden');
          
          disableHorizontalScroll();
          
          // Setup button handler
          shadow.getElementById('go-back-timeup').onclick = () => {
            const gameContainer = shadow.getElementById('escape-game-container');
            const overlay = shadow.getElementById('escape-game-overlay');

            gameContainer.style.display = 'none';
            overlay.style.display = 'none';

            // Re-enable scrolling
            enableScroll();

            // Track final time if game was started but not completed
            if (gameStartTime && !gameCompleted) {
              const finalTime = Math.floor((Date.now() - gameStartTime) / 1000);
              if (finalTime > 0) {
                trackingData.timeSpent = finalTime;
              }

              trackingData.noInteraction = false;
            }
            
            // Send batched data when closing
            sendBatchedData(false);
          };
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

          #escape-game-container .background-layer {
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

          #escape-game-container .background-layer.active {
            display: block;
          }

          #escape-game-container {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            position: fixed;
            top: 50%;
            left: 50%;
            display: none;
            z-index: 100000;
            border-radius: 12px;
            overflow: visible;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
            clip-path: inset(0 round 12px); /* This clips with rounded corners */
          }

          #escape-game-container.hide-scrollbar-added::-webkit-scrollbar {
            display: none;
          }

          #escape-game-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
            z-index: 99999;
            opacity: 0;
            pointer-events: none; /* Prevent interaction when hidden */
            backdrop-filter: blur(1px);
            -webkit-backdrop-filter: blur(1px);
            transition: opacity 0.2s ease-in-out; /* Smooth fade */
          }

          #escape-game-overlay.active {
            opacity: 1;
            pointer-events: auto;
          }

          #escape-game-container {
            /* existing styles */
            opacity: 0;
            transition: opacity 0.2s ease-in-out;
          }

          #escape-game-container.active {
            opacity: 1;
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
            user-select: none;
          }

          #escape-game-container .game-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 24px;
            position: relative;
            z-index: 100002;
          }


          #escape-game-container .game-timer {
            background: linear-gradient(135deg, rgba(0, 0, 0, 0.95), rgba(0, 0, 0, 0.85));
            padding: 12px 24px;
            border-radius: 36px;
            font-weight: 600;
            font-size: 24px;
            color: white;
            border: 1px solid rgba(255, 255, 255, 0.15);
            box-shadow: 0 2px 6px rgba(255, 255, 255, 0.2);
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            gap: 8px;
            justify-content: center;
            font-variant-numeric: tabular-nums;
          }

          #escape-game-container .close-button {
            background: linear-gradient(135deg, rgba(239, 68, 68, 0.9), rgba(220, 38, 38, 0.9));
            border: none;
            color: white;
            cursor: pointer;
            width: 48px;
            height: 48px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
            box-shadow: 0 2px 4px rgba(239, 68, 68, 0.3);
            box-sizing: border-box;
            padding: 0;
            line-height: 1;
          }

          #escape-game-container .x-svg {
            width: 26px;
            height: 26px;
          }

          #escape-game-container .close-button:hover {
            background: linear-gradient(135deg, rgba(220, 38, 38, 1), rgba(185, 28, 28, 1));
            transform: scale(1.1);
            box-shadow: 0 4px 8px rgba(239, 68, 68, 0.4);
          }

          #escape-game-container .game-content {
            flex: 1;
            position: relative;
            display: flex;
            flex-direction: column;
            padding: 0 20px;
            gap: 20px;
          }

          #escape-game-container .game-area {
            flex: 1;
            position: relative;
            border-radius: 8px;
            background: transparent;
            min-height: 0; /* Allow flex shrinking */
          }

          #escape-game-container .inventory {
            display: flex;
            justify-content: center;
            margin-bottom: 32px;
            z-index: 99998;
          }

          #escape-game-container .inventory-slot {
            width: 85px;
            height: 85px;
            border: 2px solid rgba(255, 255, 255, 0.3);
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(255, 255, 255, 0.1);
            box-shadow: 0px 1px 24px rgb(0, 0, 0, 0.5);
            transition: all 0.3s ease;
            flex-shrink: 0;
          }

          #escape-game-container .inventory-slot.used-inventory {
            cursor: pointer;
          }

          #escape-game-container .inventory-slot.selected {
            border-color: rgba(255, 215, 0, 0.8);
            background: rgba(255, 215, 0, 0.1);
          }

          #escape-game-container .special-spot {
            position: absolute;
            width: 190px;
            height: 308px;
            top: 50%;
            left: 50%;
            transform: translate(calc(-50% - 232px), calc(-50% + 36px));
            opacity: 0;
            cursor: pointer;
          }

          /* 3x4 Grid for background 4 */
          #escape-game-container .background-grid {
            position: absolute;
            width: 132px;
            height: 156px;
            top: 50%;
            left: 50%;
            transform: translate(calc(-50% + 93px), calc(-50% + 9px));
            display: none;
            grid-template-columns: repeat(3, 1fr);
            grid-template-rows: repeat(4, 1fr);
            gap: 8px;
          }

          #escape-game-container .grid-cell {
            background: transparent;
            border: 0;
            cursor: pointer;
            color: transparent;
            position: relative;
            cursor: pointer
          }

          #escape-game-container .safe-code {
            position: absolute;
            width: 180px;
            height: 34px;
            top: 50%;
            left: 50%;
            transform: translate(calc(-50% - 111px), calc(-50% - 79px));
            font-size: calc(20px + 0.9vw);
            font-weight: 800;
            font-family: 'Courier New', Courier, monospace;
            align-items: center;
            justify-content: center;
          }

          /* Return spot for background 4 */
          #escape-game-container .return-spot, #escape-game-container .return-spot-fridge {
            position: absolute;
            width: 60px;
            height: 60px;
            top: 50%;
            left: 50%;
            transform: translate(calc(-50% - 313px), calc(-50% - 212px));
            text-indent: -3px;
            background: rgba(239, 68, 68, 0.85);
            border: 2px solid rgba(255, 255, 255, 0.9);
            border-radius: 50%;
            cursor: pointer;
            display: none;
            align-items: center;
            justify-content: center;
            font-size: 33px;
            font-weight: bold;
            color: white;
            font-family: system-ui, sans-serif;
            transition: all 0.25s ease-in-out;
            z-index: 99998;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          }

          #escape-game-container .return-spot:hover, #escape-game-container .return-spot-fridge:hover {
            background: rgba(220, 38, 38, 1);
            transform: translate(calc(-50% - 313px), calc(-50% - 212px)) scale(1.1);
            box-shadow: 0 6px 12px rgba(239, 68, 68, 0.5);
          }

          #escape-game-container .arrow-icon {
            transform: translateX(-1px);
          }

          #escape-game-container .secret-area-fridge {
            position: absolute;
            width: 56px;
            height: 56px;
            top: 50%;
            left: 50%;
            transform: translate(calc(-50% + 259px), calc(-50% - 37px));
            background: transparent;
            cursor: pointer;
          }

          #escape-game-container .secret-area {
            position: absolute;
            width: 62px;
            height: 50px;
            top: 50%;
            left: 50%;
            transform: translate(calc(-50% + 191px), calc(-50% + 84px));
            z-index: 1;
            background: transparent;
            cursor: pointer;
          }

          #escape-game-container .navigation-arrows:hover {
            transform: translateY(-50%) scale(1.15);
          }

          #escape-game-container .navigation-arrows:active {
            transform: translateY(-50%) scale(1.05);
          }

          #escape-game-container .navigation-arrows {
            opacity: 0.95;
            transition: opacity 0.3s ease, transform 0.2s ease;
          }

          #escape-game-container .nav-left:hover {
            transform: scale(1.1) rotateY(0deg) !important;
          }

          #escape-game-container .nav-right:hover {
            transform: scale(1.1) rotateY(180deg) !important; /* No rotation on the right arrow */
          }

          #escape-game-container .nav-left, #escape-game-container .nav-right {
            position: absolute;
            top: 78%;
            z-index: 99999;
            cursor: pointer;
            width: 80px;
            object-fit: contain;
            filter: drop-shadow(1px 2px 8px rgba(0, 0, 0, 0.35));
            transition: transform 0.2s ease;
            -webkit-user-drag: none;
          }

          #escape-game-container .nav-right.mobile-mode {
            transform: rotateY(180deg);
          }

          #escape-game-container .nav-right.mobile-mode:hover {
            transform: scale(1.1) rotateY(180deg) !important;
          }

          #escape-game-container .nav-left {
            left: 32px;
          }

          #escape-game-container .nav-right {
            right: 32px;
          }

          #escape-game-container .nav-left:hover, #escape-game-container .nav-right:hover {
            transform: scale(1.1);
          }

          #escape-game-container .nav-left:active, #escape-game-container .nav-right:active {
            transform: scale(0.95);
          }

          #escape-game-container .no-transition {
            transition: none !important;
          }

          #escape-game-container .time-up-message {
            position: absolute;
            top: 48%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(8px);
            padding: 30px 24px;
            border-radius: 16px;
            text-align: center;
            border: 1px solid rgba(79, 70, 229, 0.1);
            box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
            z-index: 100000;
            width: 60%;
            color: #333;
          }

          #escape-game-container .time-up-message h3 {
            margin: 0;
            color: #2f2f2f;
            font-size: 28px;
            font-weight: 700;
            margin-bottom: 10px;
          }

          #escape-game-container .time-up-message {
            background: #fff;
            padding: 20px;
            border-radius: 12px;
            margin: 25px 0;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
          }

          #escape-game-container .time-up-message p {
            margin: 12px 0;
            color: #333;
            font-weight: 600;
            font-size: 18px;
          }

          /* Add a simple fade-in effect */
          @keyframes fadeInScale {
            0% {
              opacity: 0;
              transform: scale(0.9);
            }
            100% {
              opacity: 1;
              transform: scale(1);
            }
          }

          #escape-game-container .message-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.4);
            z-index: 99999;
          }

          #escape-game-container .intro-message {
            position: absolute;
            top: 48%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(255, 255, 255, 0.95); /* Subtle background */
            padding: 20px 24px;
            border-radius: 16px;
            text-align: center;
            border: 1px solid rgba(79, 70, 229, 0.1); 
            box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
            z-index: 100003;
            width: 63%;
            color: #333;
          }

          #escape-game-container .intro-message h3 {
            margin: 0;
            color: #000000;
            font-size: 24px;
            font-weight: 700;
            margin-bottom: 12px;
          }

          #escape-game-container .discount-info {
            font-size: 20px;
            font-weight: 600;
            margin-bottom: 10px;
            color: black;
          }

          #escape-game-container .discount-info p {
            margin-top: 0px;
            margin-bottom: 18px;
          }

          #escape-game-container .how-to-esacpe p {
            margin-bottom: 10px;
          }

          #escape-game-container .escape-timer {
            display: inline-block;
            margin-left: 0.1em;
            padding: 0.1em 0.2em;
            background-color: #F59E0B;
            color: white;
            font-weight: 700;
            font-size: 22px;
            border-radius: 4px;
          }

          #escape-game-container .start-game-button {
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
              position: relative;
              display: flex;
              justify-content: center;
              align-items: center;
          }

          #escape-game-container .leave-button {
            background: #FF3B30;
            box-shadow: 0 6px #d50000;
          }

          #escape-game-container .go-back {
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
            position: relative; /* To position the arrow absolutely */
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 6px;
          }

          #escape-game-container .start-game-button:hover, #escape-game-container .go-back:hover {
            transform: translateY(4px);
            box-shadow: 0 2px #cd8500;
          }

          #escape-game-container .start-game-button:active, #escape-game-container .go-back:active {
            transform: translateY(6px);
            box-shadow: 0 0 #cd8500;
          }

          #escape-game-container .leave-button:hover {
            transform: translateY(4px);
            box-shadow: 0 2px #d50000;
          }

          #escape-game-container .leave-button:active {
            transform: translateY(6px);
            box-shadow: 0 0 #d50000;
          }

          #escape-game-container .go-back .arrow {
            width: 24px;
            height: 26px;
            transition: transform 200ms ease-in-out;
            filter: brightness(0) invert(1);
            stroke: white;
          }

          #escape-game-container .go-back:hover .arrow {
            transform: translateX(-5px);
          }

          #escape-game-container .skip-intro {
            font-size: 13px;
            font-weight: 600;
            margin-top: 12px;
            padding: 0;
            border: 0;
            color: #63676A;
            background: transparent;
            border-bottom: 1px solid #63676A;
            cursor: pointer;
            transition: all 0.2s ease;
          }

          #escape-game-container .skip-intro:hover {
            color: #3f4244;
            border-bottom: 1px solid #3f4244;
          }

          #escape-game-container .success-message {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(8px);
            padding: 20px 24px;
            border-radius: 16px;
            text-align: center;
            border: 1px solid rgba(79, 70, 229, 0.1);
            box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
            z-index: 100003;
            width: 60%;
            color: #333;
            user-select: none;
          }

          #escape-game-container .success-title {
            margin: 0;
            color: #2f2f2f;
            font-size: 28px;
            font-weight: 700;
            margin-bottom: 10px;
          }

          #escape-game-container .success-content {
            font-size: 20px;
            font-weight: 600;
            color: black;
          }

          #escape-game-container .code-section {
            margin: 24px 0 6px 0;
            display: grid;
            align-items: center;
            position: relative;
          }

          #escape-game-container .arrow-prompt {
            position: absolute;
            top: -22px;
            left: 23%;
            transform: translateX(-50%);
            margin-left: -60px;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 16px;
            z-index: 1;
          }

          #escape-game-container .prompt-text {
            font-family: 'Comic Sans MS', 'Chalkboard SE', 'Arial Rounded MT Bold', sans-serif;
            font-size: 18px;
            font-weight: 700;
            color: #F59E0B;
            white-space: nowrap;
          }

          #escape-game-container .arrow-svg {
            width: 60px;
            height: auto;
            fill: #F59E0B;
            opacity: 0.8;
            transform: rotate(264deg) scaleX(0.5);
            animation: wiggle-arrow 2s ease-in-out infinite;
            margin-top: -6px;
          }

          #escape-game-container .code-container {
            background: linear-gradient(to bottom, #FFFFFF, #F9FAFB);
            padding: 18px 40px;
            border-radius: 12px;
            border: 3px dashed #6B7280;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
            width: auto;
            margin-top: 8px;
            animation: subtle-pulse 3s ease-in-out infinite;
          }

          @keyframes subtle-pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.01); }
          }

          #escape-game-container .code-container:hover {
            border-color: #F59E0B;
            box-shadow: 0 4px 16px rgba(245, 158, 11, 0.12);
          }

          #escape-game-container .code-text {
            font-family: 'Comic Sans MS', 'Chalkboard SE', 'Arial Rounded MT Bold', sans-serif;
            font-size: 19px;
            font-weight: 600;
            color: #1F2937;
            text-align: center;
            display: block;
          }


          #escape-game-container .generating-text {
            font-size: 28px;
            color: #1F2937;
            font-weight: 600;
            font-family: 'Comic Sans MS', 'Chalkboard SE', 'Arial Rounded MT Bold', sans-serif;
          }

          #escape-game-container .scramble-text {
            font-size: 28px;
            font-weight: 600;
            color: #1F2937;
            font-family: 'Comic Sans MS', 'Chalkboard SE', 'Arial Rounded MT Bold', sans-serif;
            letter-spacing: 3px;
          }

          #escape-game-container .code-reveal-container {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 16px;
            width: 100%;
          }

          #escape-game-container .code-content {
            text-align: center;
            flex: 1;
            min-width: 0; /* Allows flex item to shrink below content size */
            overflow: hidden;
          }

          #escape-game-container .code-label {
            font-size: 12px;
            color: #6B7280;
            margin-bottom: 4px;
            font-weight: 700;
            letter-spacing: 2px;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
            text-transform: uppercase;
          }

          #escape-game-container .final-code {
            font-size: 28px;
            color: #1F2937;
            font-family: 'Comic Sans MS', 'Chalkboard SE', 'Arial Rounded MT Bold', sans-serif;
            font-weight: 700;
            user-select: text;
            letter-spacing: 3px;
            word-break: break-all;
            overflow-wrap: break-word;
            max-width: 100%;
            display: block;
          }

          #escape-game-container .copy-button {
            background: transparent;
            border: 2px solid #9CA3AF;
            padding: 8px;
            border-radius: 6px;
            cursor: pointer;
            transition: all 0.2s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0; /* Prevents button from shrinking */
            position: static; /* Remove absolute positioning */
          }

          #escape-game-container .copy-button:hover {
            border-color: #10B981;
          }

          #escape-game-container .copy-icon {
            width: 20px;
            height: 20px;
          }

          #escape-game-container .error-text {
            font-size: 18px;
            color: #DC2626;
            font-family: 'Comic Sans MS', 'Chalkboard SE', 'Arial Rounded MT Bold', sans-serif;
            font-weight: 600;
          }

          #escape-game-container .discount-info {
            margin-top: 0px;
          }

          #escape-game-container .discount-value {
            font-weight: 700;
            color: #16A34A;
            text-decoration: underline wavy #16A34A;
          }

          #escape-game-container .copy-button {
            background-color: transparent;
            border: none;
            cursor: pointer;
            padding: 0;
            position: absolute;
            top: 15%;
            left: 88%;
          }

          #escape-game-container .copy-button svg {
            width: 24px;
            height: 24px;
          }

          #escape-game-container .key-image-wrapper {
            position: absolute;
            width: 22px;
            height: 22px;
            top: 50%;
            left: 50%;
            translate: calc(-50% + 194px) calc(-50% + 81px);
            rotate: 75deg;
          }

          #escape-game-container .key-shown {
            width: 100%;
            height: 100%;
            cursor: pointer;
            display: block;
            object-fit: contain;
            animation: bounceFixed 2s infinite ease-in-out;
            transition: all 0.3s ease;
            user-select: none;
            -webkit-user-drag: none;
            z-index: 5;
          }

          /* bounce adjusted for 75° rotation */
          @keyframes bounceFixed {
            0%, 20%, 50%, 80%, 100% {
              transform: translate(0, 0);
            }
            40% {
              /* move "up" relative to screen even though rotated */
              transform: translate(calc(-4px * sin(75deg)), calc(-4px * cos(75deg)));
            }
            60% {
              transform: translate(calc(-2px * sin(75deg)), calc(-2px * cos(75deg)));
            }
          }

          @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
          }

          #escape-game-container .hidden {
            display: none !important;
          }

          #escape-game-container .books {
            position: absolute;
            width: 160px;
            height: 54px;
            top: 50%;
            left: 50%;
            transform: translate(calc(-50% + 167px), calc(-50% + 215px));
            cursor: pointer;
          }

          #escape-game-container .cabinet {
            position: absolute;
            width: 512px;
            height: 120px;
            top: 50%;
            left: 50%;
            transform: translate(calc(-50% - 90px), calc(-50% + 178px));
            cursor: pointer;
          }

          #escape-game-container .upperCabinet {
            position: absolute;
            width: 244px;
            height: 130px;
            top: 50%;
            left: 50%;
            transform: translate(calc(-50% - 219px), calc(-50% - 82px));
            cursor: pointer;
          }

          #escape-game-container .brokenTimer {
            position: absolute;
            width: 73px;
            height: 43px;
            top: 50%;
            left: 50%;
            transform: translate(calc(-50% - 287px), calc(-50% + 87px));
            cursor: pointer;
          }

          #escape-game-container .hint-message {
            position: absolute;
            top: 26px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
            color: #fbbf24;
            padding: 10px 16px;
            border-radius: 12px;
            font-size: 19px;
            font-weight: 600;
            z-index: 15;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(251, 191, 36, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1);
            text-align: center;
            letter-spacing: 0.3px;
            animation: hint-slide-in 0.5s 
              cubic-bezier(0.34, 1.56, 0.64, 1);
            backdrop-filter: blur(12px);
            display: flex;
            align-items: center;
            gap: 16px;
            max-width: 90%;
            width: auto;
            min-width: 280px;
            border: 1px solid rgba(251, 191, 36, 0.15);
          }

          #escape-game-container .hint-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 36px;
            height: 36px;
            background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
            border-radius: 8px;
            color: #0f172a;
            flex-shrink: 0;
            box-shadow: 0 3px 10px rgba(251, 191, 36, 0.4);
            animation: hint-pulse 2s ease-in-out infinite;
          }

          #escape-game-container .hint-icon svg {
            width: 24px;
            height: 24px;
          }

          #escape-game-container .hint-text {
            flex: 1;
            text-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
            line-height: 1.3;
            padding-right: 8px;
          }

          #escape-game-container .hint-fade-out {
            animation: hint-slide-out 0.3s ease-in forwards;
          }

          @keyframes hint-slide-in {
            0% {
              opacity: 0;
              transform: translateX(-50%) translateY(-15px) scale(0.92);
            }
            100% {
              opacity: 1;
              transform: translateX(-50%) translateY(0) scale(1);
            }
          }

          @keyframes hint-slide-out {
            0% {
              opacity: 1;
              transform: translateX(-50%) translateY(0) scale(1);
            }
            100% {
              opacity: 0;
              transform: translateX(-50%) translateY(-12px) scale(0.95);
            }
          }

          @keyframes hint-pulse {
            0%, 100% {
              transform: scale(1);
              box-shadow: 0 1px 8px rgba(251, 191, 36, 0.4);
            }
            50% {
              transform: scale(1.05);
              box-shadow: 0 3px 14px rgba(251, 191, 36, 0.6);
            }
          }


          @media (max-width: 768px) {
            #escape-game-container .safe-code {
              font-size: calc(25px + 0.9vw);
            }
          }

          /* Extra Large Screens - 1024px and above */
          @media (min-width: 1024px) {
            #escape-game-container .intro-message, #escape-game-container .time-up-message, #escape-game-container .success-message {
              width: 65%;
              padding: 28px;
            }

            #escape-game-container .intro-message h3, #escape-game-container .success-title {
              font-size: 32px;
            }

            #escape-game-container .time-up-message h3 {
              font-size: 32px;
            }

            #escape-game-container .discount-info, #escape-game-container .success-content {
              font-size: 24px;
            }

            #escape-game-container .time-up-message p {
              font-size: 20px;
            }

            #escape-game-container .escape-timer {
              padding: 0.1em 0.25em;
              font-size: 24px;
            }

            #escape-game-container .start-game-button, #escape-game-container .go-back {
              font-size: 24px;
              padding: 12px 0;
            }

            #escape-game-container .code-text {
              font-size: 28px;
            }

            #escape-game-container .copy-button svg {
              width: 28px;
              height: 28px;
            }

            #escape-game-container .skip-intro {
              font-size: 16px;
            }
          }

          @media (min-width: 1550px) {
            #escape-game-container .safe-code {
                font-size: calc(17px + 0.9vw);
            }
          }

          #escape-game-container .scroll-hint-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.85);
            z-index: 99999;
            display: none;
            opacity: 0;
            cursor: pointer;
          }

          @media (max-width: 600px) {
            #escape-game-fixed-ui {
              pointer-events: none;
            }
            
            #escape-game-fixed-ui > * {
              pointer-events: auto;
            }
            
            #escape-game-fixed-ui .scroll-hint-overlay {
              display: flex !important;
              position: absolute;
              top: 0;
              left: 0;
              width: 100%;
              height: 100%;
              justify-content: center;
              align-items: center;
              z-index: 99999;
            }
            
            #escape-game-fixed-ui .message-overlay {
              position: absolute;
              top: 0;
              left: 0;
              width: 100%;
              height: 100%;
              z-index: 999;
            }

            #escape-game-container .game-timer {
              padding: 9px 20px 10px 20px;;
              font-size: 20px;
            }

            #escape-game-container .game-header {
              padding: 16px;
            }

            #escape-game-container .close-button {
              width: 42px;
              height: 42px;
            }

            #escape-game-container .x-svg {
              width: 23px;
              height: 23px;
            }
            
            #escape-game-fixed-ui .intro-message,
            #escape-game-fixed-ui #instructions-message,
            #escape-game-fixed-ui .success-message,
            #escape-game-fixed-ui .time-up-message,
            #escape-game-fixed-ui .how-to-escape {
              position: absolute;
              left: 50%;
              top: 50%;
              transform: translate(-50%, -50%);
              width: 85%;
              max-width: 400px;
              max-height: 85vh;
              overflow-y: auto;
              z-index: 1000;
            }

            #escape-game-container .escape-timer {
              font-size: 19px;
            }
            
            #escape-game-fixed-ui .game-header {
              position: absolute;
              top: 12px;
              left: 50%;
              transform: translateX(-50%);
              width: calc(100% - 48px);
              z-index: 100;
            }

            #escape-game-fixed-ui .nav-left {
              position: absolute;
              left: 12px;
              top: 50%;
              transform: translateY(-50%);
              z-index: 100;
            }

            #escape-game-container .inventory-slot {
              width: 75px;
              height: 75px;
            }
            
            #escape-game-fixed-ui .nav-right {
              position: absolute;
              right: 12px;
              top: 50%;
              transform: translateY(-50%) rotateY(180deg);
              z-index: 100;
            }

            #escape-game-container .special-spot {
              transform: translate(calc(-50% - 232px), calc(-50% + 19px));
            }

            #escape-game-container .secret-area-fridge {
              transform: translate(calc(-50% + 259px), calc(-50% - 54px));
            }

            #escape-game-container .secret-area {
              transform: translate(calc(-50% + 191px), calc(-50% + 68px));
            }

            #escape-game-container .safe-code {
              transform: translate(calc(-50% - 111px), calc(-50% - 96px));
            }

            #escape-game-container .background-grid {
              transform: translate(calc(-50% + 93px), calc(-50% + -8px));
            }

            #escape-game-container .return-spot, #escape-game-container .return-spot-fridge {
              width: 52px;
              height: 52px;
              font-size: 29px;
            }

            #escape-game-container .books {
                transform: translate(calc(-50% + 168px), calc(-50% + 199px));
            }

            #escape-game-container .brokenTimer {
              transform: translate(calc(-50% - 287px), calc(-50% + 71px));
            }

            #escape-game-container .cabinet {
              transform: translate(calc(-50% - 90px), calc(-50% + 161px));
            }

            #escape-game-container .upperCabinet {
              transform: translate(calc(-50% - 219px), calc(-50% - 99px));
            }

            #escape-game-container .hint-message {
              padding: 8px 14px;
              font-size: 16px;
              gap: 8px;
              max-width: min-content;
              min-width: 71vw;
            }
            
            #escape-game-container .hint-icon {
              width: 28px;
              height: 28px;
            }
            
            #escape-game-container .hint-icon svg {
              width: 18px;
              height: 18px;
            }

            #escape-game-container .arrow-prompt {
              left: 110px;
            }

            #escape-game-container .generating-text {
              font-size: 22px;
            }

            #escape-game-container .scramble-text {
              font-size: 22px;
              letter-spacing: 2px;
            }

            #escape-game-container .final-code {
              font-size: 22px;
              letter-spacing: 1px;
            }

            #escape-game-container .code-container {
              padding: 18px 12px;
            }
            
            #escape-game-container .copy-button {
              padding: 6px;
            }

            #escape-game-container .copy-button {
              top: 17% !important;
              left: 89% !important;
            }
            
            #escape-game-container .copy-button svg {
              width: 22px;
              height: 22px;
            }

            #escape-game-container .arrow-svg {
              position: relative;
              right: -72px;
              top: -12px;
              transform: rotate(94deg) scaleX(-0.5);
            }
          }

          @media (max-width: 600px) and (max-height: 775px) {
            #escape-game-container .intro-message h3 {
              font-size: 20px;
            }

            #escape-game-container .discount-info {
              font-size: 18px;
            }

            #escape-game-container .start-game-button, #escape-game-container #go-back-success {
              padding: 8px 0;
            }

            #escape-game-container .go-back .arrow {
              width: 22px;
              height: 20px;
            }

            #escape-game-container .success-title {
              font-size: 24px;
            }

            #escape-game-container .success-content {
              font-size: 18px;
            }

            #escape-game-container .inventory {
              padding: 12px;
              gap: 12px;
              margin-bottom: 12px;
            }

            #escape-game-container .navigation-arrows {
              width: 64px;
            }

            #escape-game-container .special-spot {
              width: 152px;
              height: 246px;
              transform: translate(calc(-50% - 186px), calc(-50% + 15px));
            }

            #escape-game-container .secret-area-fridge {
              width: 45px;
              height: 45px;
              transform: translate(calc(-50% + 206px), calc(-50% - 44px));            
            }

            #escape-game-container .secret-area {
              width: 52px;
              height: 42px;
              transform: translate(calc(-50% + 153px), calc(-50% + 53px));
            }

            #escape-game-container .safe-code {
              width: 140px;
              height: 28px;
              transform: translate(calc(-50% - 89px), calc(-50% - 78px));
              font-size: calc(22px + 0.9vw);
            }

            #escape-game-container .background-grid {
              width: 105px;
              height: 126px;
              transform: translate(calc(-50% + 74px), calc(-50% + -7px));
            }

            #escape-game-container .books {
              width: 130px;
              height: 42px;
              transform: translate(calc(-50% + 134px), calc(-50% + 159px));
            }

            #escape-game-container .brokenTimer {
              transform: translate(calc(-50% - 230px), calc(-50% + 56px));
              width: 58px;
              height: 34px;
            }

            #escape-game-container .cabinet {
              width: 406px;
              height: 96px;
              transform: translate(calc(-50% - 73px), calc(-50% + 128px));
            }

            #escape-game-container .upperCabinet {
              width: 198px;
              height: 102px;
              transform: translate(calc(-50% - 176px), calc(-50% - 80px));
            }

            #escape-game-container .key-image-wrapper {
              width: 20px;
              height: 20px;
              translate: calc(-50% + 155px) calc(-50% + 58px);
            }

            #escape-game-container .return-spot, #escape-game-container .return-spot-fridge {
              width: 48px;
              height: 48px;
              transform: translate(calc(-50% - 239px), calc(-50% - 168px));
              font-size: 29px;
            }
          }
  
          #escape-game-container .scroll-hint {
            position: absolute;
            top: 50%;
            left: 50%;
            display: flex;
            flex-direction: column;
            align-items: center;
            transform: translate(-50%, -50%);
            text-align: center;
            color: white;
          }

          #escape-game-container .scroll-hint svg {
            width: 80px;
            height: 80px;
            margin-bottom: 15px;
            margin-right: 4px;
            fill: white;
            animation: pulse 2s infinite;
          }

          #escape-game-container .scroll-hint p {
            font-size: 18px;
            font-weight: 600;
            margin: 0;
            color: white;
          }
        \`;
        document.head.appendChild(style);

        function updateBackground() {
          // Hide all background layers
          const allBackgrounds = shadow.querySelectorAll('.background-layer');
          allBackgrounds.forEach(bg => bg.classList.remove('active'));
          const keyImage = shadow.querySelector('.key-image');
          const secretArea = shadow.querySelector('.secret-area');
          
          // Show the appropriate background
          if (currentBackground === 3 && background3Completed) {
            shadow.getElementById('background-3-completed').classList.add('active');
            secretArea.classList.add('hidden');
            
            // Automatically collect the key to inventory when game is finished
            if (!keyTaken && !keyCollected) {
              autoCollectKey();
            }
          } else {
            shadow.getElementById(\`background-\${currentBackground}\`).classList.add('active');
          }
          
          // Show/hide elements based on current background
          const secretAreaFridge = shadow.querySelector('.secret-area-fridge');
          const backgroundGrid = shadow.querySelector('.background-grid');
          const safeCode = shadow.querySelector('.safe-code');
          const returnSpot = shadow.querySelector('.return-spot');
          const navButtons = shadow.querySelectorAll('.navigation-arrows');
          const navLeft = shadow.querySelector('.nav-left');
          const navRight = shadow.querySelector('.nav-right');
          const specialSpot = shadow.querySelector('.special-spot');
          const returnSpotFridge = shadow.querySelector('.return-spot-fridge');
          
          // New elements
          const books = shadow.querySelector('.books');
          const upperCabinet = shadow.querySelector('.upperCabinet');
          const cabinet = shadow.querySelector('.cabinet');
          const brokenTimer = shadow.querySelector('.brokenTimer');
          
          if (secretArea) {
            secretArea.style.display = currentBackground === 3 ? 'block' : 'none';
          }

          if (secretAreaFridge) {
            secretAreaFridge.style.display = currentBackground === 2 ? 'block' : 'none';
          }
          
          if (backgroundGrid) {
            backgroundGrid.style.display = currentBackground === 4 ? 'grid' : 'none';
            safeCode.style.display = currentBackground === 4 ? 'flex' : 'none';
          }
          
          if (returnSpot) {
            returnSpot.style.display = currentBackground === 4 ? 'flex' : 'none';
          }

          if (returnSpotFridge) {
            returnSpotFridge.style.display = currentBackground === 5 ? 'flex' : 'none';
          }
          
          // Show/hide new elements based on background
          if (books) {
            books.style.display = currentBackground === 1 ? 'block' : 'none';
          }
          
          if (upperCabinet) {
            upperCabinet.style.display = currentBackground === 2 ? 'block' : 'none';
          }
          
          if (cabinet) {
            cabinet.style.display = currentBackground === 2 ? 'block' : 'none';
          }
          
          if (brokenTimer) {
            brokenTimer.style.display = currentBackground === 3 ? 'block' : 'none';
          }
          
          // Never show key image since it's auto-collected
          if (keyImage) {
            keyImage.style.display = 'none';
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

          // Hide/show navigation arrows based on background
          if (navLeft) {
            navLeft.style.display = currentBackground === 1 ? 'none' : 'flex';
          }
          if (navRight) {
            navRight.style.display = currentBackground === 3 ? 'none' : 'flex';
          }

          if (currentBackground === 4 || currentBackground === 5) {
            const hintMessage = shadow.querySelector('.hint-message');
            if (hintMessage) {
              hintMessage.remove();
            }
          }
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
          const introMessage = shadow.getElementById('intro-message');
          const instructionsMessage = shadow.getElementById('instructions-message');
          const introMessageOverlay = shadow.querySelector('.message-overlay')

          if (introMessage) {
            introMessage.remove();
            introMessageOverlay.classList.add('hidden');
            instructionsMessage.remove();
            instructionsMessage.classList.add('hidden');
          }

          enableHorizontalScroll();

          if (window.innerWidth < 600) {
            const scrollHint = shadow.querySelector('.scroll-hint-overlay');
            if (scrollHint) {
              // Show the scroll hint
              scrollHint.style.display = 'flex';
              scrollHint.style.opacity = '1';

              const removeHint = () => {
                // Add transition *only* when closing
                scrollHint.style.transition = 'opacity 0.3s ease';
                scrollHint.style.opacity = '0';

                setTimeout(() => {
                  scrollHint.style.display = 'none';
                  scrollHint.remove();
                }, 300);
                document.removeEventListener('click', removeHint);
                document.removeEventListener('touchstart', removeHint);
                const container = shadow.getElementById('escape-game-container');
                if (container) {
                  container.removeEventListener('scroll', removeHint);
                }
              };

              // Delay listener setup so first click doesn't trigger it
              setTimeout(() => {
                document.addEventListener('click', removeHint);
                document.addEventListener('touchstart', removeHint);
                const container = shadow.getElementById('escape-game-container');
                if (container) {
                  container.addEventListener('scroll', removeHint);
                }
              }, 100);
            }
          }
          
          // Enable navigation arrows
          const navButtons = shadow.querySelectorAll('.navigation-arrows');
          navButtons.forEach(btn => {
            btn.style.opacity = '1';
            btn.style.pointerEvents = 'auto';
          });

          trackingData.noInteraction = false;
        }

        // Create game container
        const container = document.createElement('div');
        container.id = 'escape-game-container';

        const overlay = document.createElement('div');
        overlay.id = 'escape-game-overlay';

        // Create a wrapper to hold both the game and the fixed UI
        const wrapper = document.createElement('div');
        wrapper.id = 'escape-game-wrapper';
        wrapper.style.cssText = \`
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          pointer-events: none;
        \`;

        // Create fixed UI container (sibling to game container)
        const fixedUI = document.createElement('div');
        fixedUI.id = 'escape-game-fixed-ui';
        fixedUI.style.cssText = \`
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 100;
        \`;

        // Create game content with empty background images initially
        container.innerHTML = \`
          <div id="escape-game">
            <!-- Add this right after escape-game div opens -->
            <div class="scroll-hint-overlay">
              <div class="scroll-hint">
                <svg fill="currentColor" viewBox="0 0 1000 1000" version="1.1" xmlns="http://www.w3.org/2000/svg">
                  <g transform="translate(0.000000,511.000000) scale(0.100000,-0.100000)">
                    <path d="M1296,4545.5L833.5,4083l474.7-474.7l472.7-472.7l122.2,122.3l122.2,122.2l-264.9,264.9l-264.9,264.9h1238.7h1236.7V4083v173.2H2744.6H1516l254.7,254.7l254.7,254.7l-122.2,122.2c-67.2,67.2-126.3,122.2-132.4,122.2C1764.6,5010,1550.7,4802.2,1296,4545.5z"></path>
                    <path d="M8117.3,4887.8L7995,4765.5l254.7-254.7l254.7-254.7H7275.8H6049.3V4083v-173.2H7286h1238.7l-264.9-264.9L7995,3380.1l122.3-122.2l122.2-122.3l462.5,462.5c256.7,254.7,464.5,472.7,464.5,484.9c0,20.4-896.5,927-916.8,927C8243.6,5010,8184.5,4955,8117.3,4887.8z"></path>
                    <path d="M4653.6,3003.1l-326-189.5l-6.1-1361l-6.1-1363l-690.7-489l-690.7-489l-2-853.7v-851.6l686.6-1098.2L4305.2-4790h199.7c110,0,199.7,4.1,199.7,8.2c0,4.1-319.9,521.6-713.1,1149.1l-713.1,1141v709v711.1l501.2,356.6c275,195.6,509.4,360.6,519.5,362.7c10.2,4.1,18.3-328,18.3-819.1v-827.2h173.2h173.2V309.7V2616l173.2,97.8l173.2,95.8l173.2-95.8l173.2-97.8V1175.6V-266.9h173.2h173.2V85.6V436l173.2,97.8c95.8,55,181.3,95.8,189.5,91.7c8.2-4.1,85.6-44.8,173.2-93.7l156.9-87.6V87.6v-354.5h171.1h171.1l12.2,63.1c6.1,34.6,12.2,144.7,12.2,242.5V218l165,97.8c91.7,53,175.2,95.8,191.5,95.8s97.8-40.7,185.4-93.7l161-93.7l-10.2-244.5l-10.2-246.5h179.3h177.3v179.3V89.6l167.1,91.7c91.7,50.9,175.2,89.6,185.4,85.6c10.2-2,91.7-46.9,179.3-97.8l161-93.7V-971.9v-1045.2l-346.4-925L7801.5-3865v-462.5V-4790h173.2h173.2v431.9v429.9l346.4,925l346.4,922.9v1177.6V273l-350.4,201.7l-350.4,201.7l-93.7-55c-50.9-30.6-130.4-73.3-175.2-97.8l-83.5-42.8l-334.1,169.1L7118.9,819l-71.3-38.7c-38.7-22.4-118.2-67.2-175.2-99.8l-103.9-57l-358.6,203.7l-358.6,205.8l-169.1-97.8l-169.1-99.8l-10.2,990.2l-10.2,988.1l-332.1,191.5c-181.3,105.9-342.3,191.5-356.5,189.5C4991.9,3194.7,4832.9,3109.1,4653.6,3003.1z"></path>
                  </g>
                </svg>
                <p>Scroll horizontally to explore</p>
              </div>
            </div>
            <!-- Rest of existing container content -->
            <div class="background-layer active" id="background-1"></div>
            <div class="background-layer" id="background-2"></div>
            <div class="background-layer" id="background-3"></div>
            <div class="background-layer" id="background-3-completed"></div>
            <div class="background-layer" id="background-4"></div>
            <div class="background-layer" id="background-5"></div>
          
            <div class="game-header">
              <div class="game-timer" id="game-timer">1:30</div>
                <button class="close-button" aria-label="Close">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="3"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class="x-svg"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>            
              </div>
          
            <button class="navigation-arrows nav-left"></button>
            <button class="navigation-arrows nav-right"></button>
          
            <div class="message-overlay" id="message-overlay"></div>

            <!-- Initial intro message -->
            <div class="intro-message" id="intro-message">
              <h3>You're locked in the house!</h3>
              <div class="discount-info">
                Escape within <span class="escape-timer">1:30</span> min
                <p> to unlock
                  <span style="font-weight: 700; color: #16A34A; font-size: 1.1em; position: relative; display: inline-block; padding-bottom: 4px;">
                  \${discountValue}\${discountType === "fixed" ? "$" : "%"}
                  <svg style="position: absolute; bottom: 2px; left: 0; width: 100%; height: 4px;" viewBox="0 0 100 4" preserveAspectRatio="none">
                    <line x1="0" y1="2" x2="100" y2="2" stroke="#16A34A" stroke-width="3" stroke-dasharray="15,12" stroke-linecap="butt"/>
                  </svg>
                  </span> discount.
                </p>
              </div>
              <button class="start-game-button" onclick="showEscapeInstructions()">How do I escape?</button>
              <button class="skip-intro" onclick="window.startEscapeGame()">Skip Intro</button>
            </div>

            <!-- Preloaded instructions message (hidden) -->
            <div class="intro-message" id="instructions-message" style="display: none; opacity: 0;">
              <h3>How to Escape:</h3>
              <div class="discount-info how-to-esacpe">
                <p>🔍 <strong>Click</strong> objects to interact</p>
                <p>➡️ <strong>Use the arrows</strong> to switch rooms</p>
                <p>🧩 <strong>Solve puzzles</strong> to find the key</p>
                <p>🚪 <strong>Click the door</strong> to escape</p>                
                <p style="margin: 18px 0;">You have <span  class="escape-timer">1:30</span> seconds!</p>
              </div>
              <button class="start-game-button" onclick="window.startEscapeGame()">Start Game!</button>
            </div>

            <!-- Preloaded confirmation dialog (hidden) -->
            <div class="intro-message hidden" id="leave-confirmation">
              <h3>Leave Game?</h3>
              <div style="display: flex; gap: 12px; justify-content: center; margin-top: 20px;">
                <button class="start-game-button" id="stay-button" style="flex: 1;">Stay</button>
                <button class="start-game-button leave-button" id="leave-button" style="flex: 1;">Leave</button>
              </div>
            </div>

            <!-- Preloaded success message (hidden) -->
            <div class="message-overlay" id="success-overlay" style="display: none;">
              <div class="success-message">
                <h3 class="success-title">Nice work!</h3>
                <div class="success-content">
                  You've won a discount! Ready to conquer a <i>real</i> escape room?
                  <div class="code-section">
                    <div class="arrow-prompt">
                      <span class="prompt-text">Click here!</span>
                      <svg
                        class="arrow-svg"
                        viewBox="0 0 219 41"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <g clipPath="url(#clip0_3_248)">
                          <path d="M21.489 29.4305C36.9333 31.3498 51.3198 33.0559 65.7063 34.9753C66.7641 35.1885 67.6104 36.4681 69.9376 38.3875C63.1675 39.2406 57.8783 40.3069 52.5892 40.5201C38.6259 40.9467 24.8741 40.9467 10.9107 40.9467C9.21821 40.9467 7.5257 41.1599 5.83317 40.7334C0.332466 39.6671 -1.57164 36.0416 1.39028 31.1365C2.87124 28.7906 4.56377 26.658 6.46786 24.7386C13.6611 17.4876 21.0659 10.4499 28.4707 3.41224C29.7401 2.13265 31.6442 1.49285 34.183 0C34.6061 10.8765 23.8162 13.8622 21.489 22.3927C23.3931 21.9662 25.0856 21.7529 26.5666 21.3264C83.6894 5.54486 140.601 7.25099 197.3 22.606C203.224 24.0988 208.936 26.4447 214.649 28.5773C217.61 29.6437 220.149 31.9896 218.457 35.6151C216.976 39.2406 214.014 39.2406 210.629 37.7477C172.759 20.6866 132.561 18.7672 91.9404 19.407C70.7838 19.6203 50.0504 21.9662 29.5285 26.8713C26.9897 27.5111 24.4509 28.3641 21.489 29.4305Z"></path>
                        </g>
                        <defs>
                          <clipPath id="clip0_3_248">
                            <rect width="219" height="41"></rect>
                          </clipPath>
                        </defs>
                      </svg>
                    </div>
                    <div id="code-container" class="code-container">
                      <span class="code-text">Reveal Your Discount Code</span>
                    </div>
                  </div>
                  <div class="discount-info" id="discount-info-display" style="font-size: 18px; display: none;"> 
                    Your reward: 
                    <span style="font-weight: 700; color: #16A34A; font-size: 1.1em; position: relative; display: inline-block; padding-bottom: 4px;">
                      <span id="discount-value-display"></span>
                      <svg style="position: absolute; bottom: 2px; left: 0; width: 100%; height: 4px;" viewBox="0 0 100 4" preserveAspectRatio="none">
                        <line x1="0" y1="2" x2="100" y2="2" stroke="#16A34A" stroke-width="3" stroke-dasharray="15,12" stroke-linecap="butt"/>
                      </svg>
                    </span>
                    <span style="font-weight: 700; color: #16A34A; font-size: 1.1em;"> discount!</span>
                  </div>

                  <button id="go-back-success" class="go-back" style="margin-top: 20px;">
                    <span class="arrow">
                      <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path fill-rule="evenodd" clip-rule="evenodd" d="M11.7071 4.29289C12.0976 4.68342 12.0976 5.31658 11.7071 5.70711L6.41421 11H20C20.5523 11 21 11.4477 21 12C21 12.5523 20.5523 13 20 13H6.41421L11.7071 18.2929C12.0976 18.6834 12.0976 19.3166 11.7071 19.7071C11.3166 20.0976 10.6834 20.0976 10.2929 19.7071L3.29289 12.7071C3.10536 12.5196 3 12.2652 3 12C3 11.7348 3.10536 11.4804 3.29289 11.2929L10.2929 4.29289C10.6834 3.90237 11.3166 3.90237 11.7071 4.29289Z" fill="#000000"></path>
                      </svg>
                    </span>
                    Back to website
                  </button>
                </div>
              </div>
            </div>

            <!-- Preloaded time-up message (hidden) -->
            <div class="time-up-message hidden" id="time-up-message">
              <div class="time-up-content">
                <h3>Time's Up!</h3>
                <p>You almost made it! Are you ready to test your skills in a <i>real</i> escape room?</p>
                <button id="go-back-timeup" class="go-back">
                  <span class="arrow">
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path fill-rule="evenodd" clip-rule="evenodd" d="M11.7071 4.29289C12.0976 4.68342 12.0976 5.31658 11.7071 5.70711L6.41421 11H20C20.5523 11 21 11.4477 21 12C21 12.5523 20.5523 13 20 13H6.41421L11.7071 18.2929C12.0976 18.6834 12.0976 19.3166 11.7071 19.7071C11.3166 20.0976 10.6834 20.0976 10.2929 19.7071L3.29289 12.7071C3.10536 12.5196 3 12.2652 3 12C3 11.7348 3.10536 11.4804 3.29289 11.2929L10.2929 4.29289C10.6834 3.90237 11.3166 3.90237 11.7071 4.29289Z" fill="#000000"></path>
                    </svg>
                  </span>
                  Back to website
                </button>
              </div>
            </div>

            <div class="game-content">
              <div class="game-area" id="game-area">
                <div class="special-spot"></div>
                <div id="secret-area" class="secret-area" style="display: none;"></div>
                <div class="secret-area-fridge" style="display: none;"></div>
                <div class="return-spot" style="display: none;">&#x276E;</div>
                <div class="return-spot-fridge" style="display: none;">
                  <span class="arrow-icon">❮</span>
                </div>
                <div class="safe-code"></div>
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
                  <div class="grid-cell" data-cell="X">X</div>
                  <div class="grid-cell" data-cell="0">0</div>
                  <div class="grid-cell" data-cell="✓">✓</div>
                </div>

                <div class="books" style="display: none;"></div>
                
                <div class="upperCabinet" style="display: none;"></div>
                <div class="cabinet" style="display: none;"></div>
                
                <div class="brokenTimer" style="display: none;"></div>
                
                <div class="key-image-wrapper">
                  <div class="key-image" style="display: none;"></div>
                </div>
              </div>

              <div class="inventory">
                <div class="inventory-slot"></div>
              </div>
            </div>
          </div>
        \`;

        function disableHorizontalScroll() {
          if(window.innerWidth < 600) {
            const container = shadow.getElementById('escape-game-container');
            
            // Save current scroll position
            lockedScrollPosition = container.scrollLeft;
            
            // Disable scrolling
            container.style.overflow = 'hidden';
            container.style.touchAction = 'none';
            
            // Prevent programmatic scrolling
            container._scrollLocked = true;
            
            // Add event listener to force scroll position
            container._lockScrollHandler = () => {
              if (container._scrollLocked) {
                container.scrollLeft = lockedScrollPosition;
              }
            };
            container.addEventListener('scroll', container._lockScrollHandler);
          }
        }

        function enableHorizontalScroll() {
          if(window.innerWidth < 600) {
            const container = shadow.getElementById('escape-game-container');
            
            // Re-enable scrolling
            container.style.overflow = 'scroll';
            container.style.overflowY = 'hidden';
            container.style.touchAction = 'auto';
            
            // Unlock scroll
            container._scrollLocked = false;
            
            // Remove lock handler
            if (container._lockScrollHandler) {
              container.removeEventListener('scroll', container._lockScrollHandler);
            }
          }
        }

        function initGameScaler(containerId, baseWidth = 750, baseHeight = 750) {
          const container = shadow.getElementById(containerId);
          if (!container) return;
          
          function updateScale() {
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;
            const isMobile = viewportWidth < 600;
            
            if (!isMobile) {
              // Desktop: use original scaling logic
              const desktopScaleFactor = 0.75;
              const maxWidth = viewportWidth * desktopScaleFactor;
              const maxHeight = viewportHeight * desktopScaleFactor;
              
              const scaleX = maxWidth / baseWidth;
              const scaleY = maxHeight / baseHeight;
              let scale = Math.min(scaleX, scaleY, 1);

              if (Math.abs(scale - 0.8) < 0.01) {
                scale = 0.8;
              }
              
              container.style.width = \`\${baseWidth}px\`;
              container.style.height = \`\${baseHeight}px\`;
              container.style.transform = \`translate(-50%, -50%) scale(\${scale})\`;
              container.style.transformOrigin = 'center center';
              container.style.overflowX = 'visible';
              container.style.overflowY = 'visible';
              
              if (container._touchScrollEnabled) {
                container.removeEventListener('touchstart', container._handleTouchStart);
                container.removeEventListener('touchmove', container._handleTouchMove);
                container.removeEventListener('touchend', container._handleTouchEnd);
                container.removeEventListener('scroll', container._handleScroll);
                container._touchScrollEnabled = false;
              }
              
              const innerContent = container.querySelector('.escape-game-inner-content');
              if (innerContent && innerContent.children.length > 0) {
                while (innerContent.firstChild) {
                  container.appendChild(innerContent.firstChild);
                }
                innerContent.remove();
              }
              
              // Reset UI positions
              const uiSelectors = ['.game-header', '.inventory', '.nav-left', '.nav-right', 
                                  '.intro-message', '#instructions-message', '.success-message', '.time-up-message', 
                                  '.how-to-escape', '.message-overlay', '.scroll-hint-overlay', '.hint-message'];
              uiSelectors.forEach(selector => {
                const el = container.querySelector(selector);
                if (el) {
                  el.style.position = '';
                  el.style.left = '';
                  el.style.right = '';
                  el.style.top = '';
                  el.style.bottom = '';
                  el.style.transform = '';
                  el.style.width = '';
                }
              });
              
              const navRight = container.querySelector('.nav-right');
              if (navRight) {
                navRight.classList.add('mobile-mode');
                navRight.style.transform = '';
              }
            } else {
              // Mobile: scrollable with following UI
              const spacing = 25;
              const availableWidth = viewportWidth - spacing;
              const availableHeight = viewportHeight - spacing;
              
              const visibleWidth = Math.min(availableWidth, availableHeight);
              const scale = availableHeight / baseHeight;
              const scaledGameWidth = baseWidth * scale;
              
              container.style.width = \`\${visibleWidth}px\`;
              container.style.height = \`\${availableHeight}px\`;
              container.style.transform = \`translate(-50%, -50%)\`;
              container.style.transformOrigin = 'center center';
              container.style.overflowX = 'scroll';
              container.style.overflowY = 'hidden';
              container.style.scrollbarWidth = 'none';
              container.style.msOverflowStyle = 'none';
              
              if (!container.classList.contains('hide-scrollbar-added')) {
                container.classList.add('hide-scrollbar-added');
              }
              
              // Create inner content wrapper
              let innerContent = container.querySelector('.escape-game-inner-content');
              if (!innerContent) {
                innerContent = document.createElement('div');
                innerContent.className = 'escape-game-inner-content';
                
                const children = Array.from(container.children);
                children.forEach(child => {
                  innerContent.appendChild(child);
                });
                
                container.appendChild(innerContent);
              }  else {
                innerContent.style.transform = '';
              }
              
              innerContent.style.width = \`\${baseWidth}px\`;
              innerContent.style.height = \`\${baseHeight}px\`;
              innerContent.style.transform = \`scale(\${scale})\`;
              innerContent.style.transformOrigin = 'top left';
              innerContent.style.minWidth = \`\${baseWidth}px\`;
              innerContent.style.position = 'relative';
              
              // Function to update UI positions based on scroll
              container._updateUIPositions = function() {
                const scrollLeft = container.scrollLeft;
                const scrollRatio = scrollLeft / scale;
                const viewportWidthInGameSpace = visibleWidth / scale;
                
                // Add small padding to keep elements fully inside (fix the 8px issue)
                const padding = 8;

                // Calculate center without aggressive clamping - let it reach the edges
                const viewportCenterInGameSpace = scrollRatio + (viewportWidthInGameSpace / 2);
                const centerX = Math.max(
                  viewportWidthInGameSpace / 2, 
                  Math.min(baseWidth - (viewportWidthInGameSpace / 2), viewportCenterInGameSpace)
                );

                // For edge elements, calculate positions that follow viewport edges
                const leftEdgeForUI = Math.max(0, scrollRatio);
                const rightEdgeForUI = Math.min(baseWidth, scrollRatio + viewportWidthInGameSpace);
                
                // Update header
                const header = innerContent.querySelector('.game-header');
                if (header) {
                  header.style.position = 'absolute';
                  header.style.left = \`\${centerX}px\`;
                  header.style.top = '12px';
                  header.style.transform = 'translateX(-50%)';
                  header.style.width = \`\${Math.min(viewportWidthInGameSpace - 36, baseWidth - 36)}px\`;
                }
                
                // Update inventory
                const inventory = innerContent.querySelector('.inventory');
                if (inventory) {
                  inventory.style.position = 'absolute';
                  inventory.style.left = \`\${centerX}px\`;
                  inventory.style.bottom = '12px';
                  inventory.style.transform = 'translateX(-50%)';
                }
                
                // Update nav left
                const navLeft = innerContent.querySelector('.nav-left');
                if (navLeft) {
                  const navLeftPos = Math.max(leftEdgeForUI + 14 + padding, 14 + padding);
                  navLeft.style.position = 'absolute';
                  navLeft.style.left = \`\${navLeftPos}px\`;
                }
                
                // Update nav right
                const navRight = innerContent.querySelector('.nav-right');
                if (navRight) {
                  navRight.classList.remove('mobile-mode');
                  navRight.classList.add('no-transition');

                  // Check if we're in the small screen range
                  const isSmallScreen = viewportHeight < 775 && isMobile;
                  const arrowWidth = isSmallScreen ? 80 : 92; // Use 80px for small screens, 92px otherwise
                  
                  const navRightPos = Math.min(rightEdgeForUI - arrowWidth - padding, baseWidth - arrowWidth - padding);
                  navRight.style.position = 'absolute';
                  navRight.style.left = \`\${navRightPos}px\`;
                  navRight.style.transform = 'rotateY(180deg)';

                  void navRight.offsetHeight;
                  navRight.classList.remove('no-transition');
                }
                
                // Update popups (centered)
                const popups = ['.intro-message', '#instructions-message', '.success-message', '.time-up-message', '.how-to-escape'];
                popups.forEach(selector => {
                  // Use querySelectorAll for class selectors to get ALL matching elements
                  const elements = selector.startsWith('.') 
                    ? innerContent.querySelectorAll(selector)
                    : [innerContent.querySelector(selector)];
                  
                  elements.forEach(popup => {
                    if (popup) {
                      const popupWidth = Math.min(viewportWidthInGameSpace * 0.85, baseWidth * 0.85);
                      popup.style.position = 'absolute';
                      popup.style.left = \`\${centerX}px\`;
                      popup.style.top = '50%';
                      popup.style.transform = 'translate(-50%, -50%)';
                      popup.style.width = \`\${popupWidth}px\`;
                      popup.style.maxWidth = \`\${popupWidth * 0.9}px\`;
                      popup.style.maxHeight = \`\${baseHeight * 0.85}px\`;
                      popup.style.overflowY = 'auto';
                    }
                  });
                });
                
                // Update message overlay
                const overlay = innerContent.querySelector('.message-overlay');
                if (overlay) {
                  const overlayWidth = rightEdgeForUI - leftEdgeForUI;
                  overlay.style.position = 'absolute';
                  overlay.style.left = \`\${leftEdgeForUI - 1}px\`;
                  overlay.style.top = '0';
                  overlay.style.width = \`\${overlayWidth + 10}px\`;
                  overlay.style.height = \`\${baseHeight}px\`;
                }
                
                // Update scroll hint overlay
                const scrollHint = innerContent.querySelector('.scroll-hint-overlay');
                if (scrollHint) {
                  const overlayWidth = rightEdgeForUI - leftEdgeForUI;
                  scrollHint.style.position = 'absolute';
                  scrollHint.style.left = \`\${leftEdgeForUI - 1}px\`;
                  scrollHint.style.top = '0';
                  scrollHint.style.width = \`\${overlayWidth + 10}px\`;
                  scrollHint.style.height = \`\${baseHeight}px\`;
                  scrollHint.style.display = 'none';
                  scrollHint.style.justifyContent = 'center';
                  scrollHint.style.alignItems = 'center';
                  scrollHint.style.zIndex = '100000';
                }

                ['.return-spot', '.return-spot-fridge'].forEach(selector => {
                  const element = innerContent.querySelector(selector);
                  if (element) {
                    const leftPos = Math.max(leftEdgeForUI + 22 + padding, 22 + padding);
                    element.style.position = 'absolute';
                    element.style.left = \`\${leftPos}px\`;
                    element.style.top = '98px';
                    element.style.transform = 'translateX(-50%)';
                    element.style.transition = 'none';
                  }
                });
                
                const hintMessage = innerContent.querySelector('.hint-message');
                if (hintMessage) {
                  hintMessage.style.position = 'absolute';
                  hintMessage.style.left = \`\${centerX}px\`;
                  hintMessage.style.top = '90px';
                }
              }
              
              // Initial UI position
              container._updateUIPositions();

              // Center scroll position
              setTimeout(() => {
                const scrollCenter = (scaledGameWidth - visibleWidth) / 2;
                container.scrollLeft = scrollCenter;
                container._hasBeenCentered = true;
                container._updateUIPositions();
              }, 50);

              // Update UI on scroll
              container._handleScroll = () => {
                container._updateUIPositions();
              };
              
              if (!container._scrollListenerAdded) {
                container.addEventListener('scroll', container._handleScroll, { passive: true });
                container._scrollListenerAdded = true;
              }

              // Enable touch scrolling
              if (!container._touchScrollEnabled) {
                let startX = 0;
                let scrollLeft = 0;
                let isScrolling = false;
                
                container._handleTouchStart = (e) => {
                  if (e.touches.length !== 1) return;
                  startX = e.touches[0].pageX;
                  scrollLeft = container.scrollLeft;
                  isScrolling = true;
                };
                
                container._handleTouchMove = (e) => {
                  if (!isScrolling) return;
                  const x = e.touches[0].pageX;
                  const deltaX = startX - x;
                  container.scrollLeft = scrollLeft + deltaX;
                };
                
                container._handleTouchEnd = () => {
                  isScrolling = false;
                };

                container.addEventListener('touchstart', container._handleTouchStart, { passive: true });
                container.addEventListener('touchmove', container._handleTouchMove, { passive: true });
                container.addEventListener('touchend', container._handleTouchEnd, { passive: true });
                
                container._touchScrollEnabled = true;
              }
            }
            
            if (container.style.display !== 'none') {
              container.style.display = 'none';
              container.offsetHeight;
              container.style.display = 'flex';
            }
          }
          
          updateScale();
          
          window.addEventListener('orientationchange', () => {
            setTimeout(updateScale, 100);
          });
          
          window.addEventListener('resize', () => {
            requestAnimationFrame(updateScale);
          });
        }

        setTimeout(() => {
          disableHorizontalScroll();
        }, 100);

        // Make start function globally accessible
        window.startEscapeGame = startActualGame;

        // Make instruction function globally accessible
        window.showEscapeInstructions = showEscapeInstructions;

        // Track time spent when user leaves page
        window.addEventListener('beforeunload', () => {
          if (gameStartTime && !gameCompleted) {
            const finalTime = Math.floor((Date.now() - gameStartTime) / 1000);
            if (finalTime > 0) {
              trackingData.timeSpent = finalTime;
            }
          }
          sendBatchedData(false);
        });
        
        function preventScroll(e) {
          e.preventDefault();
          e.stopPropagation();
          return false;
        }

        function preventScrollKeys(e) {
          const keys = [32, 33, 34, 35, 36, 37, 38, 39, 40]; // space, page up/down, home, end, arrows
          if (keys.includes(e.keyCode)) {
            e.preventDefault();
            return false;
          }
        }

        let scrollY = 0;
        let scrollBlockerElement = null;
        function disableScroll() {
          scrollY = window.scrollY;

          // Create invisible overlay to block scroll events
          scrollBlockerElement = document.createElement('div');
          scrollBlockerElement.id = 'escape-game-scroll-blocker';
          scrollBlockerElement.style.cssText = \`
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 99998;
            pointer-events: none;
            background: transparent;
          \`;
          document.body.appendChild(scrollBlockerElement);

          // Add event listeners
          window.addEventListener('wheel', preventScroll, { passive: false });
          window.addEventListener('touchmove', preventScroll, { passive: false });
          window.addEventListener('keydown', preventScrollKeys, { passive: false });

          // Lock scroll position using window scroll handler
          window.addEventListener('scroll', lockScrollPosition);
        }

        function lockScrollPosition() {
          window.scrollTo(0, scrollY);
        }

        function enableScroll() {
          // Remove scroll lock
          window.removeEventListener('scroll', lockScrollPosition);
          
          // Remove event listeners
          window.removeEventListener('wheel', preventScroll);
          window.removeEventListener('touchmove', preventScroll);
          window.removeEventListener('keydown', preventScrollKeys);

          // Remove blocker element
          if (scrollBlockerElement && scrollBlockerElement.parentNode) {
            scrollBlockerElement.parentNode.removeChild(scrollBlockerElement);
            scrollBlockerElement = null;
          }
        }

        // Show game function
        function showGame() {
          if (gameStarted) return;
          
          shadow.getElementById('escape-game-container').style.visibility = 'visible';
          shadow.getElementById('escape-game-container').style.pointerEvents = 'auto';
          gameStarted = true;
          gameStartTime = Date.now();
          trackingData.gameView = true;

          disableScroll();

          // Show both immediately (already in DOM)
          container.style.display = 'flex';
          overlay.style.display = 'flex';
          updateBackground();
          
          // Force reflow to ensure display change is applied
          overlay.offsetHeight;
          container.offsetHeight;
          
          // Trigger opacity transitions
          overlay.classList.add('active');
          container.classList.add('active');
        }

        function showEscapeInstructions() {        
          const introMessage = shadow.getElementById('intro-message');
          const instructionsMessage = shadow.getElementById('instructions-message');
          
          // Fade out current message
          introMessage.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
          introMessage.style.opacity = '0';
          
          introMessage.style.display = 'none';
          instructionsMessage.style.display = 'block';
            
            // Fade in instructions
            setTimeout(() => {
              instructionsMessage.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
              instructionsMessage.style.opacity = '1';
          }, 200);

          trackingData.noInteraction = false;
        }

        // Initialize game after preloading images
        function initializeGameAfterPreload() {
          // Set background images using the preloaded image elements
          // This approach uses the already loaded images from cache
          const bg1 = shadow.getElementById('background-1');
          const bg2 = shadow.getElementById('background-2');
          const bg3 = shadow.getElementById('background-3');
          const bg3Completed = shadow.getElementById('background-3-completed');
          const bg4 = shadow.getElementById('background-4');
          const bg5 = shadow.getElementById('background-5');
          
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

          const keyImageDiv = shadow.querySelector('.key-image');
          if (keyImageDiv && preloadedImages.key) {
            const keyImg = preloadedImages.key.cloneNode();
            keyImg.classList.add('key-image', 'key-shown');

            // Replace the div with the img
            keyImageDiv.parentNode.replaceChild(keyImg, keyImageDiv);
          }

          const leftArrowButton = shadow.querySelector('.nav-left');
          const rightArrowButton = shadow.querySelector('.nav-right');

          if (leftArrowButton && rightArrowButton && preloadedImages.arrow) {
            // Create the arrow image and clone the preloaded image
            const arrowImg = preloadedImages.arrow.cloneNode();
            arrowImg.className = 'navigation-arrows';

            // Replace the left arrow button with the left arrow image
            const leftArrowImg = arrowImg.cloneNode();
            leftArrowImg.classList.add('nav-left');
            leftArrowButton.parentNode.replaceChild(leftArrowImg, leftArrowButton);
            
            // Replace the right arrow button with the right arrow image and flip it
            const rightArrowImg = arrowImg.cloneNode();
            rightArrowImg.classList.add('nav-right');
            
            // Apply rotation and flip using CSS transformations
            rightArrowImg.style.transform = 'rotateY(-180deg)';
            
            rightArrowButton.parentNode.replaceChild(rightArrowImg, rightArrowButton);
          }
          
          // Now initialize the game
          initializeGame();
        }

        // Initialize game
        const shadowHost = document.createElement('div');
        shadowHost.id = 'escape-game-shadow-host';
        document.body.appendChild(shadowHost);
        
        const shadow = shadowHost.attachShadow({ mode: 'open' });
        
        // Append to shadow DOM instead of document
        shadow.appendChild(style);
        shadow.appendChild(overlay);
        shadow.appendChild(container);

        // Usage in your game code:
        // Call this after creating and appending your container to the DOM
        const viewportHeight = window.innerHeight;
        const isMobile = window.innerWidth < 600;

        let gameWidth = 750;
        let gameHeight = 750;

        if (isMobile && viewportHeight < 775) {
          gameWidth = 600;
          gameHeight = 600;
        }

        initGameScaler('escape-game-container', gameWidth, gameHeight);
        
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
          const gameContainer = shadow.getElementById('escape-game-container');
          const overlay = shadow.getElementById('escape-game-overlay');
          const closeButton = gameContainer.querySelector('.close-button');
          const slots = shadow.querySelectorAll('.inventory-slot');
          const specialSpot = shadow.querySelector('.special-spot');
          const secretArea = shadow.querySelector('.secret-area');
          const secretAreaFridge = shadow.querySelector('.secret-area-fridge');
          const returnSpot = shadow.querySelector('.return-spot');
          const gridCells = shadow.querySelectorAll('.grid-cell');
          const navLeft = gameContainer.querySelector('.nav-left');
          const navRight = gameContainer.querySelector('.nav-right');
          const keyImage = shadow.querySelector('.key-image');
          const returnSpotFridge = shadow.querySelector('.return-spot-fridge');
          
          // New elements
          const books = shadow.querySelector('.books');
          const upperCabinet = shadow.querySelector('.upperCabinet');
          const cabinet = shadow.querySelector('.cabinet');
          const brokenTimer = shadow.querySelector('.brokenTimer');

          // Grid interaction state
          let gridSequence = [];

          closeButton.onclick = () => {
            // Show confirmation dialog if game has started but not completed
            if (gameActive && !gameCompleted) {
              const leaveConfirmation = shadow.getElementById('leave-confirmation');
              const messageOverlay = shadow.querySelector('.message-overlay');
              
              timerPaused = true;

              // Show overlay and confirmation
              messageOverlay.classList.remove('hidden');
              leaveConfirmation.classList.remove('hidden');
              
              return; // Don't close yet
            }
            
            // If game not started or already completed, close immediately
            gameContainer.style.display = 'none';
            overlay.style.display = 'none';

            // Re-enable scrolling
            enableScroll();
            
            // Track final time if game was started but not completed
            if (gameStartTime && !gameCompleted) {
              const finalTime = Math.floor((Date.now() - gameStartTime) / 1000);
              if (finalTime > 0) {
                trackingData.timeSpent = finalTime;
              }
            }
            
            // Send batched data when closing
            sendBatchedData(false);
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

          shadow.getElementById('stay-button').onclick = () => {
            const leaveConfirmation = shadow.getElementById('leave-confirmation');
            const messageOverlay = shadow.querySelector('.message-overlay');
            
            leaveConfirmation.classList.add('hidden');
            messageOverlay.classList.add('hidden');

            timerPaused = false;
          };

          // Add this helper function at the beginning of initializeGame()
          function showHint(text) {
            // Remove any existing hint message first
            const existingHint = shadow.querySelector('.hint-message');
            if (existingHint) {
              existingHint.remove();
            }
            
            // Create and show hint message
            const hintMessage = document.createElement('div');
            hintMessage.classList.add('hint-message');
            
            hintMessage.innerHTML = \`
              <div class="hint-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 7C9.23858 7 7 9.23858 7 12C7 13.3613 7.54402 14.5955 8.42651 15.4972C8.77025 15.8484 9.05281 16.2663 9.14923 16.7482L9.67833 19.3924C9.86537 20.3272 10.6862 21 11.6395 21H12.3605C13.3138 21 14.1346 20.3272 14.3217 19.3924L14.8508 16.7482C14.9472 16.2663 15.2297 15.8484 15.5735 15.4972C16.456 14.5955 17 13.3613 17 12C17 9.23858 14.7614 7 12 7Z" stroke="currentColor" stroke-width="2"></path>
                  <path d="M12 4V3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                  <path d="M18 6L19 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                  <path d="M20 12H21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                  <path d="M4 12H3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                  <path d="M5 5L6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                  <path d="M10 17H14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                </svg>
              </div>
              <span class="hint-text">\${text}</span>
            \`;
            
            shadow.getElementById('escape-game').appendChild(hintMessage);
            
            // Update positions for mobile if needed
            const container = shadow.getElementById('escape-game-container');
            if (container._updateUIPositions) {
              container._updateUIPositions();
            }
            
            // Auto-remove hint after 3 seconds
            setTimeout(() => {
              if (hintMessage.parentNode) {
                hintMessage.classList.add('hint-fade-out');
                setTimeout(() => hintMessage.remove(), 300);
              }
            }, 3000);
          }

          // Then add simple click listeners for each element:

          // Books click listener
          books.onclick = (e) => {
            e.stopPropagation();
            if (!gameActive) return;
            hasInteracted = true;
            showHint('No time for reading');
          };

          // Upper Cabinets click listener
          upperCabinet.onclick = (e) => {
            e.stopPropagation();
            if (!gameActive) return;
            hasInteracted = true;
            showHint('Nothing useful up there');
          };

          // Cabinets click listener
          cabinet.onclick = (e) => {
            e.stopPropagation();
            if (!gameActive) return;
            hasInteracted = true;
            showHint("No clues here");
          };

          // Broken Timer click listener
          brokenTimer.onclick = (e) => {
            e.stopPropagation();
            if (!gameActive) return;
            hasInteracted = true;
            showHint("The clock isn’t working");
          };

          // Handle Leave button
          shadow.getElementById('leave-button').onclick = () => {
            const leaveConfirmation = shadow.getElementById('leave-confirmation');
            const messageOverlay = shadow.querySelector('.message-overlay');
            
            leaveConfirmation.classList.add('hidden');
            messageOverlay.classList.add('hidden');
            
            gameContainer.style.display = 'none';
            overlay.style.display = 'none';
            
            // Re-enable scrolling
            enableScroll();
            
            // Track final time
            if (gameStartTime && !gameCompleted) {
              const finalTime = Math.floor((Date.now() - gameStartTime) / 1000);
              if (finalTime > 0) {
                trackingData.timeSpent = finalTime;
              }
            }
            
            // Send batched data when closing
            sendBatchedData(false);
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

              const safeCodeContainer = shadow.querySelector('.safe-code');
              
              if (cellValue === 'X') {
                gridSequence.pop();
              } else if (cellValue === '✓') {
                const isCorrect = JSON.stringify(gridSequence) === JSON.stringify(correctSequence);
                if (isCorrect && gridSequence.length === correctSequence.length) {
                  background3Completed = true;
                  
                  setTimeout(() => {
                    currentBackground = 3;
                    updateBackground();
                  }, 100);
                } else {
                  gridSequence = [];
                }
              } else {
                if (gridSequence.length < 4) {
                  gridSequence.push(cellValue);
                }
              }

              safeCodeContainer.textContent = gridSequence.join(' ');
            };
          });

          // Key image click listener
          let selectedSlot = null;
          function toggleInventorySlot(slot) {
            // Only allow selection if the slot is filled
            if (!slot.classList.contains('filled')) {
              return; // Do nothing if slot is empty
            }
            
            // If this slot is already selected, deselect it
            if (slot.classList.contains('selected')) {
              slot.classList.remove('selected');
              selectedSlot = null;
            } else {
              // Deselect previously selected slot if any
              if (selectedSlot) {
                selectedSlot.classList.remove('selected');
              }
              
              // Select this slot
              slot.classList.add('selected');
              selectedSlot = slot;
            }
          }

          // Add event listeners to inventory slots to allow toggling
          slots.forEach(slot => {
            slot.addEventListener('click', () => {
              toggleInventorySlot(slot);
            });
          });

          let couponPromise = null;

          specialSpot.onclick = async (e) => {
            e.stopPropagation();
            if (!gameActive || timerExpired || gameCompleted) return;
            
            // Check if key is collected and selected in inventory
            const hasKeyInInventory = Array.from(slots).some(slot => slot.classList.contains('selected'));
            
            if (background3Completed && keyCollected && hasKeyInInventory) {
              gameCompleted = true;
              
              // Clear timer
              if (gameTimer) {
                clearInterval(gameTimer);
              }

              // Track final time spent (batched)
              if (gameStartTime) {
                const finalTime = Math.floor((Date.now() - gameStartTime) / 1000);
                if (finalTime > 0) {
                  trackingData.timeSpent = finalTime;
                }
              }

              // Start generating coupon immediately (don't await yet)
              if (!couponPromise) {
                couponPromise = fetch(\`\${serverOrigin}/api/projects/\${projectId}/statistics/coupons\`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json'
                  }
                }).then(response => {
                  if (!response.ok) {
                    throw new Error(\`HTTP error! status: \${response.status}\`);
                  }
                  return response.json();
                });
              }

              // Show success overlay immediately (preloaded HTML)
              const successOverlay = shadow.getElementById('success-overlay');
              successOverlay.style.display = 'flex';

              disableHorizontalScroll();

              // Setup back button handler
              shadow.getElementById('go-back-success').onclick = () => {
                const gameContainer = shadow.getElementById('escape-game-container');
                const overlay = shadow.getElementById('escape-game-overlay');

                gameContainer.style.display = 'none';
                overlay.style.display = 'none';

                // Re-enable scrolling
                enableScroll();
                
                // Track final time if game was started but not completed
                if (gameStartTime && !gameCompleted) {
                  const finalTime = Math.floor((Date.now() - gameStartTime) / 1000);
                  if (finalTime > 0) {
                    trackingData.timeSpent = finalTime;
                  }

                  trackingData.noInteraction = false;
                }
                
                // Send batched data when closing
                sendBatchedData(false);
              };

              let codeGenerated = false;

              shadow.getElementById('code-container').onclick = async (e) => {
                e.stopPropagation();
                if (codeGenerated) return;
                
                const codeContainer = shadow.getElementById('code-container');
                const arrowPrompt = shadow.querySelector('.arrow-prompt');
                
                // Disable clicking immediately
                codeGenerated = true;
                
                // Remove animation and reset styling to match original
                codeContainer.style.animation = 'none';
                codeContainer.style.transform = 'scale(1)';
                codeContainer.style.cursor = 'auto';
                codeContainer.classList.remove('hover');
                
                // Fade out arrow and text
                if (arrowPrompt) {
                  arrowPrompt.style.transition = 'opacity 0.3s ease';
                  arrowPrompt.style.opacity = '0';
                  setTimeout(() => {
                    arrowPrompt.style.display = 'none';
                  }, 300);
                }

                // Generating animation
                let dots = '';
                const generatingInterval = setInterval(() => {
                  dots = dots.length >= 3 ? '' : dots + '.';
                  codeContainer.innerHTML = \`
                    <span class="generating-text">
                      Generating\${dots}
                    </span>
                  \`;
                }, 300);


                
                try {
                  // Wait for coupon to be generated
                  const data = await couponPromise;
                  
                  if (data.coupon) {
                    // Track game completion with coupon (immediate)
                    await trackEventImmediate('gameCompletion', {
                      couponId: data.coupon._id.toString()
                    });

                    // Show discount value
                    const discountInfoDisplay = shadow.getElementById('discount-info-display');
                    const discountValueDisplay = shadow.getElementById('discount-value-display');
                    discountValueDisplay.textContent = \`\${data.coupon.discountValue}\${data.coupon.discountType === "fixed" ? "$" : "%"}\`;
                    discountInfoDisplay.style.display = 'block';

                    clearInterval(generatingInterval);
                    
                    // Show random characters first (hacker effect)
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
                        <strong class="scramble-text">
                          \${currentCode}
                        </strong>
                      \`;
                      
                      iterations++;
                      
                      if (iterations > maxIterations) {
                        clearInterval(scrambleInterval);
                        
                        // Final reveal
                        codeContainer.style.cursor = 'default';
                        codeContainer.innerHTML = \`
                          <div class="code-reveal-container">
                            <div class="code-content">
                              <div class="code-label">Your Discount Code: </div>
                              <strong id="code-text" class="final-code">
                                \${finalCode}
                              </strong>
                            </div>
                            <button id="copy-button" class="copy-button" aria-label="Copy to clipboard">
                              <svg id="clipboard-icon" width="20" height="20" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M16 4h2a2 2 0 012 2v4M8 4H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2v-2"></path> <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect> <path d="M21 14H11"></path> <path d="M15 10l-4 4 4 4"></path> </g></svg>
                              <svg id="copied-icon" class="copy-icon hidden" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M20 6L9 17l-5-5" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                              </svg>
                            </button>
                          </div>
                        \`;

                        const copyButton = shadow.getElementById('copy-button');
                        const clipboardIcon = shadow.getElementById('clipboard-icon');
                        const copiedIcon = shadow.getElementById('copied-icon');
                        const codeText = shadow.getElementById('code-text');

                        copyButton.addEventListener('click', async () => {
                          try {
                            await navigator.clipboard.writeText(codeText.textContent);

                            clipboardIcon.classList.add('hidden');
                            copiedIcon.classList.remove('hidden');

                            setTimeout(() => {
                              clipboardIcon.classList.remove('hidden');
                              copiedIcon.classList.add('hidden');
                            }, 2000);

                          } catch (err) {
                            console.error('Failed to copy: ', err);
                            alert('Failed to copy code. Please select and copy manually.');
                          }
                        });
                      }
                    }, 100);
                  }
                } catch (error) {
                  console.error('[NET_002] Failed to generate coupon:', { 
                    projectId, 
                    error: error.message, 
                    timestamp: new Date().toISOString() 
                  });
                  clearInterval(generatingInterval);
                  codeContainer.innerHTML = \`
                    <span class="error-text">
                      Error generating code.
                    </span>
                  \`;
                  codeGenerated = false;
                  codeContainer.style.pointerEvents = 'auto';
                  if (arrowPrompt) {
                    arrowPrompt.style.opacity = '1';
                    arrowPrompt.style.display = 'flex';
                  }
                  gameCompleted = false;
                  gameStartTime = Date.now();
                }
              };
            } else {
              // Remove any existing hint message first
              const existingHint = shadow.querySelector('.hint-message');
              if (existingHint) {
                existingHint.remove();
              }

              // Show specific hint messages
              let hintText = '';
              if (!background3Completed) {
                hintText = 'I need a key to leave';
              } else if (!hasKeyInInventory) {
                hintText = 'Make sure the key is selected in your inventory!';
              }

              const hintMessage = document.createElement('div');
              hintMessage.classList.add('hint-message');

              // Add lightbulb SVG and text with animated glow effect
              hintMessage.innerHTML = \`
                <div class="hint-icon">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 7C9.23858 7 7 9.23858 7 12C7 13.3613 7.54402 14.5955 8.42651 15.4972C8.77025 15.8484 9.05281 16.2663 9.14923 16.7482L9.67833 19.3924C9.86537 20.3272 10.6862 21 11.6395 21H12.3605C13.3138 21 14.1346 20.3272 14.3217 19.3924L14.8508 16.7482C14.9472 16.2663 15.2297 15.8484 15.5735 15.4972C16.456 14.5955 17 13.3613 17 12C17 9.23858 14.7614 7 12 7Z" stroke="currentColor" stroke-width="2"></path>
                    <path d="M12 4V3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                    <path d="M18 6L19 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                    <path d="M20 12H21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                    <path d="M4 12H3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                    <path d="M5 5L6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                    <path d="M10 17H14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                  </svg>
                </div>
                <span class="hint-text">\${hintText}</span>
              \`;

              shadow.getElementById('escape-game').appendChild(hintMessage);

              const container = shadow.getElementById('escape-game-container');
              if (container._updateUIPositions) {
                container._updateUIPositions();
              }


              setTimeout(() => {
                if (hintMessage.parentNode) {
                  hintMessage.classList.add('hint-fade-out');
                  setTimeout(() => hintMessage.remove(), 300);
                }
              }, 3500);
            }
          };
        }

        function autoCollectKey() {
          if (!gameActive || keyCollected) return;

          const slots = shadow.querySelectorAll('.inventory-slot');
          hasInteracted = true;

          // Find the first empty slot
          const emptySlot = Array.from(slots).find(slot => !slot.classList.contains('filled'));
          if (emptySlot) {
            // Add the key to the inventory
            emptySlot.classList.add('filled');
            emptySlot.classList.add('key-slot');
            emptySlot.classList.add('used-inventory');
            selectedSlot = emptySlot;
            emptySlot.classList.add('selected');

            // Clone the key image into the inventory slot
            if (preloadedImages.key) {
              const keyImg = preloadedImages.key.cloneNode();
              keyImg.style.width = '90%';
              keyImg.style.height = '90%';
              keyImg.style.objectFit = 'contain';
              keyImg.style.webkitUserDrag = 'none';
              keyImg.style.filter = 'drop-shadow(0 0 0 black)';
              emptySlot.appendChild(keyImg);
            }

            // Mark the key as collected
            keyCollected = true;
            keyTaken = true;
            collectedItems.push('key');

            const existingHint = shadow.querySelector('.hint-message');
            if (existingHint) {
              existingHint.remove();
            }

            const hintMessage = document.createElement('div');
            hintMessage.classList.add('hint-message');
            
            hintMessage.innerHTML = \`
              <div class="hint-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 7C9.23858 7 7 9.23858 7 12C7 13.3613 7.54402 14.5955 8.42651 15.4972C8.77025 15.8484 9.05281 16.2663 9.14923 16.7482L9.67833 19.3924C9.86537 20.3272 10.6862 21 11.6395 21H12.3605C13.3138 21 14.1346 20.3272 14.3217 19.3924L14.8508 16.7482C14.9472 16.2663 15.2297 15.8484 15.5735 15.4972C16.456 14.5955 17 13.3613 17 12C17 9.23858 14.7614 7 12 7Z" stroke="currentColor" stroke-width="2"></path>
                  <path d="M12 4V3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                  <path d="M18 6L19 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                  <path d="M20 12H21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                  <path d="M4 12H3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                  <path d="M5 5L6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                  <path d="M10 17H14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                </svg>
              </div>
              <span class="hint-text">Key added to inventory!</span>
            \`;
            
            shadow.getElementById('escape-game').appendChild(hintMessage);
            
            // Update positions for mobile if needed
            const container = shadow.getElementById('escape-game-container');
            if (container._updateUIPositions) {
              container._updateUIPositions();
            }
            
            setTimeout(() => {
              if (hintMessage.parentNode) {
                hintMessage.classList.add('hint-fade-out');
                setTimeout(() => hintMessage.remove(), 300);
              }
            }, 3500);
          }
        }

        // Setup all trigger methods
        function setupTriggers() {
          const container = shadow.getElementById('escape-game-container');
          
          // Hide BOTH initially
          container.style.visibility = 'hidden';
          container.style.pointerEvents = 'none';
          
          ${
            project.settings.exitIntentEnabled
              ? `
          document.addEventListener('mouseleave', (e) => {
            if (isBlocked) return;
            if (e.clientY <= 0 && !gameStarted) {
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
            if (isBlocked) return;
            
            if (!gameStarted) {
              timeSpent++;
              if (timeSpent >= ${project.settings.timeSpentSeconds}) {
                showGame();
                clearInterval(interval);
              }
            }
          }, 1000);`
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
