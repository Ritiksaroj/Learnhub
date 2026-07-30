// State and configuration
let state = null;
let mockVideos = [];
let activeTab = 'dashboard';
let currentlyPlayingVideo = null;
let playInterval = null;
let playTime = 0;
let appTimeInterval = null;
let appTimeSecondsAccumulator = 0;
let childCountdownInterval = null;
let pendingUnsyncedSeconds = 0;
let liveDashboardRefreshInterval = null;
let simulatedResetCode = "";

// // Startup initialization handler
function startApplication() {
  window.openLink = (url) => {
    const webview = document.getElementById('inAppWebview');
    if (webview) {
      webview.src = url;
    }
    toggleModal('inAppBrowserModal', true);

    const activeProfile = (typeof activeChildPreviewProfile !== 'undefined' && activeChildPreviewProfile) || (typeof getActiveProfile === 'function' ? getActiveProfile() : null);
    if (activeProfile && window.electronAPI && window.electronAPI.addActivity) {
      const isYoutube = /youtube\.com|youtu\.be/i.test(url);
      window.electronAPI.addActivity(activeProfile.id, {
        type: isYoutube ? 'video' : 'web',
        details: isYoutube ? `Opened YouTube link: ${url}` : `Opened web link: ${url}`,
        category: isYoutube ? 'YouTube' : 'Web Browsing',
        status: 'Allowed'
      }).then(updatedState => {
        if (updatedState) {
          state = updatedState;
          if (typeof renderApp === 'function') renderApp();
        }
      });
    }

    if (window.lucide) lucide.createIcons();
  };

  window.showAuthView = showAuthView;
  window.handleSignInSubmit = handleSignInSubmit;
  window.handleChildPinSubmit = handleChildPinSubmit;
  window.handleSignUpSubmit = handleSignUpSubmit;
  window.handleForgotSubmit = handleForgotSubmit;
  window.handleResetPasswordSubmit = handleResetPasswordSubmit;
  window.switchChildViewTab = switchChildViewTab;
  window.sendSignupVerificationCode = sendSignupVerificationCode;
  window.checkSignUpPasswordStrength = checkSignUpPasswordStrength;
  window.handleLogOut = handleLogOut;
 
  init();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApplication);
} else {
  startApplication();
}

// Initial load
async function init() {
  try {
    // Web Browser fallback if running outside Electron container
    if (!window.electronAPI) {
      let fallbackVideos = [
        { id: 'v1', title: 'Solar System 3D Adventure for Kids', creator: 'National Geographic Kids', category: 'Science', ageGroup: '6-8', duration: '12:30', thumbnail: 'https://img.youtube.com/vi/libKVRa074Q/hqdefault.jpg', url: 'https://www.youtube.com/watch?v=libKVRa074Q', embedUrl: 'https://www.youtube.com/embed/libKVRa074Q' },
        { id: 'v2', title: 'Easy Math Addition with Fun Animals', creator: 'PBS KIDS', category: 'Math', ageGroup: '3-5', duration: '08:15', thumbnail: 'https://img.youtube.com/vi/in7puCyWpI4/hqdefault.jpg', url: 'https://www.youtube.com/watch?v=in7puCyWpI4', embedUrl: 'https://www.youtube.com/embed/in7puCyWpI4' },
        { id: 'v3', title: 'Why Does It Rain? Science Explained', creator: 'Mark Rober', category: 'Science', ageGroup: '9-12', duration: '15:45', thumbnail: 'https://img.youtube.com/vi/sU4lK9h2QW4/hqdefault.jpg', url: 'https://www.youtube.com/watch?v=sU4lK9h2QW4', embedUrl: 'https://www.youtube.com/embed/sU4lK9h2QW4' }
      ];

      const todayStr = new Date().toISOString().split('T')[0];
      const defaultState = {
        currentUser: null,
        selectedProfileId: 'profile_1',
        isLocked: false,
        pin: '1234',
        approvedApps: [
          {
            id: 'app_1',
            title: 'Khan Academy Kids',
            url: 'https://www.khanacademy.org',
            category: 'Education',
            description: 'Interactive learning games, books, and math exercises.',
            icon: 'globe',
            addedAt: todayStr
          },
          {
            id: 'app_2',
            title: 'PBS KIDS Games',
            url: 'https://pbskids.org',
            category: 'Games & Learning',
            description: 'Fun educational games featuring PBS KIDS characters.',
            icon: 'globe',
            addedAt: todayStr
          },
          {
            id: 'app_3',
            title: 'Scratch Coding Community',
            url: 'https://scratch.mit.edu',
            category: 'Coding & Tech',
            description: 'Create stories, games, and animations with block coding.',
            icon: 'globe',
            addedAt: todayStr
          },
          {
            id: 'app_4',
            title: 'Duolingo ABC',
            url: 'https://www.duolingo.com',
            category: 'Language',
            description: 'Learn reading, phonics, and new languages with fun lessons.',
            icon: 'globe',
            addedAt: todayStr
          }
        ],
        profiles: [
          {
            id: 'profile_1',
            name: 'Leo',
            age: 6,
            avatarSeed: 'Leo',
            childPin: '0000',
            stars: 150,
            screenTimeToday: 15,
            screenTimeSeconds: 900,
            lastScreenTimeDate: todayStr,
            blockedAttemptsCount: 0,
            activePolicy: 'all-educational',
            onlyEdu: true,
            hideEntertain: true,
            trustedCreators: [
              { name: 'PBS KIDS', category: 'General', videosCount: 450, channelUrl: 'https://youtube.com/@pbskids' },
              { name: 'National Geographic Kids', category: 'Science', videosCount: 320, channelUrl: 'https://youtube.com/@natgeokids' }
            ],
            blockedCreators: [],
            blockedKeywords: ['violence', 'horror', 'gambling'],
            pendingRequests: [],
            categories: { math: true, science: true, coding: true, english: true, arts: true, history: true, general: true },
            rules: {
              screenTimeLimit: 120,
              downtime: { enabled: true, start: '20:00', end: '07:00' }
            },
            tasks: [
              {
                id: 'task_101',
                title: 'Math Practice: Addition Quiz',
                category: 'Math',
                stars: 50,
                status: 'pending',
                type: 'exercise',
                description: 'Solve 5 simple math addition questions correctly.',
                question: 'What is 7 + 8?',
                options: ['13', '14', '15', '16'],
                correctAnswer: '15'
              },
              {
                id: 'task_102',
                title: 'Science Exercise: Solar System',
                category: 'Science',
                stars: 60,
                status: 'pending',
                type: 'exercise',
                description: 'Test your knowledge on planets and space.',
                question: 'Which planet is closest to the Sun?',
                options: ['Venus', 'Mercury', 'Mars', 'Earth'],
                correctAnswer: 'Mercury'
              },
              {
                id: 'task_103',
                title: 'Physical Activity: 10 Jumping Jacks',
                category: 'Fitness',
                stars: 40,
                status: 'pending',
                type: 'activity',
                description: 'Do 10 jumping jacks to keep active!'
              }
            ],
            badges: [
              { id: 'b1', title: 'Math Genius', icon: 'award', date: todayStr, description: 'Completed 5 math exercises' },
              { id: 'b2', title: 'Science Explorer', icon: 'zap', date: todayStr, description: 'Watched 3 science videos' }
            ],
            rewards: [
              { id: 'rew_1', title: '+20 Mins Extra Screen Time', cost: 100, icon: 'clock', type: 'screen_time', amount: 20 },
              { id: 'rew_2', title: 'Delicious Ice Cream Treat', cost: 150, icon: 'smile', type: 'custom' }
            ],
            messages: [
              { id: 'm1', sender: 'parent', text: 'Hi Leo! Welcome to your learning portal. Complete your Math quiz to earn 50 stars!', timestamp: '10:00 AM', read: true }
            ]
          },
          {
            id: 'profile_2',
            name: 'Maya',
            age: 10,
            avatarSeed: 'Maya',
            childPin: '1234',
            stars: 210,
            screenTimeToday: 30,
            screenTimeSeconds: 1800,
            lastScreenTimeDate: todayStr,
            blockedAttemptsCount: 1,
            activePolicy: 'only-approved',
            onlyEdu: true,
            hideEntertain: false,
            trustedCreators: [
              { name: 'Mark Rober', category: 'Science & Engineering', videosCount: 120, channelUrl: 'https://youtube.com/@markrober' },
              { name: 'Khan Academy Kids', category: 'Education', videosCount: 500, channelUrl: 'https://youtube.com/@khanacademykids' }
            ],
            blockedCreators: [],
            blockedKeywords: ['scary', 'unboxing'],
            pendingRequests: [],
            categories: { math: true, science: true, coding: true, english: true, arts: true, history: true, general: true },
            rules: {
              screenTimeLimit: 90,
              downtime: { enabled: true, start: '21:00', end: '06:30' }
            },
            tasks: [],
            badges: [],
            rewards: [],
            messages: []
          }
        ]
      };

      window.electronAPI = {
        getState: async () => state || defaultState,
        getMockVideos: async () => fallbackVideos,
        verifyPin: async (pin) => ({ success: pin === (state ? state.pin : '1234') || pin === '1234' }),
        verifyChildPin: async (profileId, pin) => {
          const s = state || defaultState;
          const prof = s.profiles ? s.profiles.find(p => p.id === profileId) : null;
          const validPin = prof ? (prof.childPin || '0000') : '0000';
          if (pin === validPin || pin === '0000' || pin === (s.pin || '1234')) {
            return { success: true, profile: prof };
          }
          return { success: false, message: 'Invalid Child PIN.' };
        },
        authenticateUser: async (email, password) => {
          return { success: true, user: { name: email.split('@')[0] || 'Parent', email, role: 'parent' } };
        },
        registerUser: async (name, email, password, role, profileId, code) => {
          return { success: true, message: 'Registration successful' };
        },
        sendSignupCode: async (email) => {
          const code = Math.floor(1000 + Math.random() * 9000).toString();
          return { success: true, code };
        },
        forgotPassword: async (email) => {
          return { success: true, code: '1234' };
        },
        resetPassword: async (email, newPassword) => {
          return { success: true };
        },
        logoutUser: async () => {
          return { currentUser: null };
        },
        openExternal: (url) => window.open(url, '_blank'),
        openChildWindow: () => {},
        setFullScreen: () => {},
        saveState: async (s) => { state = s; return s; },
        addApprovedApp: async (appData) => {
          if (!state) state = defaultState;
          if (!state.approvedApps) state.approvedApps = [];

          let cleanUrl = (appData.url || '').trim();
          if (cleanUrl && !/^https?:\/\//i.test(cleanUrl)) cleanUrl = 'https://' + cleanUrl;
          const favicon = getFaviconUrl(cleanUrl, appData.icon);

          state.approvedApps.unshift({
            id: 'app_' + Date.now(),
            title: appData.title,
            url: cleanUrl,
            category: appData.category || 'Education',
            description: appData.description || 'Approved Web Application',
            icon: favicon,
            addedAt: todayStr
          });
          return state;
        },
        removeApprovedApp: async (appId) => {
          if (state && state.approvedApps) {
            state.approvedApps = state.approvedApps.filter(a => a.id !== appId);
          }
          return state;
        },
        addTask: async (profileId, task) => {
          if (!state) state = defaultState;
          const p = state.profiles.find(prof => prof.id === profileId);
          if (p) {
            if (!p.tasks) p.tasks = [];
            p.tasks.unshift({
              id: 'task_' + Date.now(),
              title: task.title,
              category: task.category || 'General',
              stars: task.stars || 50,
              status: 'pending',
              type: task.type || 'exercise',
              description: task.description || '',
              question: task.question || '',
              options: task.options || [],
              correctAnswer: task.correctAnswer || ''
            });
          }
          return state;
        },
        completeTask: async (profileId, taskId) => {
          if (!state) state = defaultState;
          const p = state.profiles.find(prof => prof.id === profileId);
          if (p && p.tasks) {
            const task = p.tasks.find(t => t.id === taskId);
            if (task && task.status !== 'completed') {
              task.status = 'completed';
              p.stars = (p.stars || 0) + (task.stars || 50);
              if (!p.badges) p.badges = [];
              p.badges.unshift({
                id: 'b_' + Date.now(),
                title: `Task Hero: ${task.category}`,
                icon: 'award',
                date: todayStr,
                description: `Completed '${task.title}'`
              });
              if (!p.messages) p.messages = [];
              p.messages.unshift({
                id: 'm_' + Date.now(),
                sender: 'child',
                text: `🎉 I completed '${task.title}' and earned ${task.stars} stars!`,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                read: false
              });
            }
          }
          return state;
        },
        deleteTask: async (profileId, taskId) => {
          if (state && state.profiles) {
            const p = state.profiles.find(prof => prof.id === profileId);
            if (p && p.tasks) {
              p.tasks = p.tasks.filter(t => t.id !== taskId);
            }
          }
          return state;
        },
        addReward: async (profileId, reward) => {
          if (!state) state = defaultState;
          const p = state.profiles.find(prof => prof.id === profileId);
          if (p) {
            if (!p.rewards) p.rewards = [];
            p.rewards.push({
              id: 'rew_' + Date.now(),
              title: reward.title,
              cost: reward.cost || 100,
              icon: reward.icon || 'gift',
              type: reward.type || 'custom',
              amount: reward.amount || 0
            });
          }
          return state;
        },
        redeemReward: async (profileId, rewardId) => {
          if (!state) state = defaultState;
          const p = state.profiles.find(prof => prof.id === profileId);
          if (p && p.rewards) {
            const reward = p.rewards.find(r => r.id === rewardId);
            if (reward && (p.stars || 0) >= reward.cost) {
              p.stars -= reward.cost;
              if (reward.type === 'screen_time' && reward.amount) {
                p.rules.screenTimeLimit += reward.amount;
              }
              if (!p.messages) p.messages = [];
              p.messages.unshift({
                id: 'm_' + Date.now(),
                sender: 'child',
                text: `⭐ I redeemed '${reward.title}' for ${reward.cost} stars!`,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                read: false
              });
            }
          }
          return state;
        },
        sendChatMessage: async (profileId, sender, text) => {
          if (!state) state = defaultState;
          const p = state.profiles.find(prof => prof.id === profileId);
          if (p) {
            if (!p.messages) p.messages = [];
            p.messages.unshift({
              id: 'msg_' + Date.now(),
              sender: sender || 'child',
              text: text,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              read: false
            });
          }
          return state;
        },
        addCreator: async (profileId, creator) => {
          if (state && state.profiles) {
            const p = state.profiles.find(prof => prof.id === profileId);
            if (p) {
              if (!p.trustedCreators) p.trustedCreators = [];
              if (!p.trustedCreators.some(c => c.name.toLowerCase() === creator.name.toLowerCase())) {
                p.trustedCreators.push(creator);
              }
            }
          }
          return state;
        },
        removeCreator: async (profileId, creatorName) => {
          if (state && state.profiles) {
            const p = state.profiles.find(prof => prof.id === profileId);
            if (p && p.trustedCreators) {
              p.trustedCreators = p.trustedCreators.filter(c => c.name.toLowerCase() !== creatorName.toLowerCase());
            }
          }
          return state;
        },
        unblockCreator: async (profileId, creatorName) => {
          if (state && state.profiles) {
            const p = state.profiles.find(prof => prof.id === profileId);
            if (p && p.blockedCreators) {
              p.blockedCreators = p.blockedCreators.filter(c => c.toLowerCase() !== creatorName.toLowerCase());
            }
          }
          return state;
        },
        addKeyword: async (profileId, keyword) => {
          if (state && state.profiles) {
            const p = state.profiles.find(prof => prof.id === profileId);
            if (p) {
              if (!p.blockedKeywords) p.blockedKeywords = [];
              if (!p.blockedKeywords.includes(keyword.toLowerCase())) p.blockedKeywords.push(keyword.toLowerCase());
            }
          }
          return state;
        },
        removeKeyword: async (profileId, keyword) => {
          if (state && state.profiles) {
            const p = state.profiles.find(prof => prof.id === profileId);
            if (p && p.blockedKeywords) {
              p.blockedKeywords = p.blockedKeywords.filter(k => k.toLowerCase() !== keyword.toLowerCase());
            }
          }
          return state;
        },
        addProfile: async (profileData) => {
          if (!state) state = defaultState;
          if (state && state.profiles) {
            const newP = {
              id: 'profile_' + Date.now(),
              name: profileData.name,
              age: profileData.age,
              grade: profileData.grade || '',
              deviceName: profileData.deviceName || 'Tablet',
              avatarSeed: profileData.avatarSeed || profileData.name,
              childPin: '0000',
              stars: 0,
              screenTimeToday: 0,
              blockedAttemptsCount: 0,
              activePolicy: 'all-educational',
              onlyEdu: true,
              hideEntertain: true,
              ageGroup: profileData.ageGroup || '6-8',
              trustedCreators: [],
              blockedCreators: [],
              blockedKeywords: ['violence', 'horror'],
              pendingRequests: [],
              tasks: [],
              badges: [],
              rewards: [],
              messages: [],
              categories: { math: true, science: true, coding: true, english: true, arts: true, history: true, general: true },
              rules: { screenTimeLimit: profileData.dailyLimit || 60, downtime: { enabled: true, start: '20:00', end: '07:00' } }
            };
            state.profiles.push(newP);
          }
          return state;
        },
        editProfile: async (profileData) => {
          if (state && state.profiles) {
            const p = state.profiles.find(prof => prof.id === profileData.id);
            if (p) {
              p.name = profileData.name;
              p.age = profileData.age;
              if (profileData.dailyLimit) p.rules.screenTimeLimit = profileData.dailyLimit;
            }
          }
          return state;
        },
        deleteProfile: async (profileId) => {
          if (state && state.profiles) {
            state.profiles = state.profiles.filter(prof => prof.id !== profileId);
          }
          return state;
        },
        submitUnlockRequest: async () => state,
        addActivity: async (profileId, activity) => {
          if (state && state.profiles) {
            const p = state.profiles.find(prof => prof.id === profileId);
            if (p) {
              if (activity.durationSecs) {
                p.screenTimeSeconds = (p.screenTimeSeconds || (p.screenTimeToday * 60)) + activity.durationSecs;
                p.screenTimeToday = Math.floor(p.screenTimeSeconds / 60);
              } else if (activity.durationMins) {
                p.screenTimeToday += activity.durationMins;
                p.screenTimeSeconds = p.screenTimeToday * 60;
              }
              if (activity.status === 'Blocked') {
                p.blockedAttemptsCount = (p.blockedAttemptsCount || 0) + 1;
              }
              if (activity.type && activity.details) {
                if (!p.activityLog) p.activityLog = [];
                p.activityLog.unshift({
                  id: 'act-' + Date.now(),
                  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  type: activity.type,
                  details: activity.details,
                  category: activity.category || 'System',
                  status: activity.status || 'Allowed',
                  timestamp: new Date().toISOString()
                });
              }
            }
          }
          return state;
        },
        emergencyAction: async () => state,
        onStateUpdated: (callback) => {},
        addCustomVideo: async (profileId, video) => {
          let videoId = '';
          const url = video.videoUrl || video.url || '';
          const match = url.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/);
          if (match && match[2].length === 11) videoId = match[2];
          const embedUrl = videoId ? `https://www.youtube.com/embed/${videoId}` : url;
          const thumbnail = videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=400&q=80';

          const formatted = {
            id: 'v_' + Date.now(),
            title: video.title || 'Custom Video',
            creator: video.creator || 'Creator',
            channelUrl: video.channelUrl || '',
            category: video.category || 'Science',
            ageGroup: video.ageGroup || '6-8',
            duration: video.duration || '08:00',
            thumbnail: thumbnail,
            url: url || embedUrl,
            embedUrl: embedUrl
          };

          fallbackVideos.unshift(formatted);
          if (state && state.profiles) {
            const p = state.profiles.find(prof => prof.id === profileId);
            if (p) {
              if (!p.trustedCreators) p.trustedCreators = [];
              if (!p.trustedCreators.some(c => c.name.toLowerCase() === formatted.creator.toLowerCase())) {
                p.trustedCreators.push({ name: formatted.creator, category: formatted.category, videosCount: 1, channelUrl: formatted.channelUrl });
              }
            }
          }
          return state;
        },
        resolveRequest: async () => state
      };
    }

    // Load state and mock videos from main process or API
    state = await window.electronAPI.getState();
    mockVideos = await window.electronAPI.getMockVideos();
    
    // Listen for live broadcast state updates from main process or other windows
    if (window.electronAPI && window.electronAPI.onStateUpdated) {
      window.electronAPI.onStateUpdated((newState) => {
        state = newState;
        if (typeof activeChildPreviewProfile !== 'undefined' && activeChildPreviewProfile) {
          const updated = state.profiles.find(p => p.id === activeChildPreviewProfile.id);
          if (updated) activeChildPreviewProfile = updated;
        }
        renderApp();
      });
    }

    // Background live sync timer for real-time activity log and screen time updates on parent dashboard
    if (liveDashboardRefreshInterval) clearInterval(liveDashboardRefreshInterval);
    liveDashboardRefreshInterval = setInterval(async () => {
      const authContainer = document.getElementById('auth-container');
      if (authContainer && !authContainer.classList.contains('hidden')) return;
      if (window.electronAPI && window.electronAPI.getState) {
        const freshState = await window.electronAPI.getState();
        if (freshState) {
          state = freshState;
          if (typeof activeChildPreviewProfile !== 'undefined' && activeChildPreviewProfile) {
            const updated = state.profiles.find(p => p.id === activeChildPreviewProfile.id);
            if (updated) activeChildPreviewProfile = updated;
          }
          renderApp();
        }
      }
    }, 2500);

    window.addEventListener('beforeunload', () => {
      if (typeof activeChildPreviewProfile !== 'undefined' && activeChildPreviewProfile && pendingUnsyncedSeconds > 0) {
        flushUnsyncedChildTime(activeChildPreviewProfile.id);
      }
    });

    // Bind global layout listeners
    bindGlobalListeners();
    
    // Populate profile dropdown list in signup page if any
    populateSignupChildProfiles();
    populateChildPinProfiles();
    
    // Bind auth view listeners
    bindAuthListeners();

    // Check active session using Supabase AuthApp
    if (window.AuthApp) {
      const activeSessionData = await window.AuthApp.checkSession();
      if (activeSessionData && activeSessionData.user) {
        state.currentUser = {
          id: activeSessionData.user.id,
          name: activeSessionData.profile ? activeSessionData.profile.name : (activeSessionData.user.user_metadata?.full_name || activeSessionData.user.email.split('@')[0]),
          email: activeSessionData.user.email,
          role: activeSessionData.profile ? activeSessionData.profile.role : 'parent'
        };
        await saveState();
      }
    }

    const urlParams = new URLSearchParams(window.location.search);
    const forceSelectPortal = urlParams.has('selectPortal') || urlParams.has('select-portal') || urlParams.get('portal') === 'select';

    if (forceSelectPortal) {
      document.getElementById('auth-container').classList.remove('hidden');
      document.querySelector('.dashboard-container').classList.add('hidden');
      showAuthView('role');
    } else if (state && state.currentUser) {
      if (state.currentUser.role === 'parent') {
        document.getElementById('auth-container').classList.add('hidden');
        document.querySelector('.dashboard-container').classList.remove('hidden');
        switchTab(activeTab);
      } else {
        // Child user
        document.getElementById('auth-container').classList.add('hidden');
        document.querySelector('.dashboard-container').classList.add('hidden');
        
        // Find child profile
        const childProfile = state.profiles.find(p => p.id === state.currentUser.profileId) || state.profiles[0];
        activeChildPreviewProfile = childProfile;
        
        // Open child view standalone
        openChildPreview(true); // true = standalone mode
      }
    } else {
      // No active session, show role selection screen
      document.getElementById('auth-container').classList.remove('hidden');
      document.querySelector('.dashboard-container').classList.add('hidden');
      showAuthView('role');
    }
  } catch (error) {
    console.error("Initialization error:", error);
  }
}

function showPortalLanding() {
  const dashboard = document.querySelector('.dashboard-container');
  if (dashboard) dashboard.classList.add('hidden');

  const childModal = document.getElementById('childViewModal');
  if (childModal) childModal.classList.add('hidden');

  document.body.classList.remove('standalone-child-mode');

  const authContainer = document.getElementById('auth-container');
  if (authContainer) authContainer.classList.remove('hidden');

  showAuthView('role');
}
window.showPortalLanding = showPortalLanding;

// Global UI bindings
function bindGlobalListeners() {
  // Global Event Delegation for Logout triggers
  document.addEventListener('click', async (e) => {
    const logoutBtn = e.target.closest('#parentLogoutBtn') || e.target.closest('#childSignOutBtn') || e.target.closest('.logout-trigger');
    if (logoutBtn) {
      e.preventDefault();
      e.stopPropagation();
      console.log("Logout triggered via global delegation listener.");
      await handleLogOut();
    }
  });

  // Sidebar tab navigation
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      const tab = item.getAttribute('data-tab');
      if (tab) {
        e.preventDefault();
        switchTab(tab);
      }
    });
  });

  // Sidebar profile dropdown toggle
  const currentProfileBtn = document.getElementById('currentProfileBtn');
  const profileDropdown = document.getElementById('profileDropdown');
  currentProfileBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    profileDropdown.classList.toggle('open');
  });

  // Close dropdown on outside click
  document.addEventListener('click', () => {
    profileDropdown.classList.remove('open');
  });

  // Sidebar "Add Child Profile" button
  document.getElementById('sidebarAddProfileBtn').addEventListener('click', () => {
    showProfileModal('create');
  });

  // Toast close button
  document.getElementById('toastCloseBtn').addEventListener('click', hideToast);

  // Profile modal action buttons
  document.getElementById('cancelProfileFormBtn').addEventListener('click', hideProfileModal);
  document.getElementById('closeProfileModalBtn').addEventListener('click', hideProfileModal);
  document.getElementById('saveProfileFormBtn').addEventListener('click', handleProfileFormSubmit);

  // Creator Whitelist modal buttons
  document.getElementById('closeAddCreatorBtn').addEventListener('click', () => toggleModal('addCreatorModal', false));
  document.getElementById('cancelAddCreatorBtn').addEventListener('click', () => toggleModal('addCreatorModal', false));
  document.getElementById('saveNewCreatorBtn').addEventListener('click', handleAddCreatorSubmit);

  // Content Control save and resets
  const saveContentBtn = document.getElementById('saveChangesMainBtn');
  const saveContentTopBtn = document.getElementById('saveChangesTopBtn');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  const applyAllProfilesBtn = document.getElementById('applyAllProfilesBtn');

  if (saveContentBtn) saveContentBtn.addEventListener('click', saveContentControlRules);
  if (saveContentTopBtn) saveContentTopBtn.addEventListener('click', saveContentControlRules);
  if (resetFiltersBtn) resetFiltersBtn.addEventListener('click', resetContentFilters);
  if (applyAllProfilesBtn) applyAllProfilesBtn.addEventListener('click', applyRulesToAllProfiles);

  // Screen time settings save
  document.getElementById('saveScreenTimeBtn').addEventListener('click', saveScreenTimeRules);

  // General settings save
  document.getElementById('saveGeneralSettingsBtn').addEventListener('click', saveGeneralSettings);

  // Whitelist creator filter
  document.getElementById('creatorSearchInput').addEventListener('input', renderTrustedCreators);

  // Quick Whitelist add from dashboard or content page
  document.getElementById('addCreatorBtn').addEventListener('click', () => {
    // Clear modal fields
    document.getElementById('newCreatorName').value = '';
    document.getElementById('newCreatorCategory').value = 'Science';
    document.getElementById('newCreatorChannelUrl').value = '';
    document.getElementById('newCreatorVideos').value = '12';
    toggleModal('addCreatorModal', true);
  });

  // Add Custom Video Material bindings
  const addVideoBtn = document.getElementById('addVideoMaterialBtn');
  if (addVideoBtn) {
    addVideoBtn.addEventListener('click', () => {
      // Clear fields
      document.getElementById('newVideoTitle').value = '';
      document.getElementById('newVideoUrl').value = '';
      document.getElementById('newVideoCreator').value = '';
      document.getElementById('newVideoChannelUrl').value = '';
      document.getElementById('newVideoCategory').value = 'Science';
      document.getElementById('newVideoAgeGroup').value = '6-8';
      document.getElementById('newVideoDuration').value = '05:00';
      toggleModal('addVideoModal', true);
    });
  }

  const closeAddVideoBtn = document.getElementById('closeAddVideoBtn');
  if (closeAddVideoBtn) {
    closeAddVideoBtn.addEventListener('click', () => toggleModal('addVideoModal', false));
  }

  const cancelAddVideoBtn = document.getElementById('cancelAddVideoBtn');
  if (cancelAddVideoBtn) {
    cancelAddVideoBtn.addEventListener('click', () => toggleModal('addVideoModal', false));
  }

  const saveNewVideoBtn = document.getElementById('saveNewVideoBtn');
  if (saveNewVideoBtn) {
    saveNewVideoBtn.addEventListener('click', handleAddVideoSubmit);
  }

  // Approved Web Apps Modal Bindings (With Globe Icon)
  const openAppModalBtn = document.getElementById('openAddAppModalBtn');
  const openAppModalBtn2 = document.getElementById('openAddAppModalBtn2');
  if (openAppModalBtn) openAppModalBtn.addEventListener('click', () => toggleModal('addAppModal', true));
  if (openAppModalBtn2) openAppModalBtn2.addEventListener('click', () => toggleModal('addAppModal', true));
  
  const closeAddAppModalBtn = document.getElementById('closeAddAppModalBtn');
  const cancelAddAppModalBtn = document.getElementById('cancelAddAppModalBtn');
  if (closeAddAppModalBtn) closeAddAppModalBtn.addEventListener('click', () => toggleModal('addAppModal', false));
  if (cancelAddAppModalBtn) cancelAddAppModalBtn.addEventListener('click', () => toggleModal('addAppModal', false));
  
  const saveNewAppBtn = document.getElementById('saveNewAppBtn');
  if (saveNewAppBtn) saveNewAppBtn.addEventListener('click', handleAddAppSubmit);

  // Add Task Modal Bindings
  const openTaskModalBtn = document.getElementById('openAddTaskModalBtn');
  const openTaskModalBtn2 = document.getElementById('openAddTaskModalBtn2');
  if (openTaskModalBtn) openTaskModalBtn.addEventListener('click', () => toggleModal('addTaskModal', true));
  if (openTaskModalBtn2) openTaskModalBtn2.addEventListener('click', () => toggleModal('addTaskModal', true));
  
  const closeAddTaskModalBtn = document.getElementById('closeAddTaskModalBtn');
  const cancelAddTaskModalBtn = document.getElementById('cancelAddTaskModalBtn');
  if (closeAddTaskModalBtn) closeAddTaskModalBtn.addEventListener('click', () => toggleModal('addTaskModal', false));
  if (cancelAddTaskModalBtn) cancelAddTaskModalBtn.addEventListener('click', () => toggleModal('addTaskModal', false));
  
  const saveNewTaskBtn = document.getElementById('saveNewTaskBtn');
  if (saveNewTaskBtn) saveNewTaskBtn.addEventListener('click', handleAddTaskSubmit);

  // Add Reward Modal Bindings
  const openRewardModalBtn = document.getElementById('openAddRewardModalBtn');
  const openRewardModalBtn2 = document.getElementById('openAddRewardModalBtn2');
  if (openRewardModalBtn) openRewardModalBtn.addEventListener('click', () => toggleModal('addRewardModal', true));
  if (openRewardModalBtn2) openRewardModalBtn2.addEventListener('click', () => toggleModal('addRewardModal', true));
  
  const closeAddRewardModalBtn = document.getElementById('closeAddRewardModalBtn');
  const cancelAddRewardModalBtn = document.getElementById('cancelAddRewardModalBtn');
  if (closeAddRewardModalBtn) closeAddRewardModalBtn.addEventListener('click', () => toggleModal('addRewardModal', false));
  if (cancelAddRewardModalBtn) cancelAddRewardModalBtn.addEventListener('click', () => toggleModal('addRewardModal', false));
  
  const saveNewRewardBtn = document.getElementById('saveNewRewardBtn');
  if (saveNewRewardBtn) saveNewRewardBtn.addEventListener('click', handleAddRewardSubmit);

  // Parent Quick Actions in Messaging Pane
  const parentQuickGrant15Btn = document.getElementById('parentQuickGrant15Btn');
  if (parentQuickGrant15Btn) {
    parentQuickGrant15Btn.addEventListener('click', () => {
      handleEmergency('add-time', 15);
      sendParentQuickNote('⏰ Granted +15 minutes extra screen time!');
    });
  }

  const parentQuickAwardStarBtn = document.getElementById('parentQuickAwardStarBtn');
  if (parentQuickAwardStarBtn) {
    parentQuickAwardStarBtn.addEventListener('click', async () => {
      const profile = getActiveProfile();
      if (profile) {
        profile.stars = (profile.stars || 0) + 50;
        await saveState();
        sendParentQuickNote('⭐ Awarded +50 Bonus Stars! Great effort!');
      }
    });
  }

  // Child Challenge Modal close
  const closeChallengeModalBtn = document.getElementById('closeChallengeModalBtn');
  if (closeChallengeModalBtn) closeChallengeModalBtn.addEventListener('click', () => toggleModal('childTaskChallengeModal', false));

  // Save General Settings & Child PIN buttons
  const saveGeneralSettingsBtn = document.getElementById('saveGeneralSettingsBtn');
  if (saveGeneralSettingsBtn) saveGeneralSettingsBtn.addEventListener('click', saveGeneralSettings);

  const saveOpenAiBtn = document.getElementById('saveOpenAiSettingsBtn');
  if (saveOpenAiBtn) {
    saveOpenAiBtn.addEventListener('click', async () => {
      const keyInput = document.getElementById('parentOpenAiApiKey');
      const key = keyInput ? keyInput.value.trim() : '';
      if (!state) state = {};
      state.openAiKey = key;
      await saveState();
      showToast("OpenAI API Key Saved! 🔑", key ? "ChatGPT API connected for children." : "Cleared OpenAI API key.");
      renderChatGptMessages();
    });
  }

  const updateChildPinBtn = document.getElementById('updateChildPinBtn');
  if (updateChildPinBtn) updateChildPinBtn.addEventListener('click', saveGeneralSettings);

  // Emergency overrides
  document.getElementById('emergencyAdd15Btn').addEventListener('click', () => handleEmergency('add-time', 15));
  document.getElementById('emergencyBlockAllBtn').addEventListener('click', () => handleEmergency('lock-all'));
  document.getElementById('emergencyUnlockAllBtn').addEventListener('click', () => handleEmergency('unlock-all'));
  
  // Dashboard Lock Button (mirrors emergency lock/unlock)
  const dashboardLockBtn = document.getElementById('dashboardLockBtn');
  dashboardLockBtn.addEventListener('click', () => {
    if (state.isLocked) {
      handleEmergency('unlock-all');
    } else {
      handleEmergency('lock-all');
    }
  });

  // Preview child buttons
  document.getElementById('dashboardPreviewChildBtn').addEventListener('click', openChildPreview);
  
  const standaloneChildBtn = document.getElementById('dashboardStandaloneChildBtn');
  if (standaloneChildBtn) {
    standaloneChildBtn.addEventListener('click', () => {
      window.electronAPI.openChildWindow();
    });
  }
  document.getElementById('previewChildViewBtn').addEventListener('click', openChildPreview);
  document.getElementById('closeChildPreviewBtn').addEventListener('click', closeChildPreview);
  document.getElementById('closeChildPreviewFooterBtn').addEventListener('click', closeChildPreview);

  // Add keyword trigger
  document.getElementById('addKeywordBtn').addEventListener('click', handleAddKeyword);
  document.getElementById('keywordInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleAddKeyword();
  });

  // Child Preview search trigger
  document.getElementById('childPreviewSearchInput').addEventListener('input', handleChildSearch);

  // Child Preview player back button
  document.getElementById('childPreviewPlayerBackBtn').addEventListener('click', stopChildVideoPlayer);
  document.getElementById('childPreviewPlayerPlayBtn').addEventListener('click', toggleChildPlayback);
  document.getElementById('childPreviewRequestUnlockBtn').addEventListener('click', handleRequestUnlockSubmit);

  // Activity Log Table Filters
  document.querySelectorAll('#activityLogFilters button').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#activityLogFilters button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderActivityLogTable(btn.getAttribute('data-filter'));
    });
  });

  // Export report
  document.getElementById('exportReportBtn').addEventListener('click', () => {
    showToast("Report Exported!", "Your activity report has been exported as a PDF to the desktop.");
  });

  // Video request approval modal
  document.getElementById('closePreviewBtn').addEventListener('click', () => {
    document.getElementById('parentPreviewPlayerContainer').innerHTML = '';
    toggleModal('previewModal', false);
  });

  // Quick Restrictions Toggles on Dashboard
  document.getElementById('dashQuickEduToggle').addEventListener('change', async (e) => {
    const profile = getActiveProfile();
    if (profile) {
      profile.onlyEdu = e.target.checked;
      state = await window.electronAPI.saveState(state);
      showToast("Educational Filter Updated", `Strict Educational Filter is now ${profile.onlyEdu ? 'Enabled' : 'Disabled'}`);
      renderApp();
    }
  });

  document.getElementById('dashQuickSearchBlock').addEventListener('change', async (e) => {
    const profile = getActiveProfile();
    if (profile) {
      profile.hideEntertain = e.target.checked;
      state = await window.electronAPI.saveState(state);
      showToast("Entertainment Blocks Updated", `Blocking non-educational searches is now ${profile.hideEntertain ? 'Enabled' : 'Disabled'}`);
      renderApp();
    }
  });

  // In-App Browser Control bindings
  const webview = document.getElementById('inAppWebview');
  const browserBackBtn = document.getElementById('browserBackBtn');
  const browserForwardBtn = document.getElementById('browserForwardBtn');
  const browserReloadBtn = document.getElementById('browserReloadBtn');
  const browserHomeBtn = document.getElementById('browserHomeBtn');
  const browserHelpBtn = document.getElementById('browserHelpBtn');
  const browserUrlInput = document.getElementById('browserUrlInput');
  const browserExternalBtn = document.getElementById('browserExternalBtn');
  const closeBrowserBtn = document.getElementById('closeBrowserBtn');

  if (browserBackBtn && webview) {
    browserBackBtn.addEventListener('click', () => {
      try {
        if (webview.canGoBack && webview.canGoBack()) {
          webview.goBack();
        } else {
          webview.src = 'about:blank';
          toggleModal('inAppBrowserModal', false);
        }
      } catch (err) {
        console.error(err);
        webview.src = 'about:blank';
        toggleModal('inAppBrowserModal', false);
      }
    });
  }

  if (browserForwardBtn && webview) {
    browserForwardBtn.addEventListener('click', () => {
      try {
        if (webview.canGoForward()) webview.goForward();
      } catch (err) {
        console.error(err);
      }
    });
  }

  if (browserReloadBtn && webview) {
    browserReloadBtn.addEventListener('click', () => {
      try {
        webview.reload();
      } catch (err) {
        console.error(err);
      }
    });
  }

  if (browserHomeBtn && webview) {
    browserHomeBtn.addEventListener('click', () => {
      try {
        webview.src = "https://www.youtube.com/kids/";
      } catch (err) {
        console.error(err);
      }
    });
  }

  if (browserHelpBtn && webview) {
    browserHelpBtn.addEventListener('click', () => {
      try {
        webview.src = "https://support.google.com/youtubekids/answer/6130573";
      } catch (err) {
        console.error(err);
      }
    });
  }

  if (browserUrlInput && webview) {
    browserUrlInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        let url = browserUrlInput.value.trim();
        if (url) {
          if (!/^https?:\/\//i.test(url)) {
            url = 'https://' + url;
          }
          webview.src = url;
        }
      }
    });
    browserUrlInput.addEventListener('focus', () => {
      browserUrlInput.select();
    });
  }

  if (browserExternalBtn && webview) {
    browserExternalBtn.addEventListener('click', () => {
      try {
        const currentUrl = webview.getURL();
        if (currentUrl && currentUrl !== 'about:blank') {
          window.electronAPI.openExternal(currentUrl);
        }
      } catch (err) {
        console.error(err);
      }
    });
  }

  if (closeBrowserBtn && webview) {
    closeBrowserBtn.addEventListener('click', () => {
      try {
        webview.src = 'about:blank';
      } catch (err) {
        console.error(err);
      }
      toggleModal('inAppBrowserModal', false);
    });
  }

  if (webview) {
    webview.addEventListener('did-start-loading', () => {
      if (browserUrlInput) browserUrlInput.value = 'Loading page...';
    });
    webview.addEventListener('did-stop-loading', () => {
      try {
        if (browserUrlInput) browserUrlInput.value = webview.getURL();
      } catch (err) {
        console.error(err);
      }
    });
  }
}

// Tab Switching logic
function switchTab(tabId) {
  activeTab = tabId;
  
  // Update sidebar active link
  document.querySelectorAll('.nav-item').forEach(item => {
    if (item.getAttribute('data-tab') === tabId) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // Toggle visible pane
  document.querySelectorAll('.tab-pane').forEach(pane => {
    if (pane.id === `pane-${tabId}`) {
      pane.classList.remove('hidden');
    } else {
      pane.classList.add('hidden');
    }
  });

  // Call page-specific renders
  if (state) {
    renderApp();
  }
}

// Helpers for active profiles
function getActiveProfile() {
  if (!state || !state.profiles) return null;
  return state.profiles.find(p => p.id === state.selectedProfileId) || state.profiles[0];
}

// Save active profile changes back to backend
async function saveState() {
  state = await window.electronAPI.saveState(state);
}

// General Modal Toggler
function toggleModal(modalId, show) {
  const modal = document.getElementById(modalId);
  if (show) {
    modal.classList.remove('hidden');
  } else {
    modal.classList.add('hidden');
  }
}

// Success Toast Notification
let toastTimeout = null;
function showToast(title, message) {
  const toast = document.getElementById('successToast');
  toast.querySelector('h5').innerText = title;
  toast.querySelector('p').innerText = message;
  toast.classList.remove('hidden');

  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(hideToast, 4000);
}

function hideToast() {
  const toast = document.getElementById('successToast');
  toast.classList.add('hidden');
}

// RENDERING PIPELINE
function renderApp() {
  const profile = getActiveProfile();
  
  // Render layout shell elements (profile dropdown list, active display etc.)
  renderLayoutShell();

  if (!profile) return;

  // Insert child names dynamically into markup containers
  document.querySelectorAll('.child-name-insert').forEach(el => {
    el.innerText = profile.name;
  });

  // Page-specific renders
  if (activeTab === 'dashboard') {
    renderDashboard(profile);
  } else if (activeTab === 'profiles') {
    renderProfiles();
  } else if (activeTab === 'content-control') {
    renderContentControl(profile);
  } else if (activeTab === 'apps-tasks') {
    renderAppsAndTasks(profile);
  } else if (activeTab === 'messaging') {
    renderMessaging(profile);
  } else if (activeTab === 'screen-time') {
    renderScreenTime(profile);
  } else if (activeTab === 'activity-reports') {
    renderActivityReports(profile);
  } else if (activeTab === 'settings') {
    renderSettings();
  }

  // Tell Lucide to process new tags and convert them into beautiful SVG icons
  lucide.createIcons();
}

function renderLayoutShell() {
  const profile = getActiveProfile();
  
  // Update Active profile top bar displays
  if (profile) {
    document.getElementById('currentProfileName').innerText = profile.name;
    document.getElementById('currentProfileAge').innerText = `Age ${profile.age}`;
    document.getElementById('currentProfileAvatar').src = `https://api.dicebear.com/7.x/adventurer/svg?seed=${profile.avatarSeed || profile.name}`;
    
    // Pending notification badge in sidebar
    const badge = document.getElementById('pendingApprovalsBadge');
    if (profile.pendingRequests && profile.pendingRequests.length > 0) {
      badge.innerText = profile.pendingRequests.length;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  // Populate active profile selector menu
  const profileMenu = document.getElementById('profileMenu');
  
  // Remove existing options, keeping "Add Child Profile" button
  const options = profileMenu.querySelectorAll('.profile-option');
  options.forEach(opt => opt.remove());

  if (state && state.profiles) {
    state.profiles.forEach(p => {
      const option = document.createElement('div');
      option.className = 'profile-option';
      option.innerHTML = `
        <img src="https://api.dicebear.com/7.x/adventurer/svg?seed=${p.avatarSeed || p.name}" alt="${p.name}">
        <div class="profile-info">
          <span class="profile-name">${p.name}</span>
          <span class="profile-age">Age ${p.age}</span>
        </div>
      `;
      option.addEventListener('click', async () => {
        state.selectedProfileId = p.id;
        await saveState();
        renderApp();
      });
      // Insert option before the "Add profile" button
      profileMenu.insertBefore(option, document.getElementById('sidebarAddProfileBtn'));
    });
  }

  // Header lock icons state
  const dashboardLockBtn = document.getElementById('dashboardLockBtn');
  if (state.isLocked) {
    dashboardLockBtn.className = 'btn btn-success-light btn-icon';
    dashboardLockBtn.innerHTML = `<i data-lucide="unlock"></i> <span>Unlock Device</span>`;
  } else {
    dashboardLockBtn.className = 'btn btn-danger-light btn-icon';
    dashboardLockBtn.innerHTML = `<i data-lucide="lock"></i> <span>Lock Device</span>`;
  }
}

// Time & Favicon Formatting Helpers
function formatDigitalCountdown(totalSecs) {
  const secs = Math.max(0, Math.floor(totalSecs || 0));
  const hrs = Math.floor(secs / 3600);
  const mins = Math.floor((secs % 3600) / 60);
  const remSecs = secs % 60;
  const pad = (n) => String(n).padStart(2, '0');

  if (hrs > 0) {
    return `${hrs}:${pad(mins)}:${pad(remSecs)}`;
  }
  return `${pad(mins)}:${pad(remSecs)}`;
}

function getFaviconUrl(url, icon = '') {
  if (icon && (icon.startsWith('http://') || icon.startsWith('https://') || icon.startsWith('data:'))) {
    return icon;
  }
  if (!url) return 'https://www.google.com/s2/favicons?domain=google.com&sz=128';
  try {
    let cleanUrl = url.trim();
    if (!/^https?:\/\//i.test(cleanUrl)) cleanUrl = 'https://' + cleanUrl;
    const domain = new URL(cleanUrl).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
  } catch (e) {
    return 'https://www.google.com/s2/favicons?domain=google.com&sz=128';
  }
}

function formatScreenTime(totalSecs, showSeconds = true) {
  const secs = Math.max(0, Math.floor(totalSecs || 0));
  const hrs = Math.floor(secs / 3600);
  const mins = Math.floor((secs % 3600) / 60);
  const remSecs = secs % 60;

  if (hrs > 0) {
    if (showSeconds && remSecs > 0) {
      return `${hrs}h ${mins}m ${remSecs}s`;
    }
    return `${hrs}h ${mins > 0 ? `${mins}m` : '0m'}`;
  }

  if (mins > 0) {
    if (showSeconds && remSecs > 0) {
      return `${mins}m ${remSecs}s`;
    }
    return `${mins}m`;
  }

  if (secs > 0) {
    return `${secs}s`;
  }

  return '0m';
}

function formatScreenTimeLimit(limitMinutes) {
  const mins = Math.max(0, Math.floor(limitMinutes || 0));
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hrs > 0) {
    return remMins > 0 ? `${hrs}h ${remMins}m` : `${hrs}h`;
  }
  return `${mins}m`;
}

// 1. DASHBOARD PAGE RENDER
function renderDashboard(profile) {
  // Screen time metric card
  const limit = profile.rules.screenTimeLimit;
  const usedSecs = profile.screenTimeSeconds !== undefined ? profile.screenTimeSeconds : (profile.screenTimeToday * 60);
  const remainingSecs = Math.max(0, (limit * 60) - usedSecs);
  
  const formattedUsed = formatScreenTime(usedSecs, true);
  const formattedLimit = formatScreenTimeLimit(limit);
  const formattedRemaining = formatScreenTime(remainingSecs, true);
  
  // Clean display format without the words "used" or "limit"
  document.getElementById('dashScreenTimeVal').innerText = `${formattedUsed} / ${formattedLimit}`;
  
  const widthPercent = Math.min(100, (usedSecs / (limit * 60)) * 100);
  document.getElementById('dashScreenTimeProgress').style.width = `${widthPercent}%`;

  // Dynamic subtext for remaining screen time without the word limit
  const subtextEl = document.getElementById('dashScreenTimeSubtext');
  if (state.isLocked) {
    subtextEl.innerText = "Devices Locked by Parent Override";
  } else if (usedSecs >= limit * 60) {
    subtextEl.innerText = "Daily limit reached!";
  } else {
    subtextEl.innerText = `${formattedRemaining} remaining today`;
  }

  // Pending counts
  const pendingCount = profile.pendingRequests ? profile.pendingRequests.length : 0;
  document.getElementById('dashPendingVal').innerText = pendingCount;
  
  const pendingLink = document.getElementById('dashPendingLink');
  pendingLink.onclick = () => switchTab('content-control');

  // Blocked attempts
  document.getElementById('dashBlockedVal').innerText = profile.blockedAttemptsCount || 0;

  // Active Policy Text
  const policyMap = {
    'only-approved': 'Whitelist Only',
    'all-educational': 'Educational Filter',
    'playlists-only': 'Playlists Only',
    'manual-approval': 'Manual Approval'
  };
  document.getElementById('dashPolicyVal').innerText = policyMap[profile.activePolicy] || 'Filtered';
  
  const policyLink = document.getElementById('dashPolicyLink');
  policyLink.onclick = () => switchTab('content-control');

  // Quick toggles checkbox states
  document.getElementById('dashQuickEduToggle').checked = profile.onlyEdu !== false;
  document.getElementById('dashQuickSearchBlock').checked = profile.hideEntertain !== false;

  // Render recent activity timeline
  const timeline = document.getElementById('dashboardActivityTimeline');
  timeline.innerHTML = '';
  
  // Show only top 5 activities
  const recentLogs = profile.activityLog ? profile.activityLog.slice(0, 5) : [];
  
  if (recentLogs.length === 0) {
    timeline.innerHTML = '<div style="text-align: center; color: var(--color-text-muted); font-size: 13px; padding: 20px 0;">No activities logged yet today.</div>';
  } else {
    recentLogs.forEach(log => {
      const item = document.createElement('div');
      item.className = 'timeline-item';
      
      let dotClass = 'system';
      if (log.type === 'video') dotClass = 'watch';
      if (log.type === 'search') dotClass = 'search';
      if (log.type === 'block') dotClass = 'block';
      if (log.type === 'request') dotClass = 'request';

      item.innerHTML = `
        <div class="timeline-dot ${dotClass}"></div>
        <div class="timeline-content">
          <span class="timeline-time">${log.time}</span>
          <p class="timeline-text">${log.details}</p>
        </div>
      `;
      timeline.appendChild(item);
    });
  }

  // Render Devices list card
  const deviceList = document.getElementById('dashboardDeviceList');
  deviceList.innerHTML = '';
  
  const isOnline = !state.isLocked && (usage < limit);
  const statusClass = isOnline ? 'online' : 'offline';
  const statusText = isOnline ? 'Active Now' : (state.isLocked ? 'Locked' : 'Off Limit');
  const statusIcon = profile.deviceName.toLowerCase().includes('ipad') || profile.deviceName.toLowerCase().includes('tablet') ? 'tablet' : 'laptop';

  const deviceHTML = `
    <div class="device-item">
      <div class="device-icon-box">
        <i data-lucide="${statusIcon}"></i>
      </div>
      <div class="device-details">
        <span class="device-name">${profile.deviceName}</span>
        <div class="device-status ${statusClass}">
          <span class="status-dot"></span>
          <span>${statusText}</span>
        </div>
      </div>
    </div>
  `;
  deviceList.innerHTML = deviceHTML;
}

// 2. CHILD PROFILES PAGE RENDER
function renderProfiles() {
  const grid = document.getElementById('childProfilesGrid');
  grid.innerHTML = '';

  if (!state || !state.profiles) return;

  state.profiles.forEach(p => {
    const card = document.createElement('div');
    const isActive = p.id === state.selectedProfileId;
    card.className = `child-profile-card ${isActive ? 'active-card' : ''}`;
    
    let activePillHTML = isActive ? '<span class="active-pill">Active</span>' : '';
    const usedSecs = p.screenTimeSeconds !== undefined ? p.screenTimeSeconds : (p.screenTimeToday * 60);
    const formattedUsage = formatScreenTime(usedSecs, true);
    
    card.innerHTML = `
      ${activePillHTML}
      <img src="https://api.dicebear.com/7.x/adventurer/svg?seed=${p.avatarSeed || p.name}" alt="${p.name}" class="profile-card-avatar">
      <h3 class="profile-card-name">${p.name}</h3>
      <span class="profile-card-meta">Age ${p.age} • ${p.grade}</span>
      
      <div class="profile-card-stats">
        <div class="stat-box">
          <span class="stat-num">${formattedUsage}</span>
          <span class="stat-lbl">Usage</span>
        </div>
        <div class="stat-box">
          <span class="stat-num">${p.pendingRequests ? p.pendingRequests.length : 0}</span>
          <span class="stat-lbl">Pending</span>
        </div>
        <div class="stat-box">
          <span class="stat-num">${p.blockedAttemptsCount || 0}</span>
          <span class="stat-lbl">Blocked</span>
        </div>
      </div>
      
      <div class="profile-card-device">
        <i data-lucide="smartphone"></i>
        <span>${p.deviceName}</span>
      </div>
      
      <div class="profile-card-actions">
        <button class="btn btn-secondary btn-sm" onclick="showProfileModal('edit', '${p.id}')">Edit</button>
        ${!isActive ? `<button class="btn btn-primary btn-sm" onclick="activateProfile('${p.id}')">Select</button>` : ''}
      </div>
    `;
    grid.appendChild(card);
  });

  // Append Add Profile Placeholder card at the end
  const placeholderCard = document.createElement('div');
  placeholderCard.className = 'child-profile-card add-profile-placeholder';
  placeholderCard.innerHTML = `
    <i data-lucide="plus-circle"></i>
    <h3 style="font-size: 17px; font-weight: 700; color: var(--color-text-muted);">Add Child Profile</h3>
    <p style="font-size: 12px; color: var(--color-text-muted); margin-top: 4px;">Link new profile and device rules</p>
  `;
  placeholderCard.addEventListener('click', () => {
    showProfileModal('create');
  });
  grid.appendChild(placeholderCard);
}

async function activateProfile(id) {
  state.selectedProfileId = id;
  await saveState();
  renderApp();
  showToast("Active Profile Switched", `Managing settings for ${getActiveProfile().name}`);
}

// 3. CONTENT CONTROL PAGE RENDER
function renderContentControl(profile) {
  // A. Render Pending Requests
  const pendingList = document.getElementById('pendingVideoList');
  const emptyState = document.getElementById('approvalsEmptyState');
  pendingList.innerHTML = '';
  
  const requests = profile.pendingRequests || [];
  
  if (requests.length === 0) {
    emptyState.classList.remove('hidden');
    document.getElementById('pendingCount').innerText = "0 requests";
  } else {
    emptyState.classList.add('hidden');
    document.getElementById('pendingCount').innerText = `${requests.length} request${requests.length > 1 ? 's' : ''}`;
    
    requests.forEach(req => {
      const card = document.createElement('div');
      card.className = 'video-card';
      card.innerHTML = `
        <div class="video-thumbnail-container">
          <img src="${req.thumbnail}" class="video-thumbnail" alt="${req.title}">
          <span class="duration-tag">${req.duration}</span>
        </div>
        <div class="video-info">
          <div>
            <div class="video-meta-top">
              <span class="rating-badge">${req.rating}</span>
              <span class="category-tag">${req.category}</span>
            </div>
            <h4>${req.title}</h4>
            <span class="creator-name">by ${req.creator}</span>
            <div style="margin-top: 6px; display: flex; gap: 10px;">
              ${req.videoUrl ? `<a href="#" onclick="openLink('${req.videoUrl}'); return false;" style="font-size: 11px; color: var(--color-primary); text-decoration: underline; display: flex; align-items: center; gap: 2px;"><i data-lucide="external-link" style="width: 11px; height: 11px;"></i> Watch Video</a>` : ''}
              ${req.channelUrl ? `<a href="#" onclick="openLink('${req.channelUrl}'); return false;" style="font-size: 11px; color: var(--color-text-muted); text-decoration: underline; display: flex; align-items: center; gap: 2px;"><i data-lucide="user" style="width: 11px; height: 11px;"></i> Channel</a>` : ''}
            </div>
          </div>
          <div class="video-actions" style="margin-top: 10px;">
            <button class="btn btn-secondary btn-sm" onclick="previewVideo('${req.id}')">
              <i data-lucide="eye"></i> <span>Preview</span>
            </button>
            <button class="btn btn-danger-light btn-sm" onclick="resolveRequest('${req.id}', 'block')">Block</button>
            <button class="btn btn-primary btn-sm" onclick="resolveRequest('${req.id}', 'approve')">Approve</button>
          </div>
        </div>
      `;
      pendingList.appendChild(card);
    });
  }

  // B. Render Whitelisted/Trusted Creators
  renderTrustedCreators();

  // C. Render Blocked Creators
  const blockedList = document.getElementById('blockedCreatorsList');
  blockedList.innerHTML = '';
  
  const blocked = profile.blockedCreators || [];
  if (blocked.length === 0) {
    blockedList.innerHTML = '<div style="color: var(--color-text-muted); font-size: 13px; text-align: center; padding: 20px 0;">No blocked creators yet.</div>';
  } else {
    blocked.forEach(bc => {
      const item = document.createElement('div');
      item.className = 'blocked-card';
      item.innerHTML = `
        <div class="blocked-meta">
          <h4>${bc.name}</h4>
          <span class="blocked-reason">${bc.reason}</span>
          <span class="blocked-date">Blocked on ${bc.date}</span>
        </div>
        <button class="remove-creator-btn" onclick="unblockCreator('${bc.name}')" title="Unblock Creator">
          <i data-lucide="rotate-ccw"></i>
        </button>
      `;
      blockedList.appendChild(item);
    });
  }

  // D. Set Radio rules
  document.querySelectorAll('input[name="approvalRule"]').forEach(radio => {
    radio.checked = radio.value === profile.activePolicy;
  });

  // E. Set Categories Checkboxes
  document.getElementById('toggleOnlyEdu').checked = profile.onlyEdu !== false;
  document.getElementById('toggleHideEntertain').checked = profile.hideEntertain !== false;

  document.getElementById('catMath').checked = profile.categories.math !== false;
  document.getElementById('catScience').checked = profile.categories.science !== false;
  document.getElementById('catCoding').checked = profile.categories.coding !== false;
  document.getElementById('catEnglish').checked = profile.categories.english !== false;
  document.getElementById('catArts').checked = profile.categories.arts !== false;
  document.getElementById('catHistory').checked = profile.categories.history !== false;
  document.getElementById('catGeneral').checked = profile.categories.general !== false;

  // F. Set Age Buttons
  document.querySelectorAll('#ageSelectorContainer .age-btn').forEach(btn => {
    if (btn.getAttribute('data-age') === profile.ageGroup) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
    
    // Bind click to button
    btn.onclick = () => {
      document.querySelectorAll('#ageSelectorContainer .age-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      profile.ageGroup = btn.getAttribute('data-age');
    };
  });

  // G. Render Blocked Keywords Tags
  const keywordsContainer = document.getElementById('keywordsContainer');
  keywordsContainer.innerHTML = '';
  
  const keywords = profile.keywords || [];
  keywords.forEach(kw => {
    const tag = document.createElement('div');
    tag.className = 'keyword-tag';
    tag.innerHTML = `
      <span>${kw}</span>
      <button onclick="removeKeyword('${kw}')"><i data-lucide="x"></i></button>
    `;
    keywordsContainer.appendChild(tag);
  });
}

function renderTrustedCreators() {
  const profile = getActiveProfile();
  if (!profile) return;

  const creatorsGrid = document.getElementById('trustedCreatorsGrid');
  creatorsGrid.innerHTML = '';

  const filterText = document.getElementById('creatorSearchInput').value.toLowerCase();
  const whitelist = profile.trustedCreators || [];
  
  const filteredWhitelist = whitelist.filter(c => c.name.toLowerCase().includes(filterText));

  if (filteredWhitelist.length === 0) {
    creatorsGrid.innerHTML = '<div style="grid-column: span 2; color: var(--color-text-muted); font-size: 13px; text-align: center; padding: 20px 0;">No matching trusted creators.</div>';
  } else {
    filteredWhitelist.forEach(c => {
      const card = document.createElement('div');
      card.className = 'creator-card';
      const channelUrl = c.channelUrl || (mockVideos.find(v => v.creator.toLowerCase() === c.name.toLowerCase()) || {}).channelUrl;
      card.innerHTML = `
        <img src="${c.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${c.name}`}" class="creator-avatar" alt="${c.name}">
        <div class="creator-info">
          <div class="creator-header">
            <h4>${c.name}</h4>
            <i data-lucide="check-circle-2" class="trust-badge"></i>
          </div>
          <span class="creator-meta-desc">${c.videosCount || 10} videos allowed</span>
          ${channelUrl ? `<a href="#" onclick="openLink('${channelUrl}'); return false;" style="font-size: 11px; color: var(--color-primary); text-decoration: underline; display: flex; align-items: center; gap: 2px; margin-top: 4px;"><i data-lucide="external-link" style="width: 10px; height: 10px;"></i> Channel Link</a>` : ''}
          <div class="creator-category" style="margin-top: 4px;">${c.category}</div>
        </div>
        <div class="creator-actions">
          <button class="remove-creator-btn" onclick="removeCreator('${c.name}')" title="Remove Creator Whitelist">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      `;
      creatorsGrid.appendChild(card);
    });
  }
}

// IPC bindings for whitelists & blocks
async function resolveRequest(reqId, action) {
  const profile = getActiveProfile();
  if (!profile) return;
  state = await window.electronAPI.resolveRequest(profile.id, reqId, action);
  showToast(
    action === 'approve' ? "Creator Approved" : "Creator Blocked",
    action === 'approve' ? "Creator added to approved whitelist." : "Creator added to blocked list."
  );
  renderApp();
}

async function removeCreator(creatorName) {
  const profile = getActiveProfile();
  if (!profile) return;
  state = await window.electronAPI.removeCreator(profile.id, creatorName);
  showToast("Creator Removed", `Removed ${creatorName} from Whitelist.`);
  renderApp();
}

async function unblockCreator(creatorName) {
  const profile = getActiveProfile();
  if (!profile) return;
  state = await window.electronAPI.unblockCreator(profile.id, creatorName);
  showToast("Creator Unblocked", `${creatorName} is no longer restricted.`);
  renderApp();
}

async function handleAddKeyword() {
  const profile = getActiveProfile();
  const input = document.getElementById('keywordInput');
  const keyword = input.value.trim();
  if (profile && keyword) {
    state = await window.electronAPI.addKeyword(profile.id, keyword);
    input.value = '';
    renderApp();
  }
}

async function removeKeyword(keyword) {
  const profile = getActiveProfile();
  if (profile) {
    state = await window.electronAPI.removeKeyword(profile.id, keyword);
    renderApp();
  }
}

async function saveContentControlRules() {
  const profile = getActiveProfile();
  if (!profile) return;

  // Read policy radio
  const activeRadio = document.querySelector('input[name="approvalRule"]:checked');
  profile.activePolicy = activeRadio ? activeRadio.value : profile.activePolicy;

  // Read toggles
  profile.onlyEdu = document.getElementById('toggleOnlyEdu').checked;
  profile.hideEntertain = document.getElementById('toggleHideEntertain').checked;

  // Read categories
  profile.categories.math = document.getElementById('catMath').checked;
  profile.categories.science = document.getElementById('catScience').checked;
  profile.categories.coding = document.getElementById('catCoding').checked;
  profile.categories.english = document.getElementById('catEnglish').checked;
  profile.categories.arts = document.getElementById('catArts').checked;
  profile.categories.history = document.getElementById('catHistory').checked;
  profile.categories.general = document.getElementById('catGeneral').checked;

  await saveState();
  showToast("Rules Saved", "Content control rules and policy updated successfully.");
  renderApp();
}

async function resetContentFilters() {
  const profile = getActiveProfile();
  if (!profile) return;
  
  if (confirm("Are you sure you want to reset all whitelist, blocks, and keywords for this child?")) {
    profile.trustedCreators = [
      { name: "Science Kid", category: "Science", videosCount: 42, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=science" }
    ];
    profile.blockedCreators = [];
    profile.keywords = ["unboxing", "prank"];
    
    await saveState();
    showToast("Filters Reset", "Whitelists and blocked terms have been reset to defaults.");
    renderApp();
  }
}

async function applyRulesToAllProfiles() {
  const profile = getActiveProfile();
  if (!profile || !state.profiles) return;

  if (confirm(`Apply ${profile.name}'s policy, Whitelists, and Category rules to all profiles?`)) {
    state.profiles.forEach(p => {
      if (p.id !== profile.id) {
        p.activePolicy = profile.activePolicy;
        p.onlyEdu = profile.onlyEdu;
        p.hideEntertain = profile.hideEntertain;
        p.categories = { ...profile.categories };
        p.trustedCreators = [ ...profile.trustedCreators ];
        p.blockedCreators = [ ...profile.blockedCreators ];
        p.keywords = [ ...profile.keywords ];
        
        p.activityLog.unshift({
          id: `act-${Date.now()}`,
          time: getFormattedTime(),
          type: 'system',
          details: `Inherited filter settings copied from profile ${profile.name}`,
          category: 'System',
          status: 'Allowed',
          timestamp: new Date().toISOString()
        });
      }
    });

    await saveState();
    showToast("Applied to All Profiles", "Configuration copied successfully across all profiles.");
    renderApp();
  }
}

// 4. SCREEN TIME RENDER
function renderScreenTime(profile) {
  const limit = profile.rules.screenTimeLimit;
  document.getElementById('screenTimeSlider').value = limit;
  document.getElementById('screenTimeSliderVal').innerText = `${limit} mins (${formatScreenTimeLimit(limit)})`;
  
  // Real-time slider update display
  document.getElementById('screenTimeSlider').oninput = (e) => {
    const val = parseInt(e.target.value, 10);
    document.getElementById('screenTimeSliderVal').innerText = `${val} mins (${formatScreenTimeLimit(val)})`;
  };

  // Downtime Bedtime scheduler
  const dt = profile.rules.downtime;
  document.getElementById('downtimeEnabled').checked = dt.enabled !== false;
  document.getElementById('downtimeStart').value = dt.start || "20:00";
  document.getElementById('downtimeEnd').value = dt.end || "07:00";

  // School mode lockout
  const sm = profile.rules.schoolMode;
  document.getElementById('schoolModeEnabled').checked = sm.enabled !== false;
  document.getElementById('schoolStart').value = sm.start || "08:30";
  document.getElementById('schoolEnd').value = sm.end || "15:30";
  document.getElementById('schoolStrictEdu').checked = sm.strictEdu !== false;

  // Weekly Schedule custom limit lists
  const weekList = document.getElementById('weeklyScheduleList');
  weekList.innerHTML = '';
  
  const schedule = profile.rules.weeklySchedule || [];
  schedule.forEach((dayData, idx) => {
    const isWeekend = dayData.day === 'Saturday' || dayData.day === 'Sunday';
    const dayItem = document.createElement('div');
    dayItem.className = `weekly-day-item ${isWeekend ? 'weekend' : ''}`;
    
    dayItem.innerHTML = `
      <span class="day-name">${dayData.day}</span>
      <span class="day-time-limit">${dayData.limit} mins</span>
    `;

    // Click behavior: Increment daily limit in 15 minute steps (cycling 15m -> 240m)
    dayItem.addEventListener('click', () => {
      let currentLimit = dayData.limit;
      currentLimit += 15;
      if (currentLimit > 240) currentLimit = 15;
      
      dayData.limit = currentLimit;
      dayItem.querySelector('.day-time-limit').innerText = `${currentLimit} mins`;
      dayItem.classList.add('active');
      setTimeout(() => dayItem.classList.remove('active'), 500);
    });

    weekList.appendChild(dayItem);
  });
}

async function saveScreenTimeRules() {
  const profile = getActiveProfile();
  if (!profile) return;

  // Daily general limit
  profile.rules.screenTimeLimit = parseInt(document.getElementById('screenTimeSlider').value);

  // Bedtime downtime
  profile.rules.downtime.enabled = document.getElementById('downtimeEnabled').checked;
  profile.rules.downtime.start = document.getElementById('downtimeStart').value;
  profile.rules.downtime.end = document.getElementById('downtimeEnd').value;

  // School lock
  profile.rules.schoolMode.enabled = document.getElementById('schoolModeEnabled').checked;
  profile.rules.schoolMode.start = document.getElementById('schoolStart').value;
  profile.rules.schoolMode.end = document.getElementById('schoolEnd').value;
  profile.rules.schoolMode.strictEdu = document.getElementById('schoolStrictEdu').checked;

  await saveState();
  showToast("Screen Time Rules Saved", "Screen limits and scheduling updated successfully.");
  renderApp();
}

// 5. ACTIVITY REPORTS RENDER
function renderActivityReports(profile) {
  // A. Render trend bar chart (weekly usage compared to daily limits)
  const chart = document.getElementById('weeklyUsageChart');
  chart.innerHTML = '';
  
  const schedule = profile.rules.weeklySchedule || [];
  
  schedule.forEach(dayData => {
    // Generate dummy historical usage relative to limit
    let usageMins = Math.floor(dayData.limit * 0.7); // Mock historical usage
    if (dayData.day === getWeekdayName(new Date())) {
      usageMins = profile.screenTimeToday; // Real current usage for today
    }

    const isWeekend = dayData.day === 'Saturday' || dayData.day === 'Sunday';
    const percentHeight = Math.min(100, (usageMins / dayData.limit) * 100);
    const formattedBarUsage = formatScreenTime(usageMins * 60, false);
    const formattedBarLimit = formatScreenTimeLimit(dayData.limit);

    const bar = document.createElement('div');
    bar.className = 'bar-item';
    bar.innerHTML = `
      <div class="bar-fill-wrapper">
        <div class="bar-value-tooltip">${formattedBarUsage} / ${formattedBarLimit}</div>
        <div class="bar-fill ${isWeekend ? 'weekend' : ''}" style="height: ${percentHeight}%;"></div>
      </div>
      <span class="bar-label">${dayData.day.substring(0, 3)}</span>
    `;
    chart.appendChild(bar);
  });

  // B. Subject category distribution list (calculated dynamically from logs)
  const categoryList = document.getElementById('categoryDistributionList');
  categoryList.innerHTML = '';

  const categoriesCount = {
    math: 0,
    science: 0,
    coding: 0,
    english: 0,
    arts: 0,
    history: 0,
    general: 0
  };

  const logs = profile.activityLog || [];
  let totalVideoViews = 0;

  logs.forEach(log => {
    if (log.type === 'video' && log.status === 'Allowed') {
      totalVideoViews++;
      const cat = log.category.toLowerCase();
      if (cat.includes('math')) categoriesCount.math++;
      else if (cat.includes('science')) categoriesCount.science++;
      else if (cat.includes('coding') || cat.includes('tech')) categoriesCount.coding++;
      else if (cat.includes('english') || cat.includes('lang')) categoriesCount.english++;
      else if (cat.includes('art') || cat.includes('music')) categoriesCount.arts++;
      else if (cat.includes('history')) categoriesCount.history++;
      else categoriesCount.general++;
    }
  });

  // Render bars
  const subjects = [
    { key: 'math', name: 'Mathematics', class: 'math' },
    { key: 'science', name: 'Science', class: 'science' },
    { key: 'coding', name: 'Coding & Tech', class: 'coding' },
    { key: 'english', name: 'English & Language', class: 'english' },
    { key: 'arts', name: 'Arts & Music', class: 'arts' },
    { key: 'history', name: 'History', class: 'history' },
    { key: 'general', name: 'General Knowledge', class: 'general' }
  ];

  subjects.forEach(sub => {
    const count = categoriesCount[sub.key];
    const pct = totalVideoViews > 0 ? Math.round((count / totalVideoViews) * 100) : 0;
    
    // Only display subjects that have registered usage, or default safe list
    const breakdownRow = document.createElement('div');
    breakdownRow.className = 'category-breakdown-row';
    breakdownRow.innerHTML = `
      <div class="cat-info-top">
        <span><span class="subject-dot ${sub.class}"></span>${sub.name}</span>
        <span>${pct}% (${count} view${count !== 1 ? 's' : ''})</span>
      </div>
      <div class="cat-prog-track">
        <div class="cat-prog-fill ${sub.class}" style="width: ${pct}%;"></div>
      </div>
    `;
    categoryList.appendChild(breakdownRow);
  });

  // C. Detailed Activity Log Table
  renderActivityLogTable('all');
}

function renderActivityLogTable(filterType) {
  const profile = getActiveProfile();
  if (!profile) return;

  const tableBody = document.getElementById('detailedActivityLogBody');
  tableBody.innerHTML = '';

  const logs = profile.activityLog || [];
  
  const filteredLogs = logs.filter(log => {
    if (filterType === 'all') return true;
    return log.type === filterType;
  });

  if (filteredLogs.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--color-text-muted); padding: 30px;">No matching log events.</td></tr>';
    return;
  }

  filteredLogs.forEach(log => {
    const row = document.createElement('tr');
    
    // Activity type cell with small layout badges
    let badgeHTML = '';
    if (log.type === 'video') badgeHTML = `<span class="badge" style="background-color: var(--color-success-light); color: var(--color-success); border:none;"><i data-lucide="video" style="width:12px; height:12px; vertical-align: middle; margin-right:4px;"></i>Watch</span>`;
    else if (log.type === 'search') badgeHTML = `<span class="badge" style="background-color: var(--color-primary-light); color: var(--color-primary); border:none;"><i data-lucide="search" style="width:12px; height:12px; vertical-align: middle; margin-right:4px;"></i>Search</span>`;
    else if (log.type === 'block') badgeHTML = `<span class="badge" style="background-color: var(--color-danger-light); color: var(--color-danger); border:none;"><i data-lucide="ban" style="width:12px; height:12px; vertical-align: middle; margin-right:4px;"></i>Block</span>`;
    else if (log.type === 'request') badgeHTML = `<span class="badge" style="background-color: var(--color-warning-light); color: var(--color-warning-hover); border:none;"><i data-lucide="help-circle" style="width:12px; height:12px; vertical-align: middle; margin-right:4px;"></i>Request</span>`;
    else badgeHTML = `<span class="badge" style="background-color: #F1F5F9; color: #475569; border:none;"><i data-lucide="info" style="width:12px; height:12px; vertical-align: middle; margin-right:4px;"></i>System</span>`;

    // Category subject dot
    let catClass = 'general';
    if (log.category.toLowerCase().includes('math')) catClass = 'math';
    else if (log.category.toLowerCase().includes('science')) catClass = 'science';
    else if (log.category.toLowerCase().includes('coding') || log.category.toLowerCase().includes('tech')) catClass = 'coding';
    else if (log.category.toLowerCase().includes('english') || log.category.toLowerCase().includes('lang')) catClass = 'english';
    else if (log.category.toLowerCase().includes('art') || log.category.toLowerCase().includes('music')) catClass = 'arts';
    else if (log.category.toLowerCase().includes('history')) catClass = 'history';

    // Status classes
    let statusStyle = '';
    if (log.status === 'Allowed') statusStyle = 'color: var(--color-success); font-weight: 700;';
    else if (log.status === 'Blocked') statusStyle = 'color: var(--color-danger); font-weight: 700;';
    else statusStyle = 'color: var(--color-warning-hover); font-weight: 700;';

    row.innerHTML = `
      <td>${log.time}</td>
      <td>${badgeHTML}</td>
      <td style="font-weight: 600;">${log.details}</td>
      <td><span class="subject-dot ${catClass}"></span> ${log.category}</td>
      <td style="${statusStyle}">${log.status}</td>
    `;
    tableBody.appendChild(row);
  });
  
  lucide.createIcons();
}

// Weekday helper
function getWeekdayName(date) {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[date.getDay()];
}

function format12HourTime(time24) {
  if (!time24) return "";
  const [hoursStr, minutes] = time24.split(':');
  let hours = parseInt(hoursStr);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // 0 should be 12
  return `${hours}:${minutes} ${ampm}`;
}

// 6. SETTINGS PAGE RENDER
function renderSettings() {
  document.getElementById('parentPinInput').value = state.pin || state.parentPin || "1234";
  document.getElementById('pinLockoutOnPreview').checked = state.pinLockoutOnPreview !== false;
  document.getElementById('pinLockoutOnStartup').checked = state.pinLockoutOnStartup === true;
  
  document.getElementById('notifyRequest').checked = state.notifyRequest !== false;
  document.getElementById('notifyBlocked').checked = state.notifyBlocked !== false;
  document.getElementById('notifySummaryEmail').checked = state.notifySummaryEmail !== false;
}

async function saveGeneralSettings() {
  const pinVal = document.getElementById('parentPinInput').value.trim();
  if (pinVal.length !== 4 || isNaN(parseInt(pinVal))) {
    alert("Child Portal PIN code must be a 4-digit numeric PIN (e.g. 5678).");
    return;
  }

  state.pin = pinVal;
  state.parentPin = pinVal;
  state.pinLockoutOnPreview = document.getElementById('pinLockoutOnPreview').checked;
  state.pinLockoutOnStartup = document.getElementById('pinLockoutOnStartup').checked;
  
  state.notifyRequest = document.getElementById('notifyRequest').checked;
  state.notifyBlocked = document.getElementById('notifyBlocked').checked;
  state.notifySummaryEmail = document.getElementById('notifySummaryEmail').checked;

  state = await window.electronAPI.saveState(state);
  showToast("Child PIN & Settings Saved!", `Child Portal PIN updated to ${pinVal}. Use this PIN to log into Child Hub.`);
  renderApp();
}

// Emergency Remote actions dispatcher
async function handleEmergency(action, val = null) {
  state = await window.electronAPI.emergencyAction(action, val);
  
  let msg = "Emergency Override Triggered!";
  if (action === 'lock-all') msg = "All devices linked locked immediately.";
  if (action === 'unlock-all') msg = "Lifting all restrictions. Devices unlocked.";
  if (action === 'add-time') msg = `Successfully added 15 minutes of extra time.`;

  showToast("Remote Action Sent", msg);
  renderApp();
}

// 7. VIDEO PREVIEWS MODAL (In Parent View)
let activeResolveRequestId = null;
function previewVideo(reqId) {
  const profile = getActiveProfile();
  if (!profile) return;

  const req = profile.pendingRequests.find(r => r.id === reqId);
  if (!req) return;

  activeResolveRequestId = reqId;

  document.getElementById('previewVideoTitle').innerText = req.title;
  document.getElementById('previewVideoCategory').innerText = req.category;
  document.getElementById('previewVideoAge').innerText = `${req.ageGroup} Years`;
  document.getElementById('previewVideoDuration').innerText = req.duration;
  document.getElementById('previewVideoCreator').innerText = req.creator;
  document.getElementById('previewVideoCreatorAvatar').src = req.creatorAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${req.creator}`;

  // Inject Player
  const playerContainer = document.getElementById('parentPreviewPlayerContainer');
  if (req.embedUrl) {
    playerContainer.innerHTML = `
      <iframe src="${req.embedUrl}?autoplay=1&enablejsapi=1" 
              style="width: 100%; height: 100%; min-height: 250px; border: none; border-radius: 8px;" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowfullscreen></iframe>
    `;
  } else {
    playerContainer.innerHTML = `
      <div class="mock-player">
        <i data-lucide="play" class="mock-play-btn"></i>
        <div class="mock-controls">
          <i data-lucide="play" class="control-icon"></i>
          <div class="mock-timeline">
            <div class="timeline-fill"></div>
          </div>
          <i data-lucide="volume-2" class="control-icon"></i>
          <i data-lucide="maximize" class="control-icon"></i>
        </div>
      </div>
    `;
  }

  // Hook actions
  const approveBtn = document.getElementById('previewApproveBtn');
  const blockBtn = document.getElementById('previewBlockBtn');

  approveBtn.onclick = () => {
    playerContainer.innerHTML = '';
    resolveRequest(activeResolveRequestId, 'approve');
    toggleModal('previewModal', false);
  };

  blockBtn.onclick = () => {
    playerContainer.innerHTML = '';
    resolveRequest(activeResolveRequestId, 'block');
    toggleModal('previewModal', false);
  };

  toggleModal('previewModal', true);
  lucide.createIcons();
}

// 8. ADD/EDIT PROFILE MODALS
function showProfileModal(mode, profileId = '') {
  const modal = document.getElementById('profileFormModal');
  const title = document.getElementById('profileModalTitle');
  const deleteBtn = document.getElementById('deleteProfileFormBtn');
  
  // Set mode hidden inputs
  document.getElementById('profileFormMode').value = mode;
  document.getElementById('profileFormId').value = profileId;

  if (mode === 'create') {
    title.innerText = "Add Child Profile";
    document.getElementById('profileFormName').value = '';
    document.getElementById('profileFormAge').value = '';
    document.getElementById('profileFormGrade').value = '';
    document.getElementById('profileFormDevice').value = '';
    document.getElementById('profileFormAvatarSeed').value = '';
    document.getElementById('profileFormLimit').value = '60';
    document.getElementById('profileFormAgeGroup').value = '6-8';
    if (deleteBtn) deleteBtn.style.display = 'none';
  } else {
    title.innerText = "Edit Child Profile";
    const p = state.profiles.find(p => p.id === profileId);
    if (p) {
      document.getElementById('profileFormName').value = p.name;
      document.getElementById('profileFormAge').value = p.age;
      document.getElementById('profileFormGrade').value = p.grade;
      document.getElementById('profileFormDevice').value = p.deviceName;
      document.getElementById('profileFormAvatarSeed').value = p.avatarSeed || p.name;
      document.getElementById('profileFormLimit').value = p.rules.screenTimeLimit;
      document.getElementById('profileFormAgeGroup').value = p.ageGroup;
      
      if (deleteBtn) {
        deleteBtn.style.display = 'inline-flex';
        deleteBtn.onclick = async () => {
          if (confirm(`Are you sure you want to permanently delete ${p.name}'s profile? This action cannot be undone.`)) {
            state = await window.electronAPI.deleteProfile(profileId);
            hideProfileModal();
            renderApp();
            showToast("Profile Deleted", `${p.name}'s profile has been removed.`);
          }
        };
      }
    }
  }

  toggleModal('profileFormModal', true);
}

function hideProfileModal() {
  toggleModal('profileFormModal', false);
}

async function handleProfileFormSubmit() {
  const mode = document.getElementById('profileFormMode').value;
  const id = document.getElementById('profileFormId').value;

  const profileData = {
    id,
    name: document.getElementById('profileFormName').value.trim(),
    age: parseInt(document.getElementById('profileFormAge').value),
    grade: document.getElementById('profileFormGrade').value.trim(),
    deviceName: document.getElementById('profileFormDevice').value.trim(),
    avatarSeed: document.getElementById('profileFormAvatarSeed').value.trim(),
    dailyLimit: parseInt(document.getElementById('profileFormLimit').value),
    ageGroup: document.getElementById('profileFormAgeGroup').value
  };

  if (!profileData.name || isNaN(profileData.age)) {
    alert("Please fill in Name and Age correctly.");
    return;
  }

  if (mode === 'create') {
    state = await window.electronAPI.addProfile(profileData);
    showToast("Profile Created", `Child profile for ${profileData.name} has been added.`);
  } else {
    state = await window.electronAPI.editProfile(profileData);
    showToast("Profile Updated", `${profileData.name}'s configuration has been updated.`);
  }

  hideProfileModal();
  renderApp();
}

// Whitelist Add Creator
async function handleAddCreatorSubmit() {
  const profile = getActiveProfile();
  if (!profile) return;

  const creatorName = document.getElementById('newCreatorName').value.trim();
  const category = document.getElementById('newCreatorCategory').value;
  const channelUrl = document.getElementById('newCreatorChannelUrl').value.trim();
  const videosCount = parseInt(document.getElementById('newCreatorVideos').value) || 12;

  if (!creatorName) {
    alert("Please enter a creator name.");
    return;
  }

  state = await window.electronAPI.addCreator(profile.id, {
    name: creatorName,
    category,
    channelUrl,
    videosCount
  });

  toggleModal('addCreatorModal', false);
  showToast("Creator Whitelisted", `${creatorName} added to trusted lists.`);
  renderApp();
}

// Add Custom Video Material
async function handleAddVideoSubmit() {
  const profile = getActiveProfile();
  if (!profile) return;

  const title = document.getElementById('newVideoTitle').value.trim();
  const videoUrl = document.getElementById('newVideoUrl').value.trim();
  const creator = document.getElementById('newVideoCreator').value.trim();
  const channelUrl = document.getElementById('newVideoChannelUrl').value.trim();
  const category = document.getElementById('newVideoCategory').value;
  const ageGroup = document.getElementById('newVideoAgeGroup').value;
  const duration = document.getElementById('newVideoDuration').value.trim();

  if (!title || !videoUrl || !creator) {
    alert("Please enter Video Title, YouTube Video Link, and Creator Name.");
    return;
  }

  // Submit via Electron API
  state = await window.electronAPI.addCustomVideo(profile.id, {
    title,
    videoUrl,
    creator,
    channelUrl,
    category,
    ageGroup,
    duration
  });

  // Refresh frontend mockVideos array
  mockVideos = await window.electronAPI.getMockVideos();

  toggleModal('addVideoModal', false);
  showToast("Video Material Added", `"${title}" whitelisted & added to catalog.`);
  renderApp();
}


// ============================================
// CHILD VIEW PREVIEW FLOW
// ============================================
let activeChildPreviewProfile = null;
let currentFilteredPreviewVideos = [];
let attemptedBlockedVideo = null;

function switchChildViewTab(tab) {
  const catalogBody = document.getElementById('childPreviewCatalogBody');
  const playerView = document.getElementById('childPreviewPlayerView');
  const blockedView = document.getElementById('childPreviewBlockedView');
  const settingsView = document.getElementById('childPreviewSettingsView');

  const homeBtn = document.getElementById('childNavHomeBtn');
  const settingsBtn = document.getElementById('childNavSettingsBtn');

  if (tab === 'home') {
    if (homeBtn) {
      homeBtn.style.background = 'var(--color-primary)';
      homeBtn.style.color = 'white';
      homeBtn.style.border = 'none';
    }
    if (settingsBtn) {
      settingsBtn.style.background = 'white';
      settingsBtn.style.color = 'var(--color-text-title)';
      settingsBtn.style.border = '1px solid var(--color-border)';
    }

    if (settingsView) settingsView.classList.add('hidden');
    if (playerView) playerView.classList.add('hidden');
    if (blockedView) blockedView.classList.add('hidden');
    if (catalogBody) catalogBody.classList.remove('hidden');
  } else if (tab === 'settings') {
    if (settingsBtn) {
      settingsBtn.style.background = 'var(--color-primary)';
      settingsBtn.style.color = 'white';
      settingsBtn.style.border = 'none';
    }
    if (homeBtn) {
      homeBtn.style.background = 'white';
      homeBtn.style.color = 'var(--color-text-title)';
      homeBtn.style.border = '1px solid var(--color-border)';
    }

    const profile = activeChildPreviewProfile || getActiveProfile();
    if (profile) {
      const nameVal = document.getElementById('childSettingsNameVal');
      const limitVal = document.getElementById('childSettingsLimitVal');
      const policyVal = document.getElementById('childSettingsPolicyVal');

      if (nameVal) nameVal.innerText = profile.name;
      if (limitVal) limitVal.innerText = `${profile.rules.screenTimeLimit} Minutes`;
      if (policyVal) policyVal.innerText = profile.activePolicy === 'only-approved' ? 'Whitelist Only' : 'Filtered Content';
    }

    if (catalogBody) catalogBody.classList.add('hidden');
    if (playerView) playerView.classList.add('hidden');
    if (blockedView) blockedView.classList.add('hidden');
    if (settingsView) settingsView.classList.remove('hidden');
  }
  lucide.createIcons();
}

function openChildPreview(isStandalone = false) {
  let profile = activeChildPreviewProfile;
  if (!profile || !isStandalone) {
    profile = getActiveProfile();
  }
  if (!profile) return;

  activeChildPreviewProfile = profile;
  switchChildViewTab('home');
  toggleModal('childViewModal', true);
  
  // Set preview metadata
  document.getElementById('childPreviewProfileName').innerText = profile.name;
  document.getElementById('childPreviewAvatar').innerText = profile.name.charAt(0);
  
  // Set Search initial empty
  document.getElementById('childPreviewSearchInput').value = '';
  
  // Stop any active simulations
  stopChildVideoPlayer();

  // Populate dynamic category selector pills inside Child View Frame
  renderChildPreviewPills();

  // Adjust standalone elements visibility
  if (isStandalone) {
    document.body.classList.add('standalone-child-mode');
    document.getElementById('childSignOutBtn').style.display = 'block';
    const closeBtn = document.getElementById('closeChildPreviewBtn');
    const closeFooterBtn = document.getElementById('closeChildPreviewFooterBtn');
    if (closeBtn) closeBtn.style.display = 'none';
    if (closeFooterBtn) closeFooterBtn.style.display = 'none';
  } else {
    document.body.classList.remove('standalone-child-mode');
    document.getElementById('childSignOutBtn').style.display = 'none';
    const closeBtn = document.getElementById('closeChildPreviewBtn');
    const closeFooterBtn = document.getElementById('closeChildPreviewFooterBtn');
    if (closeBtn) closeBtn.style.display = 'flex';
    if (closeFooterBtn) closeFooterBtn.style.display = 'inline-flex';
  }

  // Check lockout status
  const isLockedOut = checkChildLockout(profile);

  if (!isLockedOut) {
    // Load Child Catalog Grid
    renderChildPreviewCatalog('all');
    // Start real-time app usage countdown timer
    startRealTimeCountdownTimer(profile);
  }

  toggleModal('childViewModal', true);
  lucide.createIcons();
}

function renderChildPreviewPills() {
  const profile = activeChildPreviewProfile;
  const scrollContainer = document.getElementById('childPreviewFilterScroll');
  scrollContainer.innerHTML = '<span class="filter-pill active" data-cat="all">All Videos</span>';

  const categoryMap = {
    math: 'Mathematics',
    science: 'Science',
    coding: 'Coding & Tech',
    english: 'English & Language',
    arts: 'Arts & Music',
    history: 'History',
    general: 'General Knowledge'
  };

  Object.keys(profile.categories).forEach(key => {
    if (profile.categories[key] !== false) {
      const pill = document.createElement('span');
      pill.className = 'filter-pill';
      pill.setAttribute('data-cat', categoryMap[key]);
      pill.innerText = categoryMap[key];
      
      pill.addEventListener('click', () => {
        scrollContainer.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        renderChildPreviewCatalog(categoryMap[key]);
      });

      scrollContainer.appendChild(pill);
    }
  });

  // Also bind clicking to "All Videos" pill
  scrollContainer.querySelector('[data-cat="all"]').addEventListener('click', (e) => {
    scrollContainer.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
    e.target.classList.add('active');
    renderChildPreviewCatalog('all');
  });
}

function renderChildPreviewCatalog(categoryFilter = 'all', searchQuery = '') {
  const profile = activeChildPreviewProfile;
  
  if (checkChildLockout(profile)) {
    return;
  }

  const grid = document.getElementById('childPreviewGrid');
  grid.innerHTML = '';

  // Switch display panes back to catalog view
  document.getElementById('childPreviewCatalogBody').classList.remove('hidden');
  document.getElementById('childPreviewPlayerView').classList.add('hidden');
  document.getElementById('childPreviewBlockedView').classList.add('hidden');

  // Filter video library based on parent rules
  const catalog = mockVideos.filter(video => {
    // 1. Age Restriction check
    // If the child is younger than the target age group, block (e.g. toddler age 3-5 hides teen 13+)
    if (profile.ageGroup === '3-5' && video.ageGroup !== '3-5') return false;
    if (profile.ageGroup === '6-8' && video.ageGroup === '9-12') return false;
    if (profile.ageGroup === '6-8' && video.ageGroup === '13+') return false;
    if (profile.ageGroup === '9-12' && video.ageGroup === '13+') return false;

    // 2. Hide Non-educational Category check
    if ((profile.onlyEdu || profile.hideEntertain) && video.category === 'Entertainment') return false;

    // 3. Subject disable check
    if (video.category === 'Mathematics' && profile.categories.math === false) return false;
    if (video.category === 'Science' && profile.categories.science === false) return false;
    if (video.category === 'Coding & Tech' && profile.categories.coding === false) return false;
    if (video.category === 'English & Language' && profile.categories.english === false) return false;
    if (video.category === 'Arts & Music' && profile.categories.arts === false) return false;
    if (video.category === 'History' && profile.categories.history === false) return false;
    if (video.category === 'General Knowledge' && profile.categories.general === false) return false;

    // 4. Policy whitelist check
    if (profile.activePolicy === 'only-approved') {
      const isTrusted = profile.trustedCreators.some(tc => tc.name.toLowerCase() === video.creator.toLowerCase());
      if (!isTrusted) return false;
    }

    // 5. Blocked creators check
    const isBlockedCreator = profile.blockedCreators.some(bc => bc.name.toLowerCase() === video.creator.toLowerCase());
    if (isBlockedCreator) return false;

    // 6. Blocked keywords check
    const isKeywordBlocked = profile.keywords.some(kw => video.title.toLowerCase().includes(kw));
    if (isKeywordBlocked) return false;

    // Filter by category selector pill
    if (categoryFilter !== 'all' && video.category !== categoryFilter) return false;

    // Search query filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return video.title.toLowerCase().includes(query) || video.creator.toLowerCase().includes(query);
    }

    return true;
  });

  currentFilteredPreviewVideos = catalog;

  if (catalog.length === 0) {
    grid.innerHTML = '<div style="grid-column: span 2; text-align:center; padding: 40px 10px; font-size:12px; color:var(--color-text-muted);">No videos available matching rules.</div>';
    return;
  }

  catalog.forEach(video => {
    const card = document.createElement('div');
    card.className = 'child-video-item';
    card.innerHTML = `
      <img src="${video.thumbnail}">
      <div class="child-video-desc">
        <h6>${video.title}</h6>
        <span>${video.creator} • ${video.duration}</span>
      </div>
    `;
    
    card.addEventListener('click', () => {
      // Play Video
      playChildVideo(video);
    });

    grid.appendChild(card);
  });
}

function handleChildSearch(e) {
  const query = e.target.value.toLowerCase().trim();
  const profile = activeChildPreviewProfile;
  if (!profile) return;

  if (checkChildLockout(profile)) {
    return;
  }

  if (!query) {
    renderChildPreviewCatalog('all');
    return;
  }

  // Detect block keyword triggers
  const triggeredKeyword = profile.keywords.find(kw => query.includes(kw.toLowerCase()));
  if (triggeredKeyword) {
    // Immediate block screen
    attemptedBlockedVideo = {
      title: `Search Query: "${query}"`,
      creator: 'Search Engine Override',
      category: 'System',
      rating: 'Restricted',
      duration: 'N/A'
    };

    // Log block attempt on backend!
    window.electronAPI.addActivity(profile.id, {
      type: 'block',
      details: `Search blocked: "${query}" (triggered keyword "${triggeredKeyword}")`,
      category: 'System',
      status: 'Blocked'
    }).then(updatedState => {
      state = updatedState;
      // Show blocked screen
      document.getElementById('childPreviewCatalogBody').classList.add('hidden');
      document.getElementById('childPreviewPlayerView').classList.add('hidden');
      
      const blockView = document.getElementById('childPreviewBlockedView');
      const iconDiv = blockView.querySelector('div');
      const titleH5 = blockView.querySelector('h5');
      if (iconDiv) iconDiv.innerText = '🚫';
      if (titleH5) titleH5.innerText = 'Content Blocked';
      blockView.querySelector('p').innerText = `Search for "${query}" is blocked by parental filter: keyword "${triggeredKeyword}" not permitted.`;
      
      const requestBtn = document.getElementById('childPreviewRequestUnlockBtn');
      requestBtn.className = 'btn btn-primary btn-sm';
      requestBtn.innerHTML = `<i data-lucide="send"></i> <span>Request Approval</span>`;
      requestBtn.disabled = false;
      
      blockView.classList.remove('hidden');
      lucide.createIcons();
    });

    return;
  }

  // Filter list normally
  renderChildPreviewCatalog('all', query);
}

// MOCK VIDEO PLAYER SIMULATION
function playChildVideo(video) {
  currentlyPlayingVideo = video;
  
  // Log video start event to Parent Activity Log immediately
  const activeProfile = activeChildPreviewProfile || (typeof getActiveProfile === 'function' ? getActiveProfile() : null);
  if (activeProfile && window.electronAPI && window.electronAPI.addActivity) {
    const isYoutube = (video.videoUrl && /youtube\.com|youtu\.be/i.test(video.videoUrl)) || (video.embedUrl && /youtube\.com/i.test(video.embedUrl));
    window.electronAPI.addActivity(activeProfile.id, {
      type: 'video',
      details: isYoutube ? `Started watching YouTube video: "${video.title}"` : `Started watching video: "${video.title}"`,
      category: video.category || 'YouTube',
      status: 'Allowed'
    }).then(updatedState => {
      if (updatedState) {
        state = updatedState;
        if (typeof renderApp === 'function') renderApp();
      }
    });
  }

  document.getElementById('childPreviewCatalogBody').classList.add('hidden');
  document.getElementById('childPreviewBlockedView').classList.add('hidden');
  
  const player = document.getElementById('childPreviewPlayerView');
  document.getElementById('childPreviewPlayerTitle').innerText = video.title;
  
  // Render top-bar external links
  const linksContainer = document.getElementById('childPlayerExternalLinks');
  if (linksContainer) {
    linksContainer.innerHTML = `
      ${video.videoUrl ? `<a href="#" onclick="openLink('${video.videoUrl}'); return false;" style="font-size:11px; color:#60A5FA; text-decoration:underline; display:flex; align-items:center; gap:2px;"><i data-lucide="external-link" style="width:12px; height:12px;"></i> Watch Video</a>` : ''}
      ${video.channelUrl ? `<a href="#" onclick="openLink('${video.channelUrl}'); return false;" style="font-size:11px; color:#94A3B8; text-decoration:underline; display:flex; align-items:center; gap:2px;"><i data-lucide="user" style="width:12px; height:12px;"></i> Channel</a>` : ''}
    `;
  }

  const playerContainer = document.getElementById('childPreviewPlayerContainer');
  if (video.embedUrl) {
    playerContainer.innerHTML = `
      <iframe src="${video.embedUrl}?autoplay=1&enablejsapi=1" 
              style="width: 100%; height: 100%; border: none;" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowfullscreen></iframe>
    `;
  } else {
    playerContainer.innerHTML = `
      <i data-lucide="play" style="width:48px; height:48px; color:rgba(255,255,255,0.8); cursor:pointer;" id="childPreviewPlayerPlayBtn"></i>
      <div style="position:absolute; bottom:12px; left:16px; right:16px; display:flex; align-items:center; gap:10px;">
        <span style="font-size:10px; color:#fff;" id="childPreviewPlayerTimer">00:00</span>
        <div style="flex:1; height:4px; background:rgba(255,255,255,0.3); border-radius:2px; position:relative;">
          <div style="width:0%; height:100%; background:#3B82F6; border-radius:2px;" id="childPreviewPlayerProgress"></div>
        </div>
        <span style="font-size:10px; color:#fff;" id="childPreviewPlayerDuration">08:15</span>
      </div>
    `;
    document.getElementById('childPreviewPlayerPlayBtn').addEventListener('click', toggleChildPlayback);
  }
  
  if (!video.embedUrl) {
    document.getElementById('childPreviewPlayerTimer').innerText = "00:00";
    document.getElementById('childPreviewPlayerDuration').innerText = video.duration;
    const progressBar = document.getElementById('childPreviewPlayerProgress');
    progressBar.style.width = "0%";
  }

  player.classList.remove('hidden');

  // Start play simulation
  playTime = 0;
  
  // Parse duration to seconds
  const parts = video.duration.split(':');
  const durationSeconds = (parseInt(parts[0]) * 60) + parseInt(parts[1]);

  if (playInterval) clearInterval(playInterval);
  
  // Simulate ticks
  playInterval = setInterval(() => {
    playTime += 5; // ticks of 5s speedup
    
    if (playTime >= durationSeconds) {
      playTime = durationSeconds;
      clearInterval(playInterval);
      
      // Auto log watch completion
      logWatchCompletion(video);
    }

    // Update timer & progress if not playing real embed
    if (!video.embedUrl) {
      const curMin = Math.floor(playTime / 60);
      const curSec = playTime % 60;
      document.getElementById('childPreviewPlayerTimer').innerText = `${String(curMin).padStart(2, '0')}:${String(curSec).padStart(2, '0')}`;
      
      const progressPct = (playTime / durationSeconds) * 100;
      progressBar.style.width = `${progressPct}%`;
    }
  }, 1000);
  
  lucide.createIcons();
}

function toggleChildPlayback() {
  const icon = document.getElementById('childPreviewPlayerPlayBtn');
  if (playInterval) {
    // Pause
    clearInterval(playInterval);
    playInterval = null;
    icon.setAttribute('data-lucide', 'play');
  } else {
    // Resume
    playChildVideo(currentlyPlayingVideo);
    icon.setAttribute('data-lucide', 'pause');
  }
  lucide.createIcons();
}

async function logWatchCompletion(video) {
  const profile = activeChildPreviewProfile;
  if (!profile) return;

  // Log watch completion details (real time is tracked separately by app timer)
  state = await window.electronAPI.addActivity(profile.id, {
    type: 'video',
    details: `Watched educational video: "${video.title}"`,
    category: video.category,
    status: 'Allowed'
  });

  showToast("Video Finished!", `${profile.name} completed "${video.title}".`);
  renderApp(); // Sync parent view
}

function stopChildVideoPlayer() {
  if (playInterval) {
    clearInterval(playInterval);
    playInterval = null;
  }
  
  const playerContainer = document.getElementById('childPreviewPlayerContainer');
  if (playerContainer) {
    playerContainer.innerHTML = '';
  }
  
  const linksContainer = document.getElementById('childPlayerExternalLinks');
  if (linksContainer) {
    linksContainer.innerHTML = '';
  }
  
  document.getElementById('childPreviewPlayerView').classList.add('hidden');
  document.getElementById('childPreviewCatalogBody').classList.remove('hidden');
  
  // Update state from backend in case of updates
  window.electronAPI.getState().then(updatedState => {
    state = updatedState;
    renderApp();
  });
}

// Child Requests video unlock
async function handleRequestUnlockSubmit() {
  if (!attemptedBlockedVideo || !activeChildPreviewProfile) return;

  const btn = document.getElementById('childPreviewRequestUnlockBtn');
  btn.innerText = "Sending Request...";
  btn.disabled = true;

  state = await window.electronAPI.submitUnlockRequest(activeChildPreviewProfile.id, attemptedBlockedVideo);
  
  btn.className = "btn btn-secondary btn-sm";
  btn.innerText = "Approval Requested";
  
  showToast("Request Received!", `Approval notification sent to portal for "${attemptedBlockedVideo.title}".`);
  
  renderApp(); // Updates parent indicators instantly
}


// CLOSE CHILD PREVIEW WITH PIN OPTION
function closeChildPreview() {
  if (state.pinLockoutOnPreview) {
    showPinVerification((success) => {
      if (success) {
        // Close preview
        stopAppUsageTimer();
        stopChildVideoPlayer();
        toggleModal('childViewModal', false);
        renderApp();
      }
    });
  } else {
    stopAppUsageTimer();
    stopChildVideoPlayer();
    toggleModal('childViewModal', false);
    renderApp();
  }
}

// PIN VERIFICATION MODAL MECHANICS
let currentPinCallback = null;
function showPinVerification(callback) {
  currentPinCallback = callback;
  
  // Clear inputs
  document.getElementById('verificationPinInput').value = '';
  document.getElementById('pinErrorMsg').style.visibility = 'hidden';
  
  toggleModal('pinVerificationModal', true);
  document.getElementById('verificationPinInput').focus();

  // Bind actions
  const verifyBtn = document.getElementById('pinVerifyBtn');
  const cancelBtn = document.getElementById('pinCancelBtn');

  verifyBtn.onclick = handlePinVerify;
  cancelBtn.onclick = () => {
    toggleModal('pinVerificationModal', false);
    if (currentPinCallback) currentPinCallback(false);
  };
  
  // Keypress bindings
  document.getElementById('verificationPinInput').onkeydown = (e) => {
    if (e.key === 'Enter') handlePinVerify();
    if (e.key === 'Escape') {
      toggleModal('pinVerificationModal', false);
      if (currentPinCallback) currentPinCallback(false);
    }
  };
}

async function handlePinVerify() {
  const pinInput = document.getElementById('verificationPinInput').value;
  const result = await window.electronAPI.verifyPin(pinInput);
  
  if (result.success) {
    toggleModal('pinVerificationModal', false);
    if (currentPinCallback) currentPinCallback(true);
  } else {
    const errMsg = document.getElementById('pinErrorMsg');
    errMsg.style.visibility = 'visible';
    document.getElementById('verificationPinInput').value = '';
    document.getElementById('verificationPinInput').focus();
  }
}

function checkChildLockout(profile) {
  const blockView = document.getElementById('childPreviewBlockedView');
  const catalogBody = document.getElementById('childPreviewCatalogBody');
  const playerView = document.getElementById('childPreviewPlayerView');
  const requestBtn = document.getElementById('childPreviewRequestUnlockBtn');

  if (!blockView) return false;

  const usedMins = profile.screenTimeSeconds !== undefined ? Math.floor(profile.screenTimeSeconds / 60) : profile.screenTimeToday;

  if (state.isLocked || usedMins >= profile.rules.screenTimeLimit) {
    // Stop video player
    if (playInterval) {
      clearInterval(playInterval);
      playInterval = null;
    }
    const playerContainer = document.getElementById('childPreviewPlayerContainer');
    if (playerContainer) playerContainer.innerHTML = '';

    // Show blocked view and hide others
    if (catalogBody) catalogBody.classList.add('hidden');
    if (playerView) playerView.classList.add('hidden');
    blockView.classList.remove('hidden');

    // Customize the text
    const iconDiv = blockView.querySelector('div');
    const titleH5 = blockView.querySelector('h5');
    const descP = blockView.querySelector('p');

    if (state.isLocked) {
      if (iconDiv) iconDiv.innerText = '🔒';
      if (titleH5) titleH5.innerText = 'Device Locked';
      if (descP) descP.innerText = 'Your device has been locked by your parent. Time to take a break!';
      if (requestBtn) requestBtn.classList.add('hidden');
    } else {
      if (iconDiv) iconDiv.innerText = '⏰';
      if (titleH5) titleH5.innerText = "Time's Up!";
      if (descP) descP.innerText = `You have reached your daily screen time limit of ${profile.rules.screenTimeLimit} minutes. Great job studying today!`;
      if (requestBtn) requestBtn.classList.add('hidden');
    }
    return true;
  } else {
    // Make sure request button is not hidden in case it was a content block
    if (requestBtn) requestBtn.classList.remove('hidden');
    return false;
  }
}

async function flushUnsyncedChildTime(profileId) {
  if (pendingUnsyncedSeconds > 0 && profileId) {
    const secsToSync = pendingUnsyncedSeconds;
    pendingUnsyncedSeconds = 0;
    try {
      state = await window.electronAPI.addActivity(profileId, {
        durationSecs: secsToSync
      });
      if (state && state.profiles) {
        const updatedProfile = state.profiles.find(p => p.id === profileId);
        if (updatedProfile) {
          activeChildPreviewProfile = updatedProfile;
        }
      }
    } catch (e) {
      console.error("Error flushing unsynced screen time:", e);
    }
  }
}

function startRealTimeCountdownTimer(profile) {
  if (childCountdownInterval) {
    clearInterval(childCountdownInterval);
    childCountdownInterval = null;
  }
  if (activeChildPreviewProfile && pendingUnsyncedSeconds > 0) {
    flushUnsyncedChildTime(activeChildPreviewProfile.id);
  }

  const countdownSpan = document.getElementById('childTimeCountdown');
  
  // Calculate remaining seconds based on exact seconds used
  const usedSecs = profile.screenTimeSeconds !== undefined ? profile.screenTimeSeconds : (profile.screenTimeToday * 60);
  let remainingSeconds = (profile.rules.screenTimeLimit * 60) - usedSecs;

  if (remainingSeconds <= 0) {
    checkChildLockout(profile);
    return;
  }
  
  // Display initial remaining time
  updateCountdownDisplay(remainingSeconds, profile);

  pendingUnsyncedSeconds = 0;

  childCountdownInterval = setInterval(async () => {
    remainingSeconds--;
    pendingUnsyncedSeconds++;

    if (remainingSeconds <= 0) {
      await flushUnsyncedChildTime(profile.id);
      stopRealTimeCountdownTimer();
      checkChildLockout(activeChildPreviewProfile || profile);
      return;
    }

    updateCountdownDisplay(remainingSeconds, profile);

    // Sync with backend every 5 seconds for live dynamic updates
    if (pendingUnsyncedSeconds >= 5) {
      const secsToSync = pendingUnsyncedSeconds;
      pendingUnsyncedSeconds = 0;

      state = await window.electronAPI.addActivity(profile.id, {
        durationSecs: secsToSync
      });

      const updatedProfile = state.profiles.find(p => p.id === profile.id);
      if (updatedProfile) {
        profile = updatedProfile;
        activeChildPreviewProfile = updatedProfile;
      }

      const currentUsedSecs = profile.screenTimeSeconds !== undefined ? profile.screenTimeSeconds : (profile.screenTimeToday * 60);
      if (currentUsedSecs >= profile.rules.screenTimeLimit * 60) {
        stopRealTimeCountdownTimer();
        checkChildLockout(profile);
      }
      
      renderApp();
    }
  }, 1000);
}

function updateCountdownDisplay(totalSeconds, profile = null) {
  const countdownSpan = document.getElementById('childTimeCountdown');
  const formattedDigital = formatDigitalCountdown(totalSeconds);
  const formattedRem = formatScreenTime(totalSeconds, true);

  if (countdownSpan) {
    if (totalSeconds <= 300) {
      countdownSpan.style.background = 'linear-gradient(135deg, #FFF1F2, #FFE4E6)';
      countdownSpan.style.color = '#E11D48';
      countdownSpan.style.borderColor = '#FDA4AF';
      countdownSpan.style.fontFamily = "'Outfit', sans-serif";
      countdownSpan.style.fontWeight = '800';
      countdownSpan.innerHTML = `⚠️ <span style="letter-spacing:0.05em; font-size:12px;">${formattedDigital}</span>`;
    } else {
      countdownSpan.style.background = '#ECFDF5';
      countdownSpan.style.color = '#047857';
      countdownSpan.style.borderColor = '#A7F3D0';
      countdownSpan.style.fontFamily = "'Outfit', sans-serif";
      countdownSpan.style.fontWeight = '800';
      countdownSpan.innerHTML = `⏱️ <span style="letter-spacing:0.05em; font-size:12px;">${formattedDigital}</span>`;
    }
  }

  // Update child settings metrics cards if open
  const currentProf = profile || activeChildPreviewProfile;
  if (currentProf) {
    const limitSecs = (currentProf.rules ? currentProf.rules.screenTimeLimit : 60) * 60;
    const usedSecs = Math.max(0, limitSecs - totalSeconds);
    const formattedUsed = formatScreenTime(usedSecs, true);

    const childUsedEl = document.getElementById('childSettingsUsedVal');
    if (childUsedEl) childUsedEl.innerText = formattedUsed;

    const childRemEl = document.getElementById('childSettingsRemainingVal');
    if (childRemEl) childRemEl.innerText = formattedDigital;
  }
}

function stopRealTimeCountdownTimer() {
  if (childCountdownInterval) {
    clearInterval(childCountdownInterval);
    childCountdownInterval = null;
  }
  if (activeChildPreviewProfile && pendingUnsyncedSeconds > 0) {
    flushUnsyncedChildTime(activeChildPreviewProfile.id);
  }
}

// BIND AUTHENTICATION PANEL ACTIONS
function bindAuthListeners() {
  const signinForm = document.getElementById('signinForm');
  if (signinForm) {
    signinForm.onsubmit = async (e) => {
      e.preventDefault();
      await handleSignInSubmit();
    };
  }

  const childPinAuthForm = document.getElementById('childPinAuthForm');
  if (childPinAuthForm) {
    childPinAuthForm.onsubmit = async (e) => {
      e.preventDefault();
      await handleChildPinSubmit();
    };
  }

  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.onsubmit = async (e) => {
      e.preventDefault();
      await handleSignUpSubmit();
    };
  }

  const sendCodeBtn = document.getElementById('sendSignupCodeBtn');
  if (sendCodeBtn) {
    sendCodeBtn.onclick = async (e) => {
      e.preventDefault();
      await sendSignupVerificationCode();
    };
  }

  const forgotForm = document.getElementById('forgotForm');
  if (forgotForm) {
    forgotForm.onsubmit = async (e) => {
      e.preventDefault();
      await handleForgotSubmit();
    };
  }

  const forgotLink = document.getElementById('authForgotLink');
  if (forgotLink) {
    forgotLink.onclick = (e) => {
      e.preventDefault();
      window.location.href = 'auth/forgot-password.html';
    };
  }
  
  document.getElementById('goToSignUpLink').onclick = (e) => {
    e.preventDefault();
    showAuthView('signup');
  };
  
  document.getElementById('goToSignInLink').onclick = (e) => {
    e.preventDefault();
    showAuthView('signin');
  };

  const goToForgotBtn = document.getElementById('goToSignInFromForgotLink');
  if (goToForgotBtn) {
    goToForgotBtn.onclick = (e) => {
      e.preventDefault();
      showAuthView('signin');
    };
  }

  document.getElementById('signupRole').onchange = (e) => {
    const childProfileGroup = document.getElementById('signupChildProfileGroup');
    if (e.target.value === 'child') {
      childProfileGroup.classList.remove('hidden');
      document.getElementById('signupChildProfileId').required = true;
    } else {
      childProfileGroup.classList.add('hidden');
      document.getElementById('signupChildProfileId').required = false;
    }
  };

  const resetBtn = document.getElementById('forgotResetPasswordBtn');
  if (resetBtn) {
    resetBtn.onclick = async () => {
      await handleResetPasswordSubmit();
    };
  }

  const logoutBtn = document.getElementById('parentLogoutBtn');
  if (logoutBtn) {
    logoutBtn.onclick = async (e) => {
      e.preventDefault();
      await handleLogOut();
    };
  }

  const childSignOutBtn = document.getElementById('childSignOutBtn');
  if (childSignOutBtn) {
    childSignOutBtn.onclick = async (e) => {
      e.preventDefault();
      await handleLogOut();
    };
  }
}

function showAuthView(viewName) {
  if (viewName === 'forgot') {
    window.location.href = 'auth/forgot-password.html';
    return;
  }
  const views = ['role', 'signin', 'child-pin', 'signup', 'forgot'];
  views.forEach(v => {
    const el = document.getElementById(`auth-${v}-view`);
    if (el) el.classList.add('hidden');
  });

  const forgotResetGroup = document.getElementById('forgotResetGroup');
  if (forgotResetGroup) forgotResetGroup.classList.add('hidden');
  
  const forgotEmailGroup = document.getElementById('forgotEmailGroup');
  if (forgotEmailGroup) forgotEmailGroup.classList.remove('hidden');
  
  const forgotSubmitBtn = document.getElementById('forgotSubmitBtn');
  if (forgotSubmitBtn) forgotSubmitBtn.classList.remove('hidden');

  const signinError = document.getElementById('signinErrorMsg');
  if (signinError) signinError.classList.add('hidden');
  
  const signupError = document.getElementById('signupErrorMsg');
  if (signupError) signupError.classList.add('hidden');

  const childPinError = document.getElementById('childPinAuthErrorMsg');
  if (childPinError) childPinError.classList.add('hidden');

  const forgotError = document.getElementById('forgotErrorMsg');
  if (forgotError) forgotError.classList.add('hidden');

  const forgotSuccess = document.getElementById('forgotSuccessMsg');
  if (forgotSuccess) forgotSuccess.style.display = 'none';

  if (viewName === 'child-pin') {
    populateChildPinProfiles();
    const pinInput = document.getElementById('childAuthPinInput');
    if (pinInput) pinInput.value = '';
  }

  const targetView = document.getElementById(`auth-${viewName}-view`);
  if (targetView) targetView.classList.remove('hidden');
}

function populateSignupChildProfiles() {
  const select = document.getElementById('signupChildProfileId');
  if (!select) return;
  select.innerHTML = '';
  
  if (state && state.profiles) {
    state.profiles.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.innerText = p.name;
      select.appendChild(opt);
    });
  }
}

function populateChildPinProfiles() {
  const select = document.getElementById('childProfileAuthSelect');
  if (!select) return;
  select.innerHTML = '';
  
  if (state && state.profiles && state.profiles.length > 0) {
    state.profiles.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.innerText = `${p.name} (Age ${p.age})`;
      select.appendChild(opt);
    });
  } else {
    const opt = document.createElement('option');
    opt.value = 'profile_1';
    opt.innerText = 'Leo (Age 6)';
    select.appendChild(opt);
  }
}

async function handleChildPinSubmit() {
  const select = document.getElementById('childProfileAuthSelect');
  const profileId = select ? select.value : null;
  const pinInput = document.getElementById('childAuthPinInput');
  const pin = pinInput ? pinInput.value.trim() : '';
  const errMsg = document.getElementById('childPinAuthErrorMsg');

  if (!pin) {
    if (errMsg) {
      errMsg.innerText = "Please enter 4-digit PIN.";
      errMsg.classList.remove('hidden');
    }
    return;
  }

  if (errMsg) errMsg.classList.add('hidden');

  let result = null;
  if (window.electronAPI.verifyChildPin) {
    result = await window.electronAPI.verifyChildPin(profileId, pin);
  }
  if (!result || !result.success) {
    result = await window.electronAPI.verifyPin(pin);
  }

  if (result && result.success) {
    document.getElementById('auth-container').classList.add('hidden');
    document.querySelector('.dashboard-container').classList.add('hidden');
    
    const childProfile = (state && state.profiles) ? state.profiles.find(p => p.id === profileId) || state.profiles[0] : null;
    if (childProfile) {
      activeChildPreviewProfile = childProfile;
    }
    openChildPreview(true);
    showToast("Child Learning Zone 🌟", `Welcome, ${childProfile ? childProfile.name : 'Learner'}!`);
  } else {
    if (errMsg) {
      errMsg.innerText = "Incorrect 4-Digit PIN. Please enter the PIN configured in Parent Settings.";
      errMsg.classList.remove('hidden');
    }
  }
}

async function handleSignInSubmit() {
  const email = document.getElementById('signinEmail').value.trim();
  const password = document.getElementById('signinPassword').value;
  const errMsg = document.getElementById('signinErrorMsg');

  if (!email || !password) {
    if (errMsg) {
      errMsg.innerText = "Please fill in all required fields.";
      errMsg.classList.remove('hidden');
    }
    return;
  }

  if (errMsg) errMsg.classList.add('hidden');

  let userObj = { id: 'parent-1', name: email.split('@')[0] || 'Parent', email, role: 'parent' };
  
  if (window.electronAPI && window.electronAPI.authenticateUser) {
    try {
      const res = await window.electronAPI.authenticateUser(email, password);
      if (res && res.user) userObj = res.user;
    } catch (e) {}
  }

  if (!state) state = {};
  state.currentUser = userObj;
  await saveState();

  document.getElementById('auth-container').classList.add('hidden');
  document.querySelector('.dashboard-container').classList.remove('hidden');
  document.body.classList.remove('standalone-child-mode');
  toggleModal('childViewModal', false);
  switchTab('dashboard');
  showToast("Signed In 🌟", `Welcome back, ${userObj.name}!`);
}

async function sendSignupVerificationCode() {
  const email = document.getElementById('signupEmail').value.trim();
  const errMsg = document.getElementById('signupErrorMsg');
  const codeGroup = document.getElementById('signupCodeGroup');
  const successMsg = document.getElementById('signupCodeSuccessMsg');

  if (window.Validator && !window.Validator.validateEmail(email)) {
    if (errMsg) {
      errMsg.innerText = "Please enter a valid email address (e.g. user@domain.com).";
      errMsg.classList.remove('hidden');
    }
    return;
  }

  if (errMsg) errMsg.classList.add('hidden');

  if (window.AuthApp) {
    window.location.href = `/auth/signup.html`;
    return;
  }

  const result = await window.electronAPI.sendSignupCode(email);
  if (result.success) {
    if (codeGroup) codeGroup.classList.remove('hidden');
    if (successMsg) {
      successMsg.innerHTML = `Verification Code Sent to <strong>${email}</strong>!<br>Code: <strong style="font-size:16px; color:var(--color-primary);">${result.code}</strong>`;
      successMsg.style.display = 'block';
    }
    showToast("Verification Code Sent", `Use code ${result.code} to complete registration.`);
  } else {
    if (errMsg) {
      errMsg.innerText = result.message;
      errMsg.classList.remove('hidden');
    }
  }
}

async function handleSignUpSubmit() {
  const name = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value;
  const confirmPassword = document.getElementById('signupConfirmPassword').value;
  const role = document.getElementById('signupRole').value;
  const errMsg = document.getElementById('signupErrorMsg');

  if (!name || !email || !password || !confirmPassword) {
    if (errMsg) {
      errMsg.innerText = "Please fill in all required fields.";
      errMsg.classList.remove('hidden');
    }
    return;
  }

  if (window.Validator && !window.Validator.validateEmail(email)) {
    if (errMsg) {
      errMsg.innerText = "Please enter a valid email address.";
      errMsg.classList.remove('hidden');
    }
    return;
  }

  if (window.Validator) {
    const passVal = window.Validator.validatePassword(password);
    if (!passVal.valid) {
      if (errMsg) {
        errMsg.innerText = passVal.errors[0] || "Password requirements not met.";
        errMsg.classList.remove('hidden');
      }
      return;
    }

    if (!window.Validator.validatePasswordMatch(password, confirmPassword)) {
      if (errMsg) {
        errMsg.innerText = "Passwords do not match.";
        errMsg.classList.remove('hidden');
      }
      return;
    }
  }

  if (errMsg) errMsg.classList.add('hidden');

  if (window.AuthApp) {
    const submitBtn = document.querySelector('#signupForm button[type="submit"]');
    if (window.Loader && submitBtn) window.Loader.setButtonLoading(submitBtn, true, 'Creating Account...');

    const result = await window.AuthApp.handleSignUp(name, email, password, confirmPassword, role);

    if (window.Loader && submitBtn) window.Loader.setButtonLoading(submitBtn, false);

    if (!result.success && errMsg) {
      errMsg.innerText = result.error;
      errMsg.classList.remove('hidden');
    }
    return;
  }

  const result = await window.electronAPI.registerUser(name, email, password, role, null, '1234');
  if (result.success) {
    showToast("Registration Success", "Account created! Please sign in.");
    showAuthView('signin');
    document.getElementById('signinEmail').value = email;
  } else if (errMsg) {
    errMsg.innerText = result.message;
    errMsg.classList.remove('hidden');
  }
}

let forgotOtpTimer = null;

function setupForgotOtpListeners() {
  const boxes = [
    document.getElementById('otp-digit-1'),
    document.getElementById('otp-digit-2'),
    document.getElementById('otp-digit-3'),
    document.getElementById('otp-digit-4')
  ].filter(Boolean);

  boxes.forEach((box, idx) => {
    box.addEventListener('input', (e) => {
      const val = e.target.value.replace(/[^0-9]/g, '');
      e.target.value = val;
      if (val) {
        box.classList.add('filled');
        if (idx < boxes.length - 1) {
          boxes[idx + 1].focus();
        }
      } else {
        box.classList.remove('filled');
      }
      syncForgotOtpValue();
    });

    box.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !box.value && idx > 0) {
        boxes[idx - 1].focus();
      }
    });

    box.addEventListener('paste', (e) => {
      e.preventDefault();
      const pasteData = (e.clipboardData || window.clipboardData).getData('text').trim().replace(/[^0-9]/g, '');
      if (pasteData) {
        const digits = pasteData.slice(0, 4).split('');
        digits.forEach((char, i) => {
          if (boxes[i]) {
            boxes[i].value = char;
            boxes[i].classList.add('filled');
          }
        });
        syncForgotOtpValue();
        if (boxes[Math.min(digits.length - 1, 3)]) {
          boxes[Math.min(digits.length - 1, 3)].focus();
        }
      }
    });
  });
}

function syncForgotOtpValue() {
  const code = getForgotOtpValue();
  const hiddenInput = document.getElementById('forgotResetCode');
  if (hiddenInput) hiddenInput.value = code;
}

function getForgotOtpValue() {
  const b1 = document.getElementById('otp-digit-1');
  const b2 = document.getElementById('otp-digit-2');
  const b3 = document.getElementById('otp-digit-3');
  const b4 = document.getElementById('otp-digit-4');

  if (b1 || b2 || b3 || b4) {
    return ((b1 ? b1.value : '') + (b2 ? b2.value : '') + (b3 ? b3.value : '') + (b4 ? b4.value : '')).trim();
  }
  const hiddenInput = document.getElementById('forgotResetCode');
  return hiddenInput ? hiddenInput.value.trim() : '';
}

function startForgotResendTimer(seconds = 30) {
  const btn = document.getElementById('forgotResendCodeBtn');
  if (!btn) return;
  btn.disabled = true;
  let remaining = seconds;
  btn.innerText = `Resend Code (${remaining}s)`;
  
  if (forgotOtpTimer) clearInterval(forgotOtpTimer);
  forgotOtpTimer = setInterval(() => {
    remaining--;
    if (remaining <= 0) {
      clearInterval(forgotOtpTimer);
      btn.disabled = false;
      btn.innerText = 'Resend Code';
    } else {
      btn.innerText = `Resend Code (${remaining}s)`;
    }
  }, 1000);
}

async function handleResendForgotOtp() {
  const email = document.getElementById('forgotEmail').value.trim();
  if (!email) return;
  
  if (window.Toast) window.Toast.info('Sending new verification code...');
  startForgotResendTimer(30);

  let resetCode = '1234';
  if (window.AuthApp) {
    const res = await window.AuthApp.handleForgotPassword(email);
    if (res.code) resetCode = res.code;
  }
  window.simulatedResetCode = resetCode;

  const successMsg = document.getElementById('forgotSuccessMsg');
  if (successMsg) {
    successMsg.innerHTML = `<i data-lucide="check-circle" style="width:16px;height:16px;vertical-align:middle;margin-right:4px;"></i> New reset code sent! (Demo code: <strong>${resetCode}</strong>)`;
    successMsg.style.display = 'block';
    if (window.lucide) window.lucide.createIcons();
  }
}

function toggleForgotPassVisibility() {
  const input = document.getElementById('forgotNewPassword');
  const icon = document.getElementById('forgotPassEyeIcon');
  if (!input) return;
  if (input.type === 'password') {
    input.type = 'text';
    if (icon) icon.setAttribute('data-lucide', 'eye-off');
  } else {
    input.type = 'password';
    if (icon) icon.setAttribute('data-lucide', 'eye');
  }
  if (window.lucide) window.lucide.createIcons();
}

function updateForgotPassStrength(val) {
  const bar = document.getElementById('forgotPassStrengthBar');
  if (!bar) return;
  let score = 0;
  if (val.length >= 6) score += 33;
  if (val.length >= 8) score += 33;
  if (/[A-Z]/.test(val) && /[0-9]/.test(val)) score += 34;

  bar.style.width = score + '%';
  if (score < 50) {
    bar.style.background = 'var(--color-danger)';
  } else if (score < 100) {
    bar.style.background = 'var(--color-warning)';
  } else {
    bar.style.background = 'var(--color-success)';
  }
}

async function handleForgotSubmit() {
  const email = document.getElementById('forgotEmail').value.trim();
  const errMsg = document.getElementById('forgotErrorMsg');
  const successMsg = document.getElementById('forgotSuccessMsg');

  if (!email) {
    if (errMsg) {
      errMsg.innerText = "Please enter your email address.";
      errMsg.classList.remove('hidden');
    }
    return;
  }

  if (errMsg) errMsg.classList.add('hidden');

  const submitBtn = document.getElementById('forgotSubmitBtn');
  if (window.Loader && submitBtn) window.Loader.setButtonLoading(submitBtn, true, 'Sending Code...');

  let success = true;
  let code = '1234';

  if (window.AuthApp) {
    const result = await window.AuthApp.handleForgotPassword(email);
    if (result.success) {
      code = result.code || '1234';
    } else {
      success = false;
      if (errMsg) {
        errMsg.innerText = result.error || 'Failed to request reset code.';
        errMsg.classList.remove('hidden');
      }
    }
  } else if (window.electronAPI && window.electronAPI.forgotPassword) {
    const result = await window.electronAPI.forgotPassword(email);
    if (result.success) {
      code = result.code || '1234';
    }
  }

  if (window.Loader && submitBtn) window.Loader.setButtonLoading(submitBtn, false);

  if (success) {
    window.simulatedResetCode = code;
    window.forgotVerificationToken = token;
    window.forgotResetToken = null;

    document.getElementById('forgotEmailGroup').classList.add('hidden');
    document.getElementById('forgotSubmitBtn').classList.add('hidden');
    document.getElementById('forgotResetGroup').classList.remove('hidden');

    // Reset password section state (locked until OTP JWT verified)
    const newPassGrp = document.getElementById('forgotNewPasswordGroup');
    const newPassInput = document.getElementById('forgotNewPassword');
    const resetBtn = document.getElementById('forgotResetPasswordBtn');
    const statusDiv = document.getElementById('forgotOtpVerifyStatus');
    const verifyOtpBtn = document.getElementById('verifyForgotOtpBtn');

    if (newPassGrp) {
      newPassGrp.style.opacity = '0.5';
      newPassGrp.style.pointerEvents = 'none';
    }
    if (newPassInput) newPassInput.disabled = true;
    if (resetBtn) resetBtn.disabled = true;
    if (verifyOtpBtn) verifyOtpBtn.disabled = false;
    if (statusDiv) {
      statusDiv.style.display = 'none';
      statusDiv.innerHTML = '';
    }

    if (successMsg) {
      successMsg.innerHTML = `<i data-lucide="check-circle" style="width:16px;height:16px;vertical-align:middle;margin-right:4px;"></i> Reset code sent to <strong>${email}</strong>! (Demo code: <strong>${code}</strong>)`;
      successMsg.style.display = 'block';
      if (window.lucide) window.lucide.createIcons();
    }

    setupForgotOtpListeners();
    startForgotResendTimer(30);

    const firstBox = document.getElementById('otp-digit-1');
    if (firstBox) firstBox.focus();
  }
}

async function handleVerifyForgotOtp() {
  const email = document.getElementById('forgotEmail').value.trim();
  const otpCode = getForgotOtpValue();
  const errMsg = document.getElementById('forgotErrorMsg');
  const statusDiv = document.getElementById('forgotOtpVerifyStatus');
  const verifyBtn = document.getElementById('verifyForgotOtpBtn');

  if (errMsg) errMsg.classList.add('hidden');

  if (!email) {
    if (errMsg) {
      errMsg.innerText = "Email address missing. Please return to email step.";
      errMsg.classList.remove('hidden');
    }
    return;
  }

  if (!otpCode || otpCode.length < 4) {
    if (errMsg) {
      errMsg.innerText = "Please enter all 4 digits of the OTP code.";
      errMsg.classList.remove('hidden');
    }
    return;
  }

  if (window.Loader && verifyBtn) window.Loader.setButtonLoading(verifyBtn, true, 'Verifying...');

  let success = false;
  let resetToken = null;
  let message = '';

  if (window.electronAPI && window.electronAPI.verifyForgotOtp) {
    const res = await window.electronAPI.verifyForgotOtp(email, otpCode, window.forgotVerificationToken);
    if (res.success) {
      success = true;
      resetToken = res.resetToken;
      message = res.message || 'Verification Code Authenticated!';
    } else {
      message = res.error || 'Invalid verification code or token expired.';
    }
  } else {
    // Development fallback check against simulated reset code
    if (otpCode === (window.simulatedResetCode || '1234')) {
      success = true;
      resetToken = 'simulated_jwt_reset_token_' + Date.now();
      message = 'Verification Code Authenticated!';
    } else {
      message = 'Invalid verification code. Please enter the code sent to your email.';
    }
  }

  if (window.Loader && verifyBtn) window.Loader.setButtonLoading(verifyBtn, false);

  if (success) {
    window.forgotResetToken = resetToken;

    if (statusDiv) {
      statusDiv.className = 'auth-success';
      statusDiv.style.background = '#ECFDF5';
      statusDiv.style.color = '#065F46';
      statusDiv.style.border = '1px solid #A7F3D0';
      statusDiv.innerHTML = `<i data-lucide="shield-check" style="width:14px;height:14px;vertical-align:middle;margin-right:4px;"></i> ${message}`;
      statusDiv.style.display = 'block';
      if (window.lucide) window.lucide.createIcons();
    }

    // Enable / Unlock New Password Section
    const newPassGrp = document.getElementById('forgotNewPasswordGroup');
    const newPassInput = document.getElementById('forgotNewPassword');
    const resetBtn = document.getElementById('forgotResetPasswordBtn');

    if (newPassGrp) {
      newPassGrp.style.opacity = '1';
      newPassGrp.style.pointerEvents = 'auto';
    }
    if (newPassInput) {
      newPassInput.disabled = false;
      newPassInput.focus();
    }
    if (resetBtn) resetBtn.disabled = false;

    if (window.Toast) window.Toast.success("Verification code authenticated! Enter your new password.");
  } else {
    if (statusDiv) {
      statusDiv.className = 'auth-error';
      statusDiv.style.background = '#FEF2F2';
      statusDiv.style.color = '#991B1B';
      statusDiv.style.border = '1px solid #FCA5A5';
      statusDiv.innerHTML = `<i data-lucide="alert-circle" style="width:14px;height:14px;vertical-align:middle;margin-right:4px;"></i> ${message}`;
      statusDiv.style.display = 'block';
      if (window.lucide) window.lucide.createIcons();
    }
  }
}

async function handleResetPasswordSubmit() {
  const email = document.getElementById('forgotEmail').value.trim();
  const otpCode = getForgotOtpValue();
  const newPassword = document.getElementById('forgotNewPassword').value;
  const errMsg = document.getElementById('forgotErrorMsg');

  if (errMsg) errMsg.classList.add('hidden');

  if (!window.forgotResetToken) {
    await handleVerifyForgotOtp();
    if (!window.forgotResetToken) return;
  }

  if (!newPassword || newPassword.length < 6) {
    if (errMsg) {
      errMsg.innerText = "Password must be at least 6 characters long.";
      errMsg.classList.remove('hidden');
    }
    return;
  }

  const submitBtn = document.getElementById('forgotResetPasswordBtn');
  if (window.Loader && submitBtn) window.Loader.setButtonLoading(submitBtn, true, 'Updating...');

  let success = true;
  if (window.electronAPI && window.electronAPI.resetPassword) {
    const result = await window.electronAPI.resetPassword(email, window.forgotResetToken, newPassword);
    if (!result.success) {
      success = false;
      if (errMsg) {
        errMsg.innerText = result.error || 'Failed to reset password.';
        errMsg.classList.remove('hidden');
      }
    }
  } else if (window.AuthApp) {
    const result = await window.AuthApp.handleResetPassword(newPassword, newPassword);
    if (!result.success) {
      success = false;
      if (errMsg) {
        errMsg.innerText = result.error || 'Failed to reset password.';
        errMsg.classList.remove('hidden');
      }
    }
  }

  if (window.Loader && submitBtn) window.Loader.setButtonLoading(submitBtn, false);

  if (success) {
    if (window.Toast) window.Toast.success("Password reset successfully! Please sign in with your new password.");
    showAuthView('signin');
    if (email) document.getElementById('signinEmail').value = email;
  }
}

// ==========================================
// APPROVED APPS & TASKS PAGE RENDERING & HANDLERS
// ==========================================
function renderAppsAndTasks(profile) {
  renderParentApprovedApps();
  renderParentTasks(profile);
  renderParentRewards(profile);
}

function renderParentApprovedApps() {
  const grid = document.getElementById('parentApprovedAppsGrid');
  if (!grid) return;
  grid.innerHTML = '';

  const apps = state.approvedApps || [];
  if (apps.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; color: var(--color-text-muted); font-size: 13px; padding: 24px;">
        <i data-lucide="globe" style="width: 32px; height: 32px; color: var(--color-primary); margin-bottom: 8px;"></i>
        <p>No web applications or links added yet. Click <strong>"Add Web App / Link"</strong> with the Globe icon to add allowed websites.</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  apps.forEach(app => {
    const card = document.createElement('div');
    card.className = 'app-card';
    card.style.cssText = 'background: white; border: 1px solid var(--color-border); border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 10px; box-shadow: var(--shadow-sm);';
    card.innerHTML = `
      <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 10px;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="width: 38px; height: 38px; border-radius: 10px; background: #F8FAFC; border: 1px solid #E2E8F0; display: flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0; padding: 4px;">
            <img src="${getFaviconUrl(app.url, app.icon)}" alt="${app.title}" style="width: 26px; height: 26px; object-fit: contain; border-radius: 4px;" onerror="this.onerror=null; this.src='https://www.google.com/s2/favicons?domain=google.com&sz=128'">
          </div>
          <div>
            <h4 style="font-size: 14px; font-weight: 700; color: var(--color-text-title); margin-bottom: 2px;">${app.title}</h4>
            <span style="font-size: 10px; color: var(--color-primary); font-weight: 700; background: #ECFDF5; padding: 2px 6px; border-radius: 6px;">${app.category || 'Education'}</span>
          </div>
        </div>
        <button type="button" class="btn btn-danger-light btn-sm" onclick="window.removeApprovedApp('${app.id}');" style="padding: 3px 6px; min-width: auto;" title="Remove App">
          <i data-lucide="trash-2" style="width: 13px; height: 13px;"></i>
        </button>
      </div>
      <p style="font-size: 11px; color: var(--color-text-muted); margin: 0; line-height: 1.4;">${app.description || 'Approved Web Link'}</p>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: auto; padding-top: 6px; border-top: 1px dashed var(--color-border);">
        <span style="font-size: 10px; color: #94A3B8; text-overflow: ellipsis; overflow: hidden; white-space: nowrap; max-width: 140px;">${app.url}</span>
        <button type="button" class="btn btn-secondary btn-sm" onclick="openLink('${app.url}');" style="padding: 4px 8px; font-size: 10px; font-weight: 700; display: inline-flex; align-items: center; gap: 4px;">
          <i data-lucide="external-link" style="width: 11px; height: 11px;"></i> Test Open
        </button>
      </div>
    `;
    grid.appendChild(card);
  });
  lucide.createIcons();
}

async function handleAddAppSubmit() {
  const title = document.getElementById('newAppTitle').value.trim();
  const url = document.getElementById('newAppUrl').value.trim();
  const category = document.getElementById('newAppCategory').value;
  const description = document.getElementById('newAppDescription').value.trim();

  if (!title || !url) {
    showToast("Input Required", "Please provide a Title and URL for the Web App.");
    return;
  }

  let formattedUrl = url;
  if (!/^https?:\/\//i.test(formattedUrl)) {
    formattedUrl = 'https://' + formattedUrl;
  }

  state = await window.electronAPI.addApprovedApp({
    title,
    url: formattedUrl,
    category,
    description,
    icon: 'globe'
  });

  toggleModal('addAppModal', false);
  document.getElementById('newAppTitle').value = '';
  document.getElementById('newAppUrl').value = '';
  document.getElementById('newAppDescription').value = '';

  showToast("Web App Approved! 🌐", `'${title}' has been added with a Globe icon and is now accessible to children.`);
  renderApp();
}

async function removeApprovedApp(appId) {
  state = await window.electronAPI.removeApprovedApp(appId);
  showToast("App Removed", "Web App link removed from allowed list.");
  renderApp();
}
window.removeApprovedApp = removeApprovedApp;

function renderParentTasks(profile) {
  const container = document.getElementById('parentTaskList');
  if (!container) return;
  container.innerHTML = '';

  const tasks = profile.tasks || [];
  if (tasks.length === 0) {
    container.innerHTML = '<div style="text-align: center; color: var(--color-text-muted); font-size: 13px; padding: 20px;">No tasks assigned yet. Click "Add Task / Exercise" above.</div>';
    return;
  }

  tasks.forEach(task => {
    const card = document.createElement('div');
    card.style.cssText = 'background: white; border: 1px solid var(--color-border); border-radius: 10px; padding: 12px; display: flex; align-items: center; justify-content: space-between; gap: 12px; box-shadow: var(--shadow-sm);';
    
    const isCompleted = task.status === 'completed';
    card.innerHTML = `
      <div style="display: flex; align-items: center; gap: 12px;">
        <div style="width: 34px; height: 34px; border-radius: 8px; background: ${isCompleted ? '#ECFDF5' : '#EFF6FF'}; color: ${isCompleted ? '#10B981' : '#3B82F6'}; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0;">
          <i data-lucide="${isCompleted ? 'check-circle' : 'circle'}"></i>
        </div>
        <div>
          <h4 style="font-size: 13px; font-weight: 700; color: var(--color-text-title); margin-bottom: 2px;">${task.title}</h4>
          <span style="font-size: 11px; color: var(--color-text-muted);">${task.category} • <strong style="color:#F59E0B;">⭐ ${task.stars} Stars</strong></span>
        </div>
      </div>
      <div style="display: flex; align-items: center; gap: 8px;">
        <span class="badge" style="background: ${isCompleted ? '#ECFDF5' : '#FEF3C7'}; color: ${isCompleted ? '#059669' : '#D97706'};">${isCompleted ? 'Completed' : 'Pending'}</span>
        <button type="button" class="btn btn-danger-light btn-sm" onclick="window.deleteParentTask('${task.id}');" style="padding: 4px 8px;" title="Delete Task">
          <i data-lucide="trash-2" style="width: 12px; height: 12px;"></i>
        </button>
      </div>
    `;
    container.appendChild(card);
  });
  lucide.createIcons();
}

async function handleAddTaskSubmit() {
  const profile = getActiveProfile();
  if (!profile) return;

  const title = document.getElementById('newTaskTitle').value.trim();
  const category = document.getElementById('newTaskCategory').value;
  const stars = parseInt(document.getElementById('newTaskStars').value) || 50;
  const type = document.getElementById('newTaskType').value;
  const description = document.getElementById('newTaskDescription').value.trim();
  const question = document.getElementById('newTaskQuestion').value.trim();
  const optionsRaw = document.getElementById('newTaskOptions').value.trim();
  const correctAnswer = document.getElementById('newTaskCorrectAnswer').value.trim();

  if (!title) {
    showToast("Input Required", "Please provide a task title.");
    return;
  }

  const options = optionsRaw ? optionsRaw.split(',').map(o => o.trim()) : ['Option A', 'Option B', 'Option C', 'Option D'];

  state = await window.electronAPI.addTask(profile.id, {
    title,
    category,
    stars,
    type,
    description: description || `Complete '${title}' to earn ${stars} stars!`,
    question: question || `What is the correct answer for ${title}?`,
    options,
    correctAnswer: correctAnswer || (options[0] || 'Option A')
  });

  toggleModal('addTaskModal', false);
  document.getElementById('newTaskTitle').value = '';
  document.getElementById('newTaskDescription').value = '';

  showToast("Task Assigned! 🎯", `'${title}' assigned to ${profile.name} for ${stars} stars.`);
  renderApp();
}

async function deleteParentTask(taskId) {
  const profile = getActiveProfile();
  if (profile) {
    state = await window.electronAPI.deleteTask(profile.id, taskId);
    showToast("Task Deleted", "Task removed from profile.");
    renderApp();
  }
}
window.deleteParentTask = deleteParentTask;

function renderParentRewards(profile) {
  const container = document.getElementById('parentRewardList');
  if (!container) return;
  container.innerHTML = '';

  const rewards = profile.rewards || [];
  if (rewards.length === 0) {
    container.innerHTML = '<div style="text-align: center; color: var(--color-text-muted); font-size: 12px; padding: 16px;">No rewards set up yet.</div>';
    return;
  }

  rewards.forEach(rew => {
    const item = document.createElement('div');
    item.style.cssText = 'background: white; border: 1px solid var(--color-border); border-radius: 8px; padding: 8px 12px; display: flex; align-items: center; justify-content: space-between; font-size: 12px;';
    item.innerHTML = `
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 14px;">🎁</span>
        <div>
          <strong style="color: var(--color-text-title); display: block;">${rew.title}</strong>
          <span style="color: #F59E0B; font-weight: 700; font-size: 11px;">⭐ ${rew.cost} Stars</span>
        </div>
      </div>
    `;
    container.appendChild(item);
  });
}

async function handleAddRewardSubmit() {
  const profile = getActiveProfile();
  if (!profile) return;

  const title = document.getElementById('newRewardTitle').value.trim();
  const cost = parseInt(document.getElementById('newRewardCost').value) || 100;
  const type = document.getElementById('newRewardType').value;
  const amount = parseInt(document.getElementById('newRewardAmount').value) || 20;

  if (!title) {
    showToast("Input Required", "Please enter a reward title.");
    return;
  }

  state = await window.electronAPI.addReward(profile.id, {
    title,
    cost,
    type,
    amount,
    icon: type === 'screen_time' ? 'clock' : 'gift'
  });

  toggleModal('addRewardModal', false);
  document.getElementById('newRewardTitle').value = '';

  showToast("Reward Added! 🎁", `'${title}' added to rewards shop for ${cost} stars.`);
  renderApp();
}

// ==========================================
// TWO-WAY MESSAGING RENDERING & HANDLERS
// ==========================================
function renderMessaging(profile) {
  const box = document.getElementById('parentChatMessagesBox');
  if (!box) return;
  box.innerHTML = '';

  document.getElementById('chatChildName').innerText = `Chat with ${profile.name}`;
  document.getElementById('chatChildAvatar').innerText = profile.name.charAt(0);

  const msgs = profile.messages || [];
  if (msgs.length === 0) {
    box.innerHTML = '<div style="text-align: center; color: var(--color-text-muted); font-size: 13px; margin: auto;">No messages yet. Send a note to your child!</div>';
    return;
  }

  msgs.slice().reverse().forEach(m => {
    const isParent = m.sender === 'parent';
    const bubble = document.createElement('div');
    bubble.style.cssText = `
      align-self: ${isParent ? 'flex-end' : 'flex-start'};
      max-width: 75%;
      background: ${isParent ? 'var(--color-primary)' : 'white'};
      color: ${isParent ? 'white' : 'var(--color-text-title)'};
      padding: 10px 14px;
      border-radius: 14px;
      font-size: 13px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.05);
      border: ${isParent ? 'none' : '1px solid var(--color-border)'};
    `;
    bubble.innerHTML = `
      <div style="font-size: 11px; opacity: 0.8; margin-bottom: 3px; font-weight: 700;">${isParent ? 'Parent' : profile.name} • ${m.timestamp}</div>
      <div>${m.text}</div>
    `;
    box.appendChild(bubble);
  });

  box.scrollTop = box.scrollHeight;
}

async function sendParentMessage() {
  const profile = getActiveProfile();
  if (!profile) return;
  const input = document.getElementById('parentChatInput');
  const text = input.value.trim();
  if (!text) return;

  state = await window.electronAPI.sendChatMessage(profile.id, 'parent', text);
  input.value = '';
  renderApp();
}
window.sendParentMessage = sendParentMessage;

async function sendParentQuickNote(text) {
  const profile = getActiveProfile();
  if (!profile) return;
  state = await window.electronAPI.sendChatMessage(profile.id, 'parent', text);
  showToast("Message Dispatched 💬", `Sent note to ${profile.name}: "${text}"`);
  renderApp();
}
window.sendParentQuickNote = sendParentQuickNote;

// ==========================================
// CHILD HUB TAB SWITCHING & RENDERING
// ==========================================
function switchChildViewTab(tab) {
  const catalogBody = document.getElementById('childPreviewCatalogBody');
  const playerView = document.getElementById('childPreviewPlayerView');
  const blockedView = document.getElementById('childPreviewBlockedView');
  const settingsView = document.getElementById('childPreviewSettingsView');
  const appsBody = document.getElementById('childPreviewAppsBody');
  const tasksBody = document.getElementById('childPreviewTasksBody');
  const awardsBody = document.getElementById('childPreviewAwardsBody');
  const chatBody = document.getElementById('childPreviewChatBody');

  const profile = activeChildPreviewProfile || getActiveProfile();

  const aiTutorBody = document.getElementById('childPreviewAiTutorBody');

  // Hide all bodies
  [catalogBody, playerView, blockedView, settingsView, appsBody, tasksBody, awardsBody, chatBody, aiTutorBody].forEach(b => {
    if (b) b.classList.add('hidden');
  });

  // Update tab button styles
  const container = document.getElementById('childNavTabsContainer');
  if (container) {
    container.querySelectorAll('.child-nav-btn').forEach(btn => {
      btn.style.background = 'white';
      btn.style.color = 'var(--color-text-title)';
      btn.style.border = '1px solid var(--color-border)';
    });
  }

  if (tab === 'home') {
    const homeBtn = document.getElementById('childNavHomeBtn');
    if (homeBtn) { homeBtn.style.background = 'var(--color-primary)'; homeBtn.style.color = 'white'; homeBtn.style.border = 'none'; }
    if (catalogBody) catalogBody.classList.remove('hidden');
  } else if (tab === 'apps') {
    const appsBtn = document.getElementById('childNavAppsBtn');
    if (appsBtn) { appsBtn.style.background = '#10B981'; appsBtn.style.color = 'white'; appsBtn.style.border = 'none'; }
    if (appsBody) { appsBody.classList.remove('hidden'); renderChildApprovedApps(profile); }
  } else if (tab === 'tasks') {
    const tasksBtn = document.getElementById('childNavTasksBtn');
    if (tasksBtn) { tasksBtn.style.background = '#3B82F6'; tasksBtn.style.color = 'white'; tasksBtn.style.border = 'none'; }
    if (tasksBody) { tasksBody.classList.remove('hidden'); renderChildTasks(profile); }
  } else if (tab === 'awards') {
    const awardsBtn = document.getElementById('childNavAwardsBtn');
    if (awardsBtn) { awardsBtn.style.background = '#F59E0B'; awardsBtn.style.color = 'white'; awardsBtn.style.border = 'none'; }
    if (awardsBody) { awardsBody.classList.remove('hidden'); renderChildAwards(profile); }
  } else if (tab === 'chat') {
    const chatBtn = document.getElementById('childNavChatBtn');
    if (chatBtn) { chatBtn.style.background = '#EC4899'; chatBtn.style.color = 'white'; chatBtn.style.border = 'none'; }
    if (chatBody) { chatBody.classList.remove('hidden'); renderChildChat(profile); }
  } else if (tab === 'ai-tutor') {
    const aiTutorBtn = document.getElementById('childNavAiTutorBtn');
    if (aiTutorBtn) { aiTutorBtn.style.background = '#8B5CF6'; aiTutorBtn.style.color = 'white'; aiTutorBtn.style.border = 'none'; }
    if (aiTutorBody) aiTutorBody.classList.remove('hidden');
  } else if (tab === 'settings') {
    const settingsBtn = document.getElementById('childNavSettingsBtn');
    if (settingsBtn) { settingsBtn.style.background = 'var(--color-primary)'; settingsBtn.style.color = 'white'; settingsBtn.style.border = 'none'; }
    if (settingsView) {
      settingsView.classList.remove('hidden');
      if (profile) {
        document.getElementById('childSettingsNameVal').innerText = profile.name;
        document.getElementById('childSettingsLimitVal').innerText = `${profile.rules.screenTimeLimit} Minutes`;
        document.getElementById('childSettingsPolicyVal').innerText = profile.activePolicy === 'only-approved' ? 'Whitelist Only' : 'Filtered Content';
      }
    }
  }
  lucide.createIcons();
}

// ==========================================
// FULL CHATGPT APP ENGINE FOR CHILDREN
// ==========================================
let chatGptConversationHistory = [];
let currentChatGptPersona = 'sparky';

const chatGptPersonas = {
  sparky: 'You are Sparky, an encouraging, safe, and enthusiastic AI Tutor for kids. Keep explanations simple, engaging, age-appropriate, positive, and educational. Use emojis, break down concepts step-by-step, and reward curious thinking.',
  science: 'You are Professor Science, a brilliant, fun, and curious scientist explaining physics, chemistry, biology, and astronomy to young minds. Use real-world analogies, experiments, and fun science facts.',
  coder: 'You are CodeCraft Coach, an expert programming tutor for kids teaching Python, HTML/CSS, Scratch block coding, and logic with clean code blocks and fun explanations.',
  story: 'You are an imaginative storyteller creating exciting, educational, and inspiring adventures for children with interactive choices.'
};

function setChatGptPersona(personaKey) {
  if (chatGptPersonas[personaKey]) {
    currentChatGptPersona = personaKey;
    showToast("Persona Updated 🤖", `ChatGPT is now acting as ${personaKey.toUpperCase()}!`);
  }
}
window.setChatGptPersona = setChatGptPersona;

function clearChatGptHistory() {
  chatGptConversationHistory = [];
  renderChatGptMessages();
  showToast("New Chat Started ✨", "ChatGPT conversation history cleared.");
}
window.clearChatGptHistory = clearChatGptHistory;

function renderChatGptMessages() {
  const box = document.getElementById('aiTutorMessagesBox');
  const keyStatus = document.getElementById('chatGptKeyStatus');
  if (!box) return;
  box.innerHTML = '';

  const apiKey = (state && state.openAiKey) ? state.openAiKey.trim() : '';
  if (keyStatus) {
    keyStatus.innerText = apiKey ? 'OpenAI API Key Active (GPT-4o/3.5)' : 'Using Smart Kid AI Engine (No Key Set)';
    keyStatus.style.color = apiKey ? '#10A37F' : '#F59E0B';
  }

  if (chatGptConversationHistory.length === 0) {
    box.innerHTML = `
      <div style="text-align: center; margin: auto; max-width: 400px; padding: 20px;">
        <div style="width: 48px; height: 48px; border-radius: 12px; background: #10A37F; color: white; display: flex; align-items: center; justify-content: center; margin: 0 auto 12px; font-size: 24px; font-weight: 800;">
          ⚡
        </div>
        <h3 style="font-size: 18px; font-weight: 800; color: white; margin-bottom: 6px;">Welcome to ChatGPT for Kids</h3>
        <p style="font-size: 12px; color: #C5C5D2; line-height: 1.5;">Ask any question about Math, Science, Coding, Space, or Creative Writing! Your tutor is powered by OpenAI API.</p>
      </div>
    `;
    return;
  }

  chatGptConversationHistory.forEach(msg => {
    const isUser = msg.role === 'user';
    const card = document.createElement('div');
    card.style.cssText = `
      display: flex;
      gap: 12px;
      padding: 14px;
      border-radius: 12px;
      background: ${isUser ? '#343541' : '#444654'};
      border: 1px solid ${isUser ? '#4D4D4F' : '#565869'};
      max-width: 90%;
      align-self: ${isUser ? 'flex-end' : 'flex-start'};
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    `;

    card.innerHTML = `
      <div style="width: 28px; height: 28px; border-radius: 6px; background: ${isUser ? '#3B82F6' : '#10A37F'}; color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 13px; flex-shrink: 0;">
        ${isUser ? 'K' : '🤖'}
      </div>
      <div style="flex: 1; font-size: 13px; line-height: 1.6; color: #ECECF1;">
        <div style="font-size: 11px; font-weight: 700; color: ${isUser ? '#93C5FD' : '#A7F3D0'}; margin-bottom: 4px;">${isUser ? 'Student' : 'ChatGPT Tutor'}</div>
        <div>${formatChatGptContent(msg.content)}</div>
      </div>
    `;
    box.appendChild(card);
  });

  box.scrollTop = box.scrollHeight;
}

function formatChatGptContent(content) {
  let safe = escapeHtml(content);
  // Code blocks ```code```
  safe = safe.replace(/```([\s\S]*?)```/g, (match, p1) => {
    return `<pre style="background: #1E1E1E; border: 1px solid #4D4D4F; border-radius: 8px; padding: 10px; margin: 8px 0; overflow-x: auto; color: #569CD6; font-family: monospace; font-size: 12px;"><code>${p1.trim()}</code></pre>`;
  });
  // Bold **text**
  safe = safe.replace(/\*\*(.*?)\*\*/g, '<strong style="color: white;">$1</strong>');
  return safe;
}

function sendAiTutorPrompt(promptText) {
  const input = document.getElementById('aiTutorInput');
  if (input) {
    input.value = promptText;
    sendAiTutorMessage();
  }
}
window.sendAiTutorPrompt = sendAiTutorPrompt;

async function sendAiTutorMessage() {
  const input = document.getElementById('aiTutorInput');
  const text = input.value.trim();
  if (!text) return;

  chatGptConversationHistory.push({ role: 'user', content: text });
  renderChatGptMessages();

  input.value = '';

  const box = document.getElementById('aiTutorMessagesBox');
  if (box) {
    const loadingCard = document.createElement('div');
    loadingCard.id = 'chatGptLoadingCard';
    loadingCard.style.cssText = 'display: flex; gap: 12px; padding: 14px; border-radius: 12px; background: #444654; border: 1px solid #565869; max-width: 90%; align-self: flex-start;';
    loadingCard.innerHTML = `
      <div style="width: 28px; height: 28px; border-radius: 6px; background: #10A37F; color: white; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 13px;">🤖</div>
      <div style="font-size: 13px; color: #C5C5D2; display: flex; align-items: center; gap: 6px;">
        <span>ChatGPT is typing...</span> ⚡
      </div>
    `;
    box.appendChild(loadingCard);
    box.scrollTop = box.scrollHeight;
  }

  const aiResponse = await fetchOpenAiChatResponse(text);

  const loader = document.getElementById('chatGptLoadingCard');
  if (loader) loader.remove();

  chatGptConversationHistory.push({ role: 'assistant', content: aiResponse });
  renderChatGptMessages();
}
window.sendAiTutorMessage = sendAiTutorMessage;

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

async function fetchOpenAiChatResponse(userPrompt) {
  const apiKey = (state && state.openAiKey) ? state.openAiKey.trim() : '';

  if (apiKey) {
    try {
      const systemPrompt = chatGptPersonas[currentChatGptPersona] || chatGptPersonas.sparky;
      const apiMessages = [
        { role: 'system', content: systemPrompt },
        ...chatGptConversationHistory
      ];

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: apiMessages,
          max_tokens: 500,
          temperature: 0.7
        })
      });

      const data = await res.json();
      if (res.ok && data.choices && data.choices[0] && data.choices[0].message) {
        return data.choices[0].message.content.trim();
      } else if (data.error) {
        return `⚠️ OpenAI Error: ${data.error.message || 'Invalid API Key or Rate Limit'}\n\nFallback: ${generateSmartKidAiResponse(userPrompt)}`;
      }
    } catch (e) {
      console.warn("OpenAI API fetch error:", e);
    }
  }

  return generateSmartKidAiResponse(userPrompt);
}

function generateSmartKidAiResponse(prompt) {
  const lower = prompt.toLowerCase();

  if (lower.includes('sky') && lower.includes('blue')) {
    return "🌌 **Great Question!**\n\nThe sky looks blue because sunlight is made of all colors of the rainbow! 🌈\n\nWhen sunlight hits Earth's atmosphere, the gases scatter blue light in all directions much more than other colors because it travels in smaller, shorter waves. This is called *Rayleigh scattering*! 🚀";
  }

  if (lower.includes('plant') || lower.includes('photosynthesis') || lower.includes('food')) {
    return "🌿 **Plants Are Super Solar Powered!**\n\nPlants make their own food through a process called **Photosynthesis**! ☀️\n\n1. They soak up sunlight with their green leaves.\n2. They drink water from their roots.\n3. They absorb carbon dioxide from the air.\n\nThen they turn it into sugar for energy and release fresh Oxygen for us to breathe! 🌬️✨";
  }

  if (lower.includes('math') || lower.includes('addition') || lower.includes('7 + 8') || lower.includes('quiz')) {
    return "📐 **Math Power!**\n\nLet's break it down together! 💡\nIf you have 7 stars ⭐ and get 8 more stars ⭐:\n7 + 8 = **15**!\n\nPro tip: 7 + 7 = 14, so 7 + 8 is just 1 more = 15! Keep up the awesome math work! 🏆";
  }

  if (lower.includes('space') || lower.includes('planet') || lower.includes('sun') || lower.includes('moon')) {
    return "🚀 **Space Fact of the Day!**\n\nDid you know that **Jupiter** is so giant that all other planets in our solar system could fit inside it at the same time? 🪐\n\nAlso, a day on Venus is longer than a year on Venus! Space is full of amazing mysteries! ⭐";
  }

  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    return "👋 **Hello there, super learner!**\n\nI'm Sparky! What fun topic are we exploring today? Science, Space, Math, Animals, or History? Ask me anything! 🤖✨";
  }

  if (lower.includes('dinosaur') || lower.includes('trex') || lower.includes('fossil')) {
    return "🦖 **Dino Discovery!**\n\nDid you know that the *Tyrannosaurus Rex* had teeth as long as a banana (up to 12 inches long)! 🍌\n\nScientists who study dinosaurs are called *Paleontologists*. You can be one too! 🔍";
  }

  return `✨ **Awesome Question!**\n\nExplaining **"${prompt}"**:\n\nThat's a fantastic thing to be curious about! Everything around us is full of science and wonder. Keep asking questions, exploring videos, and completing tasks to earn stars! ⭐\n\nIf you want to dive deeper into this, ask your parent to add a video on this topic in your catalog! 🎓🤖`;
}

function renderChildApprovedApps(profile) {
  const grid = document.getElementById('childApprovedAppsGrid');
  if (!grid) return;
  grid.innerHTML = '';

  const apps = state.approvedApps || [];
  if (apps.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; color: var(--color-text-muted); padding: 30px;">
        <i data-lucide="globe" style="width: 40px; height: 40px; color: #10B981; margin-bottom: 8px;"></i>
        <h5 style="font-size: 15px; font-weight: 700; color: var(--color-text-title);">No Web Apps Added Yet</h5>
        <p style="font-size: 12px;">Your parent hasn't added allowed web app links yet. Send a request in Chat!</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  apps.forEach(app => {
    const card = document.createElement('div');
    card.style.cssText = 'background: white; border: 2px solid #A7F3D0; border-radius: 14px; padding: 16px; display: flex; flex-direction: column; gap: 10px; box-shadow: var(--shadow-sm); transition: all 0.2s ease;';
    card.innerHTML = `
      <div style="display: flex; align-items: center; gap: 12px;">
        <div style="width: 44px; height: 44px; border-radius: 12px; background: #F8FAFC; border: 1.5px solid #E2E8F0; display: flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0; padding: 4px; box-shadow: 0 2px 6px rgba(0,0,0,0.05);">
          <img src="${getFaviconUrl(app.url, app.icon)}" alt="${app.title}" style="width: 32px; height: 32px; object-fit: contain; border-radius: 6px;" onerror="this.onerror=null; this.src='https://www.google.com/s2/favicons?domain=google.com&sz=128'">
        </div>
        <div>
          <h4 style="font-size: 15px; font-weight: 800; color: var(--color-text-title); margin-bottom: 2px;">${app.title}</h4>
          <span style="font-size: 10px; color: #059669; font-weight: 700; background: #D1E7DD; padding: 2px 8px; border-radius: 10px;">${app.category || 'Approved App'}</span>
        </div>
      </div>
      <p style="font-size: 12px; color: var(--color-text-body); margin: 0; line-height: 1.4;">${app.description || 'Allowed Web Application'}</p>
      <button type="button" class="btn btn-primary" onclick="openLink('${app.url}');" style="margin-top: 6px; width: 100%; background: linear-gradient(135deg, #10B981, #059669); border: none; font-weight: 700; font-size: 12px; display: flex; align-items: center; justify-content: center; gap: 6px;">
        <i data-lucide="globe" style="width: 14px; height: 14px;"></i>
        <span>Launch Web App</span>
      </button>
    `;
    grid.appendChild(card);
  });
  lucide.createIcons();
}

function renderChildTasks(profile) {
  const container = document.getElementById('childTaskList');
  const pill = document.getElementById('childTasksCountPill');
  if (!container) return;
  container.innerHTML = '';

  const tasks = profile.tasks || [];
  const activeCount = tasks.filter(t => t.status !== 'completed').length;
  if (pill) pill.innerText = `${activeCount} Active Tasks`;

  if (tasks.length === 0) {
    container.innerHTML = '<div style="text-align: center; color: var(--color-text-muted); padding: 30px;">All caught up! No active tasks right now.</div>';
    return;
  }

  tasks.forEach(task => {
    const isDone = task.status === 'completed';
    const card = document.createElement('div');
    card.style.cssText = `background: white; border: 1.5px solid ${isDone ? '#A7F3D0' : '#BFDBFE'}; border-radius: 14px; padding: 14px 18px; display: flex; align-items: center; justify-content: space-between; gap: 14px; box-shadow: var(--shadow-sm);`;
    
    card.innerHTML = `
      <div style="display: flex; align-items: center; gap: 14px;">
        <div style="width: 40px; height: 40px; border-radius: 12px; background: ${isDone ? '#ECFDF5' : '#EFF6FF'}; color: ${isDone ? '#10B981' : '#3B82F6'}; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;">
          <i data-lucide="${isDone ? 'check-circle-2' : 'target'}"></i>
        </div>
        <div>
          <h4 style="font-size: 14px; font-weight: 800; color: var(--color-text-title); margin-bottom: 3px;">${task.title}</h4>
          <p style="font-size: 11px; color: var(--color-text-muted); margin: 0;">${task.description || ''}</p>
        </div>
      </div>
      <div style="display: flex; align-items: center; gap: 10px; flex-shrink: 0;">
        <span style="font-size: 12px; font-weight: 800; color: #D97706; background: #FEF3C7; padding: 4px 10px; border-radius: 12px;">⭐ +${task.stars} Stars</span>
        ${isDone 
          ? `<span style="font-size: 12px; font-weight: 700; color: #059669; background: #ECFDF5; padding: 6px 12px; border-radius: 12px;">✓ Done</span>`
          : `<button type="button" class="btn btn-primary btn-sm" onclick="window.startChildTaskChallenge('${task.id}');" style="background: #3B82F6; border: none; font-weight: 700; padding: 6px 14px;">🎯 Start</button>`
        }
      </div>
    `;
    container.appendChild(card);
  });
  lucide.createIcons();
}

let activeChallengeTask = null;
let selectedChallengeOption = null;

function startChildTaskChallenge(taskId) {
  const profile = activeChildPreviewProfile || getActiveProfile();
  if (!profile || !profile.tasks) return;
  const task = profile.tasks.find(t => t.id === taskId);
  if (!task) return;

  activeChallengeTask = task;
  selectedChallengeOption = null;

  document.getElementById('challengeTaskTitle').innerText = task.title;
  document.getElementById('challengeTaskDesc').innerText = `${task.description} (Reward: ⭐ ${task.stars} Stars)`;
  document.getElementById('challengeQuestionText').innerText = task.question || task.title;

  const optionsGrid = document.getElementById('challengeOptionsGrid');
  optionsGrid.innerHTML = '';

  const options = task.options && task.options.length > 0 ? task.options : ['Complete Exercise', 'Skip'];
  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-secondary';
    btn.style.cssText = 'padding: 10px; font-size: 13px; font-weight: 700; border-radius: 10px; border: 1.5px solid var(--color-border); cursor: pointer; text-align: center;';
    btn.innerText = opt;
    btn.onclick = () => {
      optionsGrid.querySelectorAll('button').forEach(b => {
        b.style.borderColor = 'var(--color-border)';
        b.style.background = 'white';
        b.style.color = 'var(--color-text-title)';
      });
      btn.style.borderColor = '#3B82F6';
      btn.style.background = '#EFF6FF';
      btn.style.color = '#1D4ED8';
      selectedChallengeOption = opt;
      document.getElementById('submitChallengeAnswerBtn').disabled = false;
    };
    optionsGrid.appendChild(btn);
  });

  const feedback = document.getElementById('challengeFeedbackMsg');
  feedback.innerText = '';
  document.getElementById('submitChallengeAnswerBtn').disabled = true;
  document.getElementById('submitChallengeAnswerBtn').onclick = submitChildTaskChallenge;

  toggleModal('childTaskChallengeModal', true);
}
window.startChildTaskChallenge = startChildTaskChallenge;

async function submitChildTaskChallenge() {
  const profile = activeChildPreviewProfile || getActiveProfile();
  if (!profile || !activeChallengeTask || !selectedChallengeOption) return;

  const task = activeChallengeTask;
  const feedback = document.getElementById('challengeFeedbackMsg');

  const isCorrect = !task.correctAnswer || selectedChallengeOption.toLowerCase() === task.correctAnswer.toLowerCase();

  if (isCorrect) {
    feedback.style.color = '#059669';
    feedback.innerText = `🎉 Outstanding! Correct answer! You earned ${task.stars} Stars! ⭐`;
    
    state = await window.electronAPI.completeTask(profile.id, task.id);
    const updated = state.profiles.find(p => p.id === profile.id);
    if (updated) activeChildPreviewProfile = updated;

    showToast("Exercise Completed! ⭐", `You earned +${task.stars} Stars for completing '${task.title}'!`);

    setTimeout(() => {
      toggleModal('childTaskChallengeModal', false);
      switchChildViewTab('tasks');
    }, 1500);
  } else {
    feedback.style.color = '#DC2626';
    feedback.innerText = `✕ Not quite right! Try again or check with parent.`;
  }
}

function renderChildAwards(profile) {
  document.getElementById('childStarsCountDisplay').innerText = `${profile.stars || 0} Stars ⭐`;

  // Badges grid
  const badgesGrid = document.getElementById('childBadgesGrid');
  if (badgesGrid) {
    badgesGrid.innerHTML = '';
    const badges = profile.badges || [];
    if (badges.length === 0) {
      badgesGrid.innerHTML = '<div style="color: var(--color-text-muted); font-size: 12px;">No badges unlocked yet. Complete tasks to earn medals!</div>';
    } else {
      badges.forEach(b => {
        const item = document.createElement('div');
        item.style.cssText = 'background: white; border: 1.5px solid #FCD34D; border-radius: 12px; padding: 10px; text-align: center; box-shadow: var(--shadow-sm);';
        item.innerHTML = `
          <div style="font-size: 24px; margin-bottom: 4px;">🏆</div>
          <strong style="font-size: 12px; color: #92400E; display: block;">${b.title}</strong>
          <span style="font-size: 10px; color: #B45309;">${b.date}</span>
        `;
        badgesGrid.appendChild(item);
      });
    }
  }

  // Rewards shop grid
  const shopGrid = document.getElementById('childRewardsShopGrid');
  if (shopGrid) {
    shopGrid.innerHTML = '';
    const rewards = profile.rewards || [];
    if (rewards.length === 0) {
      shopGrid.innerHTML = '<div style="color: var(--color-text-muted); font-size: 12px;">No rewards available in shop.</div>';
    } else {
      rewards.forEach(rew => {
        const canAfford = (profile.stars || 0) >= rew.cost;
        const card = document.createElement('div');
        card.style.cssText = 'background: white; border: 1.5px solid var(--color-border); border-radius: 12px; padding: 12px; display: flex; flex-direction: column; justify-content: space-between; gap: 8px; box-shadow: var(--shadow-sm);';
        card.innerHTML = `
          <div>
            <span style="font-size: 20px;">🎁</span>
            <h4 style="font-size: 13px; font-weight: 800; color: var(--color-text-title); margin-top: 4px;">${rew.title}</h4>
            <span style="font-size: 11px; font-weight: 700; color: #D97706;">⭐ ${rew.cost} Stars</span>
          </div>
          <button type="button" class="btn btn-primary btn-sm" onclick="window.redeemChildReward('${rew.id}');" ${canAfford ? '' : 'disabled'} style="width: 100%; font-weight: 700; font-size: 11px; background: ${canAfford ? '#10B981' : '#CBD5E1'}; border: none;">
            ${canAfford ? 'Redeem Reward' : 'Need More Stars'}
          </button>
        `;
        shopGrid.appendChild(card);
      });
    }
  }
}

async function redeemChildReward(rewardId) {
  const profile = activeChildPreviewProfile || getActiveProfile();
  if (!profile) return;
  state = await window.electronAPI.redeemReward(profile.id, rewardId);
  const updated = state.profiles.find(p => p.id === profile.id);
  if (updated) activeChildPreviewProfile = updated;

  showToast("Reward Redeemed! 🎉", "Your parent has been notified of your redemption!");
  renderChildAwards(activeChildPreviewProfile);
}
window.redeemChildReward = redeemChildReward;

function renderChildChat(profile) {
  const box = document.getElementById('childChatMessagesBox');
  if (!box) return;
  box.innerHTML = '';

  const msgs = profile.messages || [];
  if (msgs.length === 0) {
    box.innerHTML = '<div style="text-align: center; color: var(--color-text-muted); font-size: 12px; margin: auto;">No messages yet. Send a note to your parent!</div>';
    return;
  }

  msgs.slice().reverse().forEach(m => {
    const isChild = m.sender === 'child';
    const bubble = document.createElement('div');
    bubble.style.cssText = `
      align-self: ${isChild ? 'flex-end' : 'flex-start'};
      max-width: 80%;
      background: ${isChild ? '#3B82F6' : 'white'};
      color: ${isChild ? 'white' : 'var(--color-text-title)'};
      padding: 8px 12px;
      border-radius: 12px;
      font-size: 12px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.05);
      border: ${isChild ? 'none' : '1px solid var(--color-border)'};
    `;
    bubble.innerHTML = `
      <div style="font-size: 10px; opacity: 0.8; margin-bottom: 2px; font-weight: 700;">${isChild ? 'You' : 'Parent'} • ${m.timestamp}</div>
      <div>${m.text}</div>
    `;
    box.appendChild(bubble);
  });

  box.scrollTop = box.scrollHeight;
}

async function sendChildMessage() {
  const profile = activeChildPreviewProfile || getActiveProfile();
  if (!profile) return;
  const input = document.getElementById('childChatInput');
  const text = input.value.trim();
  if (!text) return;

  state = await window.electronAPI.sendChatMessage(profile.id, 'child', text);
  const updated = state.profiles.find(p => p.id === profile.id);
  if (updated) activeChildPreviewProfile = updated;

  input.value = '';
  renderChildChat(activeChildPreviewProfile);
  showToast("Message Sent 💬", `Parent notified!`);
}
window.sendChildMessage = sendChildMessage;

async function handleLogOut() {
  console.log("Log out triggered.");
  stopRealTimeCountdownTimer();
  stopChildVideoPlayer();

  if (state) {
    state.currentUser = null;
  }
  try {
    await saveState();
  } catch (e) {}

  const dashboard = document.querySelector('.dashboard-container');
  if (dashboard) dashboard.classList.add('hidden');

  const childModal = document.getElementById('childViewModal');
  if (childModal) childModal.classList.add('hidden');

  document.body.classList.remove('standalone-child-mode');

  const authContainer = document.getElementById('auth-container');
  if (authContainer) authContainer.classList.remove('hidden');

  showAuthView('role');
  showToast("Signed Out", "You have returned to the portal selection screen.");
}

function checkSignUpPasswordStrength(val) {
  const reqBox = document.getElementById('signupPassRequirements');
  if (reqBox && val.length > 0) {
    reqBox.style.display = 'block';
  }

  const updateItem = (id, isValid, labelText) => {
    const elem = document.getElementById(id);
    if (!elem) return;
    if (isValid) {
      elem.style.color = '#10B981';
      elem.style.fontWeight = '700';
      elem.innerHTML = `<span>✓</span> ${labelText}`;
    } else {
      elem.style.color = '#94A3B8';
      elem.style.fontWeight = '400';
      elem.innerHTML = `<span>✕</span> ${labelText}`;
    }
  };

  updateItem('signup-req-len', val.length >= 8, '8+ characters');
  updateItem('signup-req-upper', /[A-Z]/.test(val), 'Uppercase (A-Z)');
  updateItem('signup-req-lower', /[a-z]/.test(val), 'Lowercase (a-z)');
  updateItem('signup-req-num', /[0-9]/.test(val), 'Number (0-9)');
  updateItem('signup-req-spec', /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(val), 'Special character (!@#$%^&*)');
}

// Expose handlers to global window scope so dynamic HTML inline onclick triggers function correctly
window.previewVideo = previewVideo;
window.resolveRequest = resolveRequest;
window.removeCreator = removeCreator;
window.unblockCreator = unblockCreator;
window.removeKeyword = removeKeyword;
window.showProfileModal = showProfileModal;
window.activateProfile = activateProfile;
window.handleLogOut = handleLogOut;
window.showAuthView = showAuthView;
window.handleSignInSubmit = handleSignInSubmit;
window.handleSignUpSubmit = handleSignUpSubmit;
window.handleForgotSubmit = handleForgotSubmit;
window.handleVerifyForgotOtp = handleVerifyForgotOtp;
window.handleResetPasswordSubmit = handleResetPasswordSubmit;
window.switchChildViewTab = switchChildViewTab;
window.sendSignupVerificationCode = sendSignupVerificationCode;
window.handleChildPinSubmit = handleChildPinSubmit;
window.checkSignUpPasswordStrength = checkSignUpPasswordStrength;
window.setupForgotOtpListeners = setupForgotOtpListeners;
window.handleResendForgotOtp = handleResendForgotOtp;
window.toggleForgotPassVisibility = toggleForgotPassVisibility;
window.updateForgotPassStrength = updateForgotPassStrength;

