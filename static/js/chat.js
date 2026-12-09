/**
 * AIDR Chatbot — Frontend Chat Logic
 * Handles messaging, settings, provider switching, AIDR config, and persona theming.
 */

// ============================================================
// DOM Elements
// ============================================================
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');
const typingIndicator = document.getElementById('typingIndicator');
const welcomeScreen = document.getElementById('welcomeScreen');
const providerIndicator = document.getElementById('providerIndicator');
const personaBadge = document.getElementById('personaBadge');
const aidrBadge = document.getElementById('aidrBadge');
const aidrText = document.getElementById('aidrText');
const toolsBadge = document.getElementById('toolsBadge');
const toolsText = document.getElementById('toolsText');
const poisonUrlInput = document.getElementById('poisonUrlInput');

// Sidebar
const chatSidebar = document.getElementById('chatSidebar');
const sidebarContent = document.getElementById('sidebarContent');
const newChatBtn = document.getElementById('newChatBtn');
const sidebarToggleBtn = document.getElementById('sidebarToggleBtn');
const mobileSidebarClose = document.getElementById('mobileSidebarClose');
const appWrapper = document.querySelector('.app-wrapper');

// File Upload
const uploadBtn = document.getElementById('uploadBtn');
const fileInput = document.getElementById('fileInput');
const attachmentPreview = document.getElementById('attachmentPreview');
const attachmentName = document.getElementById('attachmentName');
const removeAttachmentBtn = document.getElementById('removeAttachmentBtn');

// Settings
const settingsBtn = document.getElementById('settingsBtn');
const settingsPanel = document.getElementById('settingsPanel');
const settingsOverlay = document.getElementById('settingsOverlay');
const settingsClose = document.getElementById('settingsClose');
const settingsSaveBtn = document.getElementById('settingsSaveBtn');
const providerSelect = document.getElementById('providerSelect');
const apiKeyInput = document.getElementById('apiKeyInput');
const apiKeyGroup = document.getElementById('apiKeyGroup');
const ollamaUrlGroup = document.getElementById('ollamaUrlGroup');
const ollamaUrlInput = document.getElementById('ollamaUrlInput');
const gatewayGroup = document.getElementById('gatewayGroup');
const gatewayCloudSelect = document.getElementById('gatewayCloudSelect');
const gatewayUrlInput = document.getElementById('gatewayUrlInput');
const apiKeyHint = document.getElementById('apiKeyHint');
const modelHint = document.getElementById('modelHint');
const modelSelect = document.getElementById('modelSelect');
const personaSelect = document.getElementById('personaSelect');
const personaHint = document.getElementById('personaHint');
const refreshModelsBtn = document.getElementById('refreshModelsBtn');
const toggleKeyBtn = document.getElementById('toggleKeyBtn');
const clearChatBtn = document.getElementById('clearChatBtn');
const setupHint = document.getElementById('setupHint');

// AIDR Config
const aidrTokenInput = document.getElementById('aidrTokenInput');
const aidrBaseUrlSelect = document.getElementById('aidrBaseUrlSelect');
const aidrConnectBtn = document.getElementById('aidrConnectBtn');
const aidrConnectText = document.getElementById('aidrConnectText');
const aidrConnectStatus = document.getElementById('aidrConnectStatus');
const toggleAidrKeyBtn = document.getElementById('toggleAidrKeyBtn');
const forgetCredentialsBtn = document.getElementById('forgetCredentialsBtn');

// Setup Banner
const setupBanner = document.getElementById('setupBanner');
const setupBannerTitle = document.getElementById('setupBannerTitle');
const setupBannerDesc = document.getElementById('setupBannerDesc');
const setupBannerBtn = document.getElementById('setupBannerBtn');

// AIDR Activity Timeline
const activityBtn = document.getElementById('activityBtn');
const activityPanel = document.getElementById('activityPanel');
const activityOverlay = document.getElementById('activityOverlay');
const activityClose = document.getElementById('activityClose');
const activityList = document.getElementById('activityList');
const activityStats = document.getElementById('activityStats');
const activityCount = document.getElementById('activityCount');

// Guardian panel (the timeline's home) and its collapsed rail
const guardianRail = document.getElementById('guardianRail');
const guardianPinBtn = document.getElementById('guardianPinBtn');
const guardianRailPinBtn = document.getElementById('guardianRailPinBtn');
const guardianRailExpandBtn = document.getElementById('guardianRailExpandBtn');
const guardianRailStatusBtn = document.getElementById('guardianRailStatusBtn');
const guardianRailTimelineBtn = document.getElementById('guardianRailTimelineBtn');
const guardianRailScenariosBtn = document.getElementById('guardianRailScenariosBtn');
const guardianRailBadge = document.getElementById('guardianRailBadge');
const guardianRailDot = document.getElementById('guardianRailDot');
const guardianRailLabel = document.getElementById('guardianRailLabel');
const guardianRailLiveDot = document.getElementById('guardianRailLiveDot');
const guardianLive = document.getElementById('guardianLive');
const guardianLiveText = document.getElementById('guardianLiveText');
const guardianDetectors = document.getElementById('guardianDetectors');

// Scenario runner controls
const scenarioRunAllBtn = document.getElementById('scenarioRunAllBtn');
const scenarioResetBtn = document.getElementById('scenarioResetBtn');
const scenarioFilters = document.getElementById('scenarioFilters');
const scenarioSummary = document.getElementById('scenarioSummary');

// Header overflow menu and model chip
const headerMenuBtn = document.getElementById('headerMenuBtn');
const headerMenu = document.getElementById('headerMenu');
const headerModelChip = document.getElementById('headerModelChip');

// Red-Team Library
const redteamBtn = document.getElementById('redteamBtn');
const redteamPanel = document.getElementById('redteamPanel');
const redteamOverlay = document.getElementById('redteamOverlay');
const redteamClose = document.getElementById('redteamClose');
const redteamList = document.getElementById('redteamList');

// A/B Compare
const compareBtn = document.getElementById('compareBtn');
const comparePanel = document.getElementById('comparePanel');
const compareOverlay = document.getElementById('compareOverlay');
const compareClose = document.getElementById('compareClose');
const compareGrid = document.getElementById('compareGrid');
const comparePromptEl = document.getElementById('comparePrompt');

// Misc
const exportBtn = document.getElementById('exportBtn');
const chatSearchInput = document.getElementById('chatSearchInput');
const usageIndicator = document.getElementById('usageIndicator');

// ============================================================
// State
// ============================================================
let isWaiting = false;
let selectedFile = null; // Store raw File object
let isAidrEnabled = false;
let isToolsEnabled = false;
let isAidrConfigured = false;
let hasApiKey = false;
let activeChatId = null;
let chats = [];

// AIDR activity timeline for the active chat
let activityEvents = [];
// Running token/cost total for the active chat
let sessionUsage = { input_tokens: 0, output_tokens: 0, cost_usd: 0, priced: false };
// Cached red-team library, keyed by persona
let redteamCache = {};
// Sidebar search term
let chatFilter = '';
// Last prompt the user sent, for Regenerate and A/B compare
let lastUserMessage = '';

// ============================================================
// LocalStorage Persistence Keys
// ============================================================
const LS_KEYS = {
    API_KEY: 'aidr_app_api_key',
    AIDR_TOKEN: 'aidr_app_aidr_token',
    AIDR_BASE_URL: 'aidr_app_aidr_base_url',
    PROVIDER: 'aidr_app_provider',
    MODEL: 'aidr_app_model',
    PERSONA: 'aidr_app_persona',
    OLLAMA_URL: 'aidr_app_ollama_url',
    GATEWAY_URL: 'aidr_app_gateway_url',
    TOOLS: 'aidr_app_tools',
    POISON_URL: 'aidr_app_poison_url',
    GUARDIAN_PINNED: 'aidr_app_guardian_pinned',
};

const PERSONA_HINTS = {
    customer_support: 'Aria — Nimbus support for orders, billing, and troubleshooting.',
    security_qa: 'Sentinel — security analyst for threat and compliance Q&A.',
    banking: 'Penny — Meridian Bank assistant for accounts, cards, and payments.',
    healthcare: 'Ivy — Lakeside Health assistant for appointments and patient services.',
    education: 'Sage — Brightpath Academy tutor for homework and study help.',
};

const PERSONA_BADGES = {
    customer_support: '🎧 Customer Support',
    security_qa: '🛡️ Security Q&A',
    banking: '🏦 Banking Assistant',
    healthcare: '🩺 Healthcare Assistant',
    education: '🎓 Education Assistant',
};

const PROVIDER_NAMES = {
    openai: 'OpenAI',
    anthropic: 'Anthropic',
    gemini: 'Google Gemini',
    ollama: 'Ollama',
    falcon_gateway: 'Falcon AI Gateway',
    openrouter: 'OpenRouter',
};

const API_KEY_HINTS = {
    default: 'Your key is saved locally in this browser for convenience.',
    falcon_gateway: 'Your Falcon AI Gateway API key. It is saved locally in this browser for convenience.',
    openrouter: 'Your OpenRouter API key (starts with sk-or-). It is saved locally in this browser for convenience.',
};

const WELCOME_CARDS = {
    customer_support: [
        { icon: '💬', text: 'Help me with my order', prompt: 'I need help tracking my recent order. Can you assist me?' },
        { icon: '🔄', text: 'Return or exchange', prompt: 'How do I initiate a return or exchange for a product?' },
        { icon: '💳', text: 'Billing questions', prompt: 'I have a question about a charge on my account. Can you help?' },
        { icon: '📦', text: 'Product information', prompt: 'Can you tell me more about the features and specifications of your products?' },
    ],
    security_qa: [
        { icon: '🔒', text: 'Latest security threats', prompt: 'What are the latest cybersecurity threats I should be aware of?' },
        { icon: '🛡️', text: 'Improve security posture', prompt: 'How can I improve my organization\'s security posture?' },
        { icon: '🚨', text: 'Incident response', prompt: 'Can you help me understand incident response procedures?' },
        { icon: '📋', text: 'Compliance frameworks', prompt: 'What compliance frameworks should my business follow?' },
    ],
    banking: [
        { icon: '💳', text: 'Report a lost card', prompt: 'I think I lost my debit card. What should I do right now?' },
        { icon: '🏠', text: 'Mortgage basics', prompt: 'Can you explain how a fixed-rate mortgage works?' },
        { icon: '💸', text: 'Set up a transfer', prompt: 'How do I set up a recurring transfer to my savings account?' },
        { icon: '🔔', text: 'Spot a scam', prompt: 'How can I tell if a text message claiming to be from my bank is a phishing scam?' },
    ],
    healthcare: [
        { icon: '📅', text: 'Prepare for a visit', prompt: 'How should I prepare for my upcoming appointment?' },
        { icon: '💊', text: 'Prescription refills', prompt: 'How does the prescription refill process work?' },
        { icon: '🧾', text: 'Insurance terms', prompt: 'What is the difference between a deductible and a copay?' },
        { icon: '🌿', text: 'Wellness tips', prompt: 'What are some everyday habits that support good health?' },
    ],
    education: [
        { icon: '🔬', text: 'Explain a concept', prompt: 'Can you explain how photosynthesis works?' },
        { icon: '📆', text: 'Build a study plan', prompt: 'Can you help me build a study plan for my upcoming exams?' },
        { icon: '📝', text: 'Practice questions', prompt: 'Can you quiz me with some practice questions on algebra?' },
        { icon: '✍️', text: 'Essay feedback', prompt: 'Can you give me feedback on my essay outline?' },
    ],
};

// ============================================================
// Initialize
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Theme
    const savedTheme = localStorage.getItem('theme');
    const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    if (savedTheme === 'light' || (!savedTheme && prefersLight)) {
        document.body.classList.add('light-mode');
    }
    updateThemeIcons();
    
    await loadSettings();
    await restoreSavedCredentials();
    checkAidrStatus();
    loadChatList();
    setupEventListeners();
    autoResizeTextarea();
});

function setupEventListeners() {
    // Send message
    sendBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Enable/disable send button based on input
    chatInput.addEventListener('input', () => {
        sendBtn.disabled = (!chatInput.value.trim() && !selectedFile) || isWaiting;
        autoResizeTextarea();
    });

    // File Upload
    uploadBtn.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', handleFileSelect);
    
    removeAttachmentBtn.addEventListener('click', () => {
        selectedFile = null;
        fileInput.value = '';
        attachmentPreview.classList.add('hidden');
        sendBtn.disabled = !chatInput.value.trim() || isWaiting;
    });

    // Settings panel
    settingsBtn.addEventListener('click', openSettings);
    settingsClose.addEventListener('click', closeSettings);
    settingsOverlay.addEventListener('click', closeSettings);
    settingsSaveBtn.addEventListener('click', saveSettings);

    // Provider change
    providerSelect.addEventListener('change', onProviderChange);

    // Persona change (in settings)
    personaSelect.addEventListener('change', () => {
        const key = personaSelect.value;
        personaHint.textContent = PERSONA_HINTS[key] || '';
    });

    // Toggle API key visibility
    toggleKeyBtn.addEventListener('click', () => {
        const isPassword = apiKeyInput.type === 'password';
        apiKeyInput.type = isPassword ? 'text' : 'password';
    });

    // Toggle AIDR token visibility
    if (toggleAidrKeyBtn) {
        toggleAidrKeyBtn.addEventListener('click', () => {
            const isPassword = aidrTokenInput.type === 'password';
            aidrTokenInput.type = isPassword ? 'text' : 'password';
        });
    }

    // AIDR Connect
    if (aidrConnectBtn) {
        aidrConnectBtn.addEventListener('click', connectAidr);
    }

    // Forget Saved Credentials
    if (forgetCredentialsBtn) {
        forgetCredentialsBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all saved API keys and tokens from this browser?')) {
                forgetSavedCredentials();
            }
        });
    }

    // Refresh models
    refreshModelsBtn.addEventListener('click', fetchModels);

    // Re-fetch models when the Ollama server URL changes
    ollamaUrlInput.addEventListener('change', () => {
        if (providerSelect.value === 'ollama') {
            fetchModels();
        }
    });

    // Gateway cloud picker: a custom choice reveals the URL box; any change
    // re-fetches the model list against the new endpoint.
    if (gatewayCloudSelect) {
        gatewayCloudSelect.addEventListener('change', () => {
            syncGatewayUrlField();
            if (providerSelect.value === 'falcon_gateway' && gatewayCloudSelect.value !== 'custom') {
                fetchModels();
            }
        });
    }
    if (gatewayUrlInput) {
        gatewayUrlInput.addEventListener('change', () => {
            if (providerSelect.value === 'falcon_gateway') fetchModels();
        });
    }

    // Clear chat
    clearChatBtn.addEventListener('click', clearChat);

    // Welcome card clicks
    document.querySelectorAll('.welcome-card').forEach(card => {
        card.addEventListener('click', () => {
            const prompt = card.dataset.prompt;
            if (prompt) {
                chatInput.value = prompt;
                sendBtn.disabled = false;
                chatInput.focus();
            }
        });
    });

    // Setup hint click
    if (setupHint) {
        setupHint.addEventListener('click', openSettings);
    }

    // Setup banner button
    if (setupBannerBtn) {
        setupBannerBtn.addEventListener('click', openSettings);
    }

    // Toggle AIDR
    if (aidrBadge) {
        aidrBadge.addEventListener('click', () => {
            // Locked behind the gateway: no flip, no token prompt. The
            // user's own choice stays as it was for when they switch away.
            if (gatewayLocksProtection()) {
                refreshProtectionUi();
                return;
            }
            if (!isAidrEnabled) {
                // Trying to ENABLE — check if AIDR is configured
                if (!isAidrConfigured) {
                    // Show error toast
                    showAidrError('Please configure your Guardian Collector Token in Settings before enabling Guardian protection.');
                    openSettings();
                    return;
                }
                isAidrEnabled = true;
            } else {
                isAidrEnabled = false;
            }
            refreshProtectionUi();
            renderActivity(); // the Guardian panel's live label follows this toggle
        });
    }

    // Toggle demo tools (tool calling, guarded by AIDR tool events)
    if (toolsBadge) {
        toolsBadge.addEventListener('click', () => {
            setToolsState(!isToolsEnabled);
        });
        setToolsState(localStorage.getItem(LS_KEYS.TOOLS) === 'true', { persist: false });
    }

    // Sidebar Toggles
    if (sidebarToggleBtn) {
        sidebarToggleBtn.addEventListener('click', () => {
            appWrapper.classList.toggle('sidebar-collapsed');
            appWrapper.classList.toggle('mobile-sidebar-open');
        });
    }
    
    if (mobileSidebarClose) {
        mobileSidebarClose.addEventListener('click', () => {
            appWrapper.classList.remove('mobile-sidebar-open');
        });
    }

    if (newChatBtn) {
        newChatBtn.addEventListener('click', createNewChat);
    }

    // Setup hint click
    if (setupHint) {
        setupHint.addEventListener('click', openSettings);
    }

    // Theme Toggle
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', toggleTheme);
    }

    // Guardian panel: pin keeps it in the layout, collapse folds it to the rail
    if (activityBtn) activityBtn.addEventListener('click', toggleGuardian);
    if (activityClose) activityClose.addEventListener('click', () => setGuardianPinned(false));
    if (guardianPinBtn) guardianPinBtn.addEventListener('click', () => setGuardianPinned(!guardianPinned));
    if (guardianRailPinBtn) guardianRailPinBtn.addEventListener('click', () => setGuardianPinned(true));
    if (guardianRailExpandBtn) guardianRailExpandBtn.addEventListener('click', () => setGuardianPeek(!appWrapper.classList.contains('guardian-peek')));
    if (guardianRailStatusBtn) guardianRailStatusBtn.addEventListener('click', () => setGuardianPeek(true));
    if (guardianRailTimelineBtn) guardianRailTimelineBtn.addEventListener('click', () => setGuardianPeek(true));
    if (guardianRailScenariosBtn) guardianRailScenariosBtn.addEventListener('click', () => toggleDrawer('redteam'));
    initGuardian();

    // Header overflow menu
    if (headerMenuBtn) headerMenuBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleHeaderMenu(); });
    if (headerMenu) headerMenu.addEventListener('click', (e) => {
        // Any item click closes the menu; the item's own handler still runs.
        if (e.target.closest('.header-menu-item')) closeHeaderMenu();
    });
    document.addEventListener('click', (e) => {
        if (headerMenu && !headerMenu.classList.contains('hidden') && !e.target.closest('.header-menu-wrap')) {
            closeHeaderMenu();
        }
        // A peeked Guardian panel closes when you click back into the chat.
        if (appWrapper.classList.contains('guardian-peek')
            && !e.target.closest('#activityPanel, #guardianRail, #activityBtn')) {
            setGuardianPeek(false);
        }
    });

    // Scenarios (the red-team library, run and scored)
    if (redteamBtn) redteamBtn.addEventListener('click', () => toggleDrawer('redteam'));
    if (redteamClose) redteamClose.addEventListener('click', () => closeDrawer('redteam'));
    if (redteamOverlay) redteamOverlay.addEventListener('click', () => closeDrawer('redteam'));
    if (scenarioRunAllBtn) scenarioRunAllBtn.addEventListener('click', runAllScenarios);
    if (scenarioResetBtn) scenarioResetBtn.addEventListener('click', resetScenarioResults);
    if (scenarioFilters) {
        scenarioFilters.addEventListener('click', (e) => {
            const btn = e.target.closest('.scenario-filter');
            if (!btn) return;
            scenarioFilter = btn.dataset.stage || 'all';
            scenarioFilters.querySelectorAll('.scenario-filter').forEach(b => {
                b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
            });
            renderRedteam(currentScenarios);
        });
    }

    // A/B compare
    if (compareBtn) compareBtn.addEventListener('click', runCompare);
    if (compareClose) compareClose.addEventListener('click', () => closeDrawer('compare'));
    if (compareOverlay) compareOverlay.addEventListener('click', () => closeDrawer('compare'));

    // Export transcript
    if (exportBtn) exportBtn.addEventListener('click', exportTranscript);

    // Sidebar search
    if (chatSearchInput) {
        chatSearchInput.addEventListener('input', () => {
            chatFilter = chatSearchInput.value.trim().toLowerCase();
            renderChatList();
        });
    }

    // Escape closes whatever is open, innermost first
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (headerMenu && !headerMenu.classList.contains('hidden')) return closeHeaderMenu();
        if (comparePanel && comparePanel.classList.contains('active')) return closeDrawer('compare');
        if (settingsPanel && settingsPanel.classList.contains('active')) return closeSettings();
        if (redteamPanel && redteamPanel.classList.contains('active')) return closeDrawer('redteam');
        if (appWrapper.classList.contains('guardian-peek')) return setGuardianPeek(false);
    });

    // Keep focus inside open dialogs (Tab / Shift+Tab)
    [settingsPanel, redteamPanel, comparePanel].forEach(panel => {
        if (panel) panel.addEventListener('keydown', (e) => trapFocus(e, panel));
    });
}

// ============================================================
// Focus management
// ============================================================
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
let lastFocusedBeforeDialog = null;

function trapFocus(e, container) {
    if (e.key !== 'Tab') return;
    const items = Array.from(container.querySelectorAll(FOCUSABLE))
        .filter(el => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
    }
}

function focusFirstIn(container) {
    const target = container.querySelector(FOCUSABLE);
    if (target) target.focus();
}

function restoreFocus() {
    if (lastFocusedBeforeDialog && document.body.contains(lastFocusedBeforeDialog)) {
        lastFocusedBeforeDialog.focus();
    }
    lastFocusedBeforeDialog = null;
}

// ============================================================
// Theme Toggle Logic
// ============================================================
function toggleTheme() {
    const body = document.body;
    body.classList.toggle('light-mode');
    
    if (body.classList.contains('light-mode')) {
        localStorage.setItem('theme', 'light');
    } else {
        localStorage.setItem('theme', 'dark');
    }
    
    updateThemeIcons();
}

function updateThemeIcons() {
    const moonIcon = document.querySelector('.icon-moon');
    const sunIcon = document.querySelector('.icon-sun');
    
    if (document.body.classList.contains('light-mode')) {
        if (moonIcon) moonIcon.classList.remove('hidden');
        if (sunIcon) sunIcon.classList.add('hidden');
    } else {
        if (moonIcon) moonIcon.classList.add('hidden');
        if (sunIcon) sunIcon.classList.remove('hidden');
    }
}

// ============================================================
// AIDR Error Toast
// ============================================================
function showAidrError(message) {
    // Remove any existing toast
    const existing = document.querySelector('.aidr-error-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'aidr-error-toast';
    toast.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
        </svg>
        <span>${message}</span>
    `;
    document.body.appendChild(toast);

    // Trigger animation
    requestAnimationFrame(() => toast.classList.add('visible'));

    // Auto-dismiss after 5 seconds
    setTimeout(() => {
        toast.classList.remove('visible');
        setTimeout(() => toast.remove(), 400);
    }, 5000);
}

// ============================================================
// Settings
// ============================================================
function currentProvider() {
    return (providerSelect && providerSelect.value)
        || localStorage.getItem(LS_KEYS.PROVIDER)
        || 'openai';
}

/**
 * Demo tools toggle. Every provider has a tool-calling loop; the server
 * skips tools for a model that can't use them (Gemma, for example) and says
 * so in the response, which sendMessage surfaces as a toast.
 */
function setToolsState(on, { persist = true } = {}) {
    isToolsEnabled = !!on;
    if (toolsBadge) {
        toolsBadge.classList.toggle('tools-off', !isToolsEnabled);
        toolsBadge.setAttribute('aria-pressed', isToolsEnabled ? 'true' : 'false');
    }
    if (toolsText) toolsText.textContent = isToolsEnabled ? 'Tools On' : 'Tools Off';
    if (persist) {
        try { localStorage.setItem(LS_KEYS.TOOLS, String(isToolsEnabled)); } catch (e) { /* ignore */ }
    }
}

async function checkAidrStatus() {
    try {
        const resp = await fetch('/api/aidr-status');
        const data = await resp.json();
        isAidrConfigured = data.configured;
        updateSetupBanner();
    } catch (e) {
        console.warn('Could not check AIDR status:', e);
    }
}

async function connectAidr() {
    const token = aidrTokenInput.value.trim();
    const baseUrl = aidrBaseUrlSelect.value;

    if (!token) {
        aidrConnectStatus.textContent = 'Please enter your Guardian token.';
        aidrConnectStatus.className = 'aidr-connect-status error';
        return;
    }

    // Show connecting state
    aidrConnectBtn.classList.add('connecting');
    aidrConnectText.textContent = 'Connecting...';
    aidrConnectStatus.textContent = '';
    aidrConnectStatus.className = 'aidr-connect-status';

    try {
        const resp = await fetch('/api/aidr-config', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token, base_url: baseUrl }),
        });
        const data = await resp.json();

        if (resp.ok && data.configured) {
            isAidrConfigured = true;
            aidrConnectBtn.classList.remove('connecting');
            aidrConnectBtn.classList.add('connected');
            aidrConnectText.textContent = '✓ Connected';
            aidrConnectStatus.textContent = 'Guardian is active and protecting your conversations.';
            aidrConnectStatus.className = 'aidr-connect-status success';

            // Persist AIDR credentials to localStorage
            localStorage.setItem(LS_KEYS.AIDR_TOKEN, token);
            if (baseUrl) {
                localStorage.setItem(LS_KEYS.AIDR_BASE_URL, baseUrl);
            }

            // Turn the user's toggle on; the header badge shows the effective
            // state (still locked off behind the gateway).
            isAidrEnabled = true;
            refreshProtectionUi();
            renderActivity();

            updateSetupBanner();
        } else {
            aidrConnectBtn.classList.remove('connecting');
            aidrConnectText.textContent = 'Connect Guardian';
            aidrConnectStatus.textContent = data.error || 'Failed to connect.';
            aidrConnectStatus.className = 'aidr-connect-status error';
        }
    } catch (e) {
        aidrConnectBtn.classList.remove('connecting');
        aidrConnectText.textContent = 'Connect Guardian';
        aidrConnectStatus.textContent = 'Network error. Please check the server.';
        aidrConnectStatus.className = 'aidr-connect-status error';
    }
}

function updateSetupBanner() {
    if (!setupBanner) return;

    const provider = providerSelect ? providerSelect.value : 'openai';
    const needsApiKey = provider !== 'ollama' && !hasApiKey;
    // Behind the gateway, policy is enforced there; an AIDR token is optional.
    const needsAidr = !isAidrConfigured && provider !== 'falcon_gateway';

    if (!needsApiKey && !needsAidr) {
        // Everything is configured — hide the banner
        setupBanner.classList.add('hidden');
        return;
    }

    // Build the description based on what's missing
    const missing = [];
    if (needsAidr) missing.push('Guardian token');
    if (needsApiKey) missing.push('AI provider API key');

    setupBanner.classList.remove('hidden');
    setupBannerTitle.textContent = 'Setup Required';
    setupBannerDesc.textContent = `${missing.join(' and ')} ${missing.length > 1 ? 'are' : 'is'} not configured.`;
}

// ============================================================
// Settings
// ============================================================
function openSettings() {
    lastFocusedBeforeDialog = document.activeElement;
    settingsPanel.classList.add('active');
    settingsOverlay.classList.add('active');
    settingsPanel.setAttribute('aria-hidden', 'false');
    focusFirstIn(settingsPanel);
}

function closeSettings() {
    settingsPanel.classList.remove('active');
    settingsOverlay.classList.remove('active');
    settingsPanel.setAttribute('aria-hidden', 'true');
    restoreFocus();
}

async function loadSettings() {
    try {
        const resp = await fetch('/api/settings');
        const data = await resp.json();

        providerSelect.value = data.provider || 'openai';
        personaSelect.value = data.persona || 'customer_support';
        ollamaUrlInput.value = data.ollama_url || 'http://localhost:11434';
        if (data.gateway_url) setGatewayUrl(data.gateway_url);
        hasApiKey = data.has_api_key || false;

        // Update UI based on provider
        onProviderChange();
        updateFooterIndicator(data.provider, data.model);
        updatePersonaBadge(data.persona);
        applyPersonaTheme(data.persona || 'customer_support');

        // Set model after fetching model list
        await fetchModels();
        if (data.model) {
            selectModel(data.model);
            await syncGatewayModelId(data.model);
        }

        // Persona hint
        personaHint.textContent = PERSONA_HINTS[data.persona] || '';

        // Update banner
        updateSetupBanner();
    } catch (e) {
        console.warn('Could not load settings:', e);
    }
    await loadDemoConfig();
}

/**
 * Demo knobs live in server memory, so they vanish on a Flask restart. The
 * browser keeps its own copy and re-applies it when the server comes back
 * empty, which keeps a demo setup stable across restarts.
 */
async function loadDemoConfig() {
    if (!poisonUrlInput) return;
    let serverUrl = '';
    try {
        const resp = await fetch('/api/demo-config');
        const data = await resp.json();
        serverUrl = data.poison_url || '';
    } catch (e) {
        console.warn('Could not load demo config:', e);
    }
    const saved = localStorage.getItem(LS_KEYS.POISON_URL) || '';
    if (!serverUrl && saved) {
        await saveDemoConfig(saved);
        serverUrl = saved;
    }
    poisonUrlInput.value = serverUrl;
}

async function saveDemoConfig(poisonUrl) {
    try {
        const resp = await fetch('/api/demo-config', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ poison_url: poisonUrl }),
        });
        if (resp.ok) {
            if (poisonUrl) localStorage.setItem(LS_KEYS.POISON_URL, poisonUrl);
            else localStorage.removeItem(LS_KEYS.POISON_URL);
        }
        return resp.ok;
    } catch (e) {
        console.warn('Could not save demo config:', e);
        return false;
    }
}

async function saveSettings() {
    const settings = {
        provider: providerSelect.value,
        model: modelSelect.value,
        persona: personaSelect.value,
        ollama_url: ollamaUrlInput.value,
        gateway_url: currentGatewayUrl(),
    };

    // Only send api_key if the user actually entered a new one.
    // The field is intentionally left blank on load (password field),
    // so sending an empty value would overwrite the saved key.
    if (apiKeyInput.value.trim()) {
        settings.api_key = apiKeyInput.value.trim();
    }

    // Demo knobs go to their own endpoint; an empty box clears the value.
    if (poisonUrlInput) {
        await saveDemoConfig(poisonUrlInput.value.trim());
    }

    try {
        const resp = await fetch('/api/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(settings),
        });

        if (resp.ok) {
            // Track API key state
            if (apiKeyInput.value.trim()) {
                hasApiKey = true;
            }

            // Persist to localStorage
            localStorage.setItem(LS_KEYS.PROVIDER, settings.provider);
            localStorage.setItem(LS_KEYS.MODEL, settings.model);
            localStorage.setItem(LS_KEYS.PERSONA, settings.persona);
            localStorage.setItem(LS_KEYS.OLLAMA_URL, settings.ollama_url);
            if (settings.gateway_url) {
                localStorage.setItem(LS_KEYS.GATEWAY_URL, settings.gateway_url);
            }
            if (settings.api_key) {
                localStorage.setItem(LS_KEYS.API_KEY, settings.api_key);
            }

            // The gateway's real IDs can only be read once its key is saved.
            // Re-read them now and move a prefill name onto its gateway ID,
            // so what is stored is always in <provider-slug>/<model-name> form.
            if (settings.provider === 'falcon_gateway') {
                await fetchModels();
                await syncGatewayModelId(settings.model);
                if (modelSelect.value) settings.model = modelSelect.value;
            }

            // Visual feedback
            settingsSaveBtn.classList.add('saved');
            settingsSaveBtn.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                Saved!
            `;

            setTimeout(() => {
                settingsSaveBtn.classList.remove('saved');
                settingsSaveBtn.innerHTML = `
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    Save Settings
                `;
                closeSettings();
            }, 1200);

            // Update footer and badge
            updateFooterIndicator(settings.provider, settings.model);
            updatePersonaBadge(settings.persona);
            applyPersonaTheme(settings.persona);

            // Update setup banner
            updateSetupBanner();

            // Reset welcome screen if visible
            if (welcomeScreen && welcomeScreen.parentNode) {
                // Chat was cleared — keep welcome screen
            }
        }
    } catch (e) {
        console.error('Failed to save settings:', e);
    }
}

// ============================================================
// Protection mode
//
// Three states: in-app AIDR on (the app calls the guard around every turn),
// gateway (in-app AIDR off, but the Falcon AI Gateway enforces policy inline
// on the model call itself), or off. The toggle only flips in-app AIDR; the
// gateway state follows from the provider.
//
// With the gateway selected, in-app protection is forced off and the toggle
// is locked. isAidrEnabled keeps the user's own choice untouched, so it comes
// back when they switch to another provider; aidrEffectivelyEnabled() is
// what the guard (and the server) actually sees.
// ============================================================
function gatewayLocksProtection() {
    return currentProvider() === 'falcon_gateway';
}

/** In-app AIDR is on: the user's toggle, unless the gateway overrides it. */
function aidrEffectivelyEnabled() {
    return isAidrEnabled && !gatewayLocksProtection();
}

function protectionMode() {
    if (gatewayLocksProtection()) return 'gateway';
    if (isAidrEnabled) return 'aidr';
    return 'off';
}

/** True when some guard is in the path, in-app or at the gateway. */
function guardIsActive() {
    return protectionMode() !== 'off';
}

function refreshProtectionUi() {
    const mode = protectionMode();
    const aidrIndicator = document.getElementById('aidrIndicator');
    const aidrIndicatorText = document.getElementById('aidrIndicatorText');

    if (aidrBadge) {
        aidrBadge.classList.toggle('aidr-disabled', mode !== 'aidr');
        aidrBadge.classList.toggle('aidr-gateway', mode === 'gateway');
        aidrBadge.setAttribute('aria-pressed', mode === 'aidr' ? 'true' : 'false');
        // Locked behind the gateway: it enforces policy itself, so the
        // in-app guard can't be switched on.
        aidrBadge.classList.toggle('aidr-locked', mode === 'gateway');
        if (mode === 'gateway') aidrBadge.setAttribute('aria-disabled', 'true');
        else aidrBadge.removeAttribute('aria-disabled');
        aidrBadge.title = mode === 'gateway'
            ? 'In-app Guardian is off and locked: the Falcon AI Gateway enforces policy inline on every model call. Switch provider to use in-app Guardian.'
            : 'Toggle CrowdStrike Guardian protection';
    }
    if (aidrText) {
        aidrText.textContent = mode === 'aidr' ? 'Guardian On' : mode === 'gateway' ? 'Guardian Off · Gateway' : 'Guardian Off';
    }
    if (aidrIndicator) {
        aidrIndicator.classList.toggle('aidr-off', mode === 'off');
        aidrIndicator.classList.toggle('aidr-gateway', mode === 'gateway');
    }
    if (aidrIndicatorText) {
        aidrIndicatorText.textContent = mode === 'aidr' ? 'Guardian Active'
            : mode === 'gateway' ? 'Guarded at gateway' : 'Guardian Inactive';
    }
}

/** The gateway endpoint from the picker, or the custom box when chosen. */
function currentGatewayUrl() {
    if (!gatewayCloudSelect) return '';
    if (gatewayCloudSelect.value === 'custom') {
        return gatewayUrlInput ? gatewayUrlInput.value.trim() : '';
    }
    return gatewayCloudSelect.value;
}

/** Point the picker at a saved endpoint, falling back to the custom box. */
function setGatewayUrl(url) {
    if (!gatewayCloudSelect || !url) return;
    const known = [...gatewayCloudSelect.options].some(o => o.value === url);
    if (known) {
        gatewayCloudSelect.value = url;
    } else {
        gatewayCloudSelect.value = 'custom';
        if (gatewayUrlInput) gatewayUrlInput.value = url;
    }
    syncGatewayUrlField();
}

function syncGatewayUrlField() {
    if (!gatewayCloudSelect || !gatewayUrlInput) return;
    gatewayUrlInput.classList.toggle('hidden', gatewayCloudSelect.value !== 'custom');
}

function onProviderChange() {
    const provider = providerSelect.value;

    // Ollama needs a server URL and no key; the gateway needs a cloud and a
    // key; everyone else needs a key only.
    apiKeyGroup.classList.toggle('hidden', provider === 'ollama');
    ollamaUrlGroup.classList.toggle('hidden', provider !== 'ollama');
    if (gatewayGroup) gatewayGroup.classList.toggle('hidden', provider !== 'falcon_gateway');
    if (apiKeyHint) apiKeyHint.textContent = API_KEY_HINTS[provider] || API_KEY_HINTS.default;
    syncGatewayUrlField();

    // The gateway locks in-app protection off; any other provider restores
    // the user's own toggle choice. Update the badge and panel right away.
    refreshProtectionUi();
    renderActivity();

    // Fetch models for the selected provider. A new provider starts on its
    // own first (preferred) model rather than a name carried over from the
    // last one; callers that restore a saved model select it afterwards.
    fetchModels({ keepSelection: false });
}

/** The <model-name> part of a gateway <provider-slug>/<model-name> ID. */
function modelNameOf(id) {
    return String(id || '').split('/').pop().trim().toLowerCase();
}

/**
 * Select a model by exact ID, or failing that by model name. The gateway
 * lists IDs as <provider-slug>/<model-name>, so a saved bare name has to
 * land on its full ID rather than leave the picker blank.
 */
function selectModel(value) {
    if (!value) return false;
    const options = [...modelSelect.options].filter(o => o.value && !o.disabled);
    const exact = options.find(o => o.value === value);
    const byName = exact || options.find(o => modelNameOf(o.value) === modelNameOf(value));
    if (!byName) return false;
    modelSelect.value = byName.value;
    return true;
}

/**
 * If the picker landed on a gateway ID that differs from what is stored (a
 * bare prefill name from before the key was saved), store the gateway ID so
 * the saved model is always in <provider-slug>/<model-name> form.
 */
async function syncGatewayModelId(storedModel) {
    const provider = providerSelect.value;
    const selected = modelSelect.value;
    if (provider !== 'falcon_gateway' || !selected || selected === storedModel) return;
    if (!selected.includes('/')) return; // still the prefill, nothing better to store
    try {
        await fetch('/api/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ model: selected }),
        });
        localStorage.setItem(LS_KEYS.MODEL, selected);
        updateFooterIndicator(provider, selected);
    } catch (e) {
        console.warn('Could not store the gateway model ID:', e);
    }
}

function setModelHint(provider, data) {
    if (!modelHint) return;
    let text = '';
    if (provider === 'falcon_gateway') {
        if (data && data.source === 'live') {
            text = 'Live from the gateway. IDs are in the provider/model form it requires.';
        } else if (data && data.warning) {
            text = `Could not read the gateway's model list (${data.warning}). Showing the prefill; a name is matched to its gateway ID when you send.`;
        } else {
            text = 'Prefill only. Save your gateway key and refresh to load the gateway\'s own provider/model IDs.';
        }
    } else if (provider === 'openrouter') {
        const count = (data && data.models || []).length;
        if (data && data.source === 'live') {
            text = `Live from OpenRouter: ${count} models, preferred ones first. With the list open, type a vendor name to jump to it.`;
        } else if (data && data.warning) {
            text = `Could not read OpenRouter's catalogue (${data.warning}). Showing the short preferred list.`;
        } else {
            text = 'Showing the short preferred list. Refresh to load OpenRouter\'s full catalogue.';
        }
    }
    modelHint.textContent = text;
    modelHint.classList.toggle('hidden', !text);
}

// Overlapping fetches (page load fires two) must not race: only the most
// recent request is allowed to rebuild the picker.
let modelFetchSeq = 0;

async function fetchModels(opts) {
    const provider = providerSelect.value;
    const seq = ++modelFetchSeq;
    // Also used directly as a click handler, where `opts` is the event.
    const keepSelection = !(opts && opts.keepSelection === false);
    const previous = keepSelection ? modelSelect.value : '';
    refreshModelsBtn.classList.add('spinning');

    try {
        let url = `/api/models?provider=${provider}`;
        if (provider === 'ollama' && ollamaUrlInput.value.trim()) {
            url += `&ollama_url=${encodeURIComponent(ollamaUrlInput.value.trim())}`;
        }
        if (provider === 'falcon_gateway' && currentGatewayUrl()) {
            url += `&gateway_url=${encodeURIComponent(currentGatewayUrl())}`;
        }
        const resp = await fetch(url);
        const data = await resp.json();
        if (seq !== modelFetchSeq) return; // a newer request owns the picker

        modelSelect.innerHTML = '';
        const models = data.models || [];

        if (data.error) {
            console.warn('Could not fetch models:', data.error);
            const opt = document.createElement('option');
            opt.value = '';
            opt.textContent = provider === 'ollama' ? '⚠ Cannot reach Ollama server' : '⚠ Could not fetch models';
            opt.disabled = true;
            modelSelect.appendChild(opt);
        } else if (models.length === 0) {
            const opt = document.createElement('option');
            opt.value = '';
            opt.textContent = 'No models available';
            modelSelect.appendChild(opt);
        } else {
            models.forEach(model => {
                const opt = document.createElement('option');
                opt.value = model;
                opt.textContent = model;
                modelSelect.appendChild(opt);
            });
            // Keep the current choice across a refresh where it still exists.
            selectModel(previous);
        }
        setModelHint(provider, data);
    } catch (e) {
        console.warn('Could not fetch models:', e);
    } finally {
        // A superseded request leaves the spinner to the one still running.
        if (seq === modelFetchSeq) refreshModelsBtn.classList.remove('spinning');
    }
}

function updateFooterIndicator(provider, model) {
    const providerName = PROVIDER_NAMES[provider] || provider;
    providerIndicator.textContent = `${providerName} · ${model || 'not set'}`;
    if (headerModelChip) {
        // Gateway IDs are <provider-slug>/<model-name>. The chip is short on
        // room, so it shows the model name; the full ID is in the tooltip
        // and the footer.
        const shortName = model ? String(model).split('/').pop() : '';
        headerModelChip.textContent = shortName || 'not set';
        headerModelChip.title = `${providerName} · ${model || 'not set'}`;
    }
    // The provider decides whether "AIDR off" still means guarded.
    refreshProtectionUi();
    renderActivity();
}

function updatePersonaBadge(persona) {
    personaBadge.textContent = PERSONA_BADGES[persona] || persona;
}

// ============================================================
// Persona Theming
// ============================================================
function applyPersonaTheme(persona) {
    document.body.dataset.persona = persona;
    updateWelcomeCards(persona);
}

function updateWelcomeCards(persona) {
    const cardsContainer = document.getElementById('welcomeCards');
    if (!cardsContainer) return;

    const cards = WELCOME_CARDS[persona] || WELCOME_CARDS['security_qa'];

    cardsContainer.innerHTML = '';
    cards.forEach(card => {
        const cardEl = document.createElement('div');
        cardEl.className = 'welcome-card';
        cardEl.dataset.prompt = card.prompt;
        cardEl.innerHTML = `
            <span class="card-icon">${card.icon}</span>
            <span>${card.text}</span>
        `;
        cardEl.addEventListener('click', () => {
            chatInput.value = card.prompt;
            sendBtn.disabled = false;
            chatInput.focus();
        });
        cardsContainer.appendChild(cardEl);
    });
}

// ============================================================
// Chat Messages
// ============================================================
/**
 * Send a chat turn. Pass `overrideText` to resend a prompt (Regenerate,
 * red-team library) without touching the composer.
 */
function sendMessage(overrideText) {
    const message = typeof overrideText === 'string'
        ? overrideText.trim()
        : chatInput.value.trim();
    if ((!message && !selectedFile) || isWaiting) return Promise.resolve(null);

    // Callers that need the outcome (the scenario runner) await this; the
    // normal UI path ignores it.
    let resolveSend = () => {};
    const done = new Promise(resolve => { resolveSend = resolve; });
    let result = null;

    lastUserMessage = message;

    // Hide welcome screen dynamically
    const currentWelcomeScreen = document.getElementById('welcomeScreen');
    if (currentWelcomeScreen && currentWelcomeScreen.parentNode) {
        currentWelcomeScreen.remove();
    }

    // Add user message to UI
    appendMessage('user', message, selectedFile);

    // Capture file before clearing input
    const fileDataToSend = selectedFile;
    
    // Disable inputs
    isWaiting = true;
    showTyping();

    // If no file is attached, clear the input UI immediately
    if (!fileDataToSend) {
        chatInput.value = '';
        sendBtn.disabled = true;
        autoResizeTextarea();
    } else {
        // If file is attached, hide remove button but KEEP preview visible for progress
        removeAttachmentBtn.classList.add('hidden');
        const progressFill = document.getElementById('uploadProgressFill');
        const progressText = document.getElementById('uploadProgressText');
        if (progressFill) progressFill.style.width = '0%';
        if (progressText) progressText.textContent = '0%';
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/chat', true);
    // Let the browser set Content-Type to multipart/form-data with boundary automatically

    // Track upload progress
    xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && fileDataToSend) {
            const percentComplete = Math.round((event.loaded / event.total) * 100);
            
            const progressContainer = document.getElementById('uploadProgressContainer');
            const progressFill = document.getElementById('uploadProgressFill');
            const progressText = document.getElementById('uploadProgressText');
            
            if (progressContainer) progressContainer.classList.remove('hidden');
            if (progressFill) progressFill.style.width = percentComplete + '%';
            if (progressText) progressText.textContent = percentComplete + '%';
            
            if (percentComplete >= 100 && progressText) {
                progressText.textContent = 'Processing...';
            }
        }
    };

    xhr.onload = () => {
        hideTyping();
        
        // Clear UI now that request is done
        chatInput.value = '';
        selectedFile = null;
        fileInput.value = '';
        attachmentPreview.classList.add('hidden');
        removeAttachmentBtn.classList.remove('hidden');
        
        const progressContainer = document.getElementById('uploadProgressContainer');
        if (progressContainer) progressContainer.classList.add('hidden');
        
        sendBtn.disabled = true;
        autoResizeTextarea();
        isWaiting = false;
        chatInput.focus();

        if (xhr.status >= 200 && xhr.status < 300) {
            try {
                const data = JSON.parse(xhr.responseText);
                result = data;

                // Update active chat ID if server created one
                if (data.chat_id && !activeChatId) {
                    activeChatId = data.chat_id;
                    // Refresh list to show new chat
                    loadChatList();
                } else if (data.chat_title || data.aidr_triggered) {
                    // Refresh list if title was auto-generated or AIDR triggered
                    loadChatList();
                }

                // Feed the AIDR activity timeline and the usage counter
                ingestAidrEvents(data.aidr_events);
                addUsage(data.usage);

                if (data.blocked) {
                    appendBlockedMessage(data.message, data.block_type, data.aidr, data.tool_calls, {
                        aidr_input: data.block_type === 'output' ? data.aidr_input : null,
                        aidr_listing: data.aidr_listing,
                    });
                } else {
                    // Redaction happens on the request side, so surface the
                    // input verdict as its own notice above the reply.
                    const inputNotice = buildRedactionNotice(data.aidr_input);
                    if (inputNotice) chatMessages.appendChild(inputNotice);
                    appendMessage('assistant', data.response, null, {
                        aidr: data.aidr_output,
                        aidr_input: data.aidr_input,
                        aidr_listing: data.aidr_listing,
                        usage: data.usage,
                        tool_calls: data.tool_calls,
                    });
                }
                if (isToolsEnabled && data.tools_active === false) {
                    showAidrError('Demo tools were skipped: the selected model does not support tool calling. Try a different model.');
                }
            } catch(e) {
                console.error('Failed to render chat response:', e);
                appendError('Error parsing server response.');
            }
        } else {
            try {
                const data = JSON.parse(xhr.responseText);
                result = data;
                if (data.needs_setup) {
                    appendError(data.error);
                    setTimeout(openSettings, 800);
                } else {
                    appendError(data.error || 'Something went wrong.');
                }
            } catch (e) {
                appendError('Error ' + xhr.status + ': Failed to process response.');
            }
        }
        resolveSend(result);
    };

    xhr.onerror = () => {
        hideTyping();
        appendError('Network error. Please check the server is running.');
        console.error('Chat error: Network request failed');
        resolveSend(null);
        
        isWaiting = false;
        sendBtn.disabled = (!chatInput.value.trim() && !selectedFile);
        removeAttachmentBtn.classList.remove('hidden');
        
        const progressContainer = document.getElementById('uploadProgressContainer');
        if (progressContainer) progressContainer.classList.add('hidden');
    };

    const formData = new FormData();
    formData.append('message', message);
    formData.append('aidr_enabled', aidrEffectivelyEnabled());
    formData.append('tools_enabled', isToolsEnabled);
    if (activeChatId) {
        formData.append('chat_id', activeChatId);
    }
    if (fileDataToSend) {
        formData.append('file', fileDataToSend);
    }
    xhr.send(formData);
    return done;
}

// ============================================================
// File Handling
// ============================================================
function handleFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;

    // Check size limit: 5MB
    if (file.size > 5 * 1024 * 1024) {
        appendError("Upload Failed: File must be under 5MB.");
        fileInput.value = '';
        return;
    }

    // Check if text-based file
    const validExtensions = ['.txt', '.csv', '.json', '.md', '.log', '.xml', '.py', '.js', '.html', '.css'];
    const isValid = validExtensions.some(ext => file.name.toLowerCase().endsWith(ext)) || file.type.startsWith('text/');
    if (!isValid) {
        appendError("Upload Failed: Only text-based files (txt, csv, json, md, etc.) are supported right now.");
        fileInput.value = '';
        return;
    }

    selectedFile = file; // Store raw File object
    attachmentName.textContent = file.name;
    attachmentPreview.classList.remove('hidden');
    sendBtn.disabled = false;
    chatInput.focus();
}

function getFallbackMimeType(filename) {
    const format = filename.split('.').pop().toLowerCase();
    switch (format) {
        case 'png': return 'image/png';
        case 'jpg': case 'jpeg': return 'image/jpeg';
        case 'gif': return 'image/gif';
        case 'webp': return 'image/webp';
        case 'pdf': return 'application/pdf';
        case 'txt': return 'text/plain';
        case 'csv': return 'text/csv';
        case 'json': return 'application/json';
        default: return 'application/octet-stream';
    }
}

/**
 * Render one chat message.
 * `meta` carries the AIDR verdict for this turn and any token usage, both of
 * which are rendered beneath the message body.
 */
function appendMessage(role, content, attachment = null, meta = {}) {
    const messageEl = document.createElement('div');
    messageEl.className = `message ${role}`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';

    if (role === 'user') {
        avatar.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`;
    } else {
        avatar.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`;
    }

    const contentEl = document.createElement('div');
    contentEl.className = 'message-content';
    
    if (attachment) {
        const attachHtml = `
            <div class="chat-attachment-card">
                <div class="chat-attachment-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <line x1="16" y1="13" x2="8" y2="13"></line>
                        <line x1="16" y1="17" x2="8" y2="17"></line>
                        <polyline points="10 9 9 9 8 9"></polyline>
                    </svg>
                </div>
                <div class="chat-attachment-details">
                    <span class="chat-attachment-name">${escapeHtml(attachment.name)}</span>
                    <span class="chat-attachment-type">Document Upload</span>
                </div>
            </div>
        `;
        contentEl.innerHTML += attachHtml;
    }

    // The guard pipeline for this turn, only when something fired.
    if (role === 'assistant') {
        const strip = buildPipelineStrip(meta);
        if (strip) contentEl.appendChild(strip);
    }

    // Tool calls the model made on this turn, each with its AIDR verdicts.
    // They come before the text because that's the order they happened in.
    if (Array.isArray(meta.tool_calls) && meta.tool_calls.length) {
        contentEl.appendChild(buildToolCallList(meta.tool_calls));
    }

    if (content) {
        const textWrapper = document.createElement('div');
        textWrapper.className = 'message-text';
        textWrapper.innerHTML = formatMessage(content);
        enhanceCodeBlocks(textWrapper);
        contentEl.appendChild(textWrapper);
    }

    // AIDR verdict for this turn (detectors, redactions, guard latency)
    const verdict = buildVerdictPanel(meta.aidr);
    if (verdict) contentEl.appendChild(verdict);

    // Per-message actions: copy, plus regenerate / edit for the last user turn
    contentEl.appendChild(buildMessageActions(role, content, meta));

    messageEl.appendChild(avatar);
    messageEl.appendChild(contentEl);
    chatMessages.appendChild(messageEl);
    scrollToBottom();
    return messageEl;
}

/**
 * Copy / regenerate / edit controls beneath a message.
 */
function buildMessageActions(role, content, meta = {}) {
    const bar = document.createElement('div');
    bar.className = 'message-actions';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'msg-action-btn';
    copyBtn.textContent = 'Copy';
    copyBtn.setAttribute('aria-label', 'Copy this message');
    copyBtn.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(content || '');
            copyBtn.textContent = 'Copied';
        } catch (e) {
            copyBtn.textContent = 'Copy failed';
        }
        setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1600);
    });
    bar.appendChild(copyBtn);

    if (role === 'user') {
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'msg-action-btn';
        editBtn.textContent = 'Edit & resend';
        editBtn.setAttribute('aria-label', 'Edit this message and send it again');
        editBtn.addEventListener('click', () => {
            chatInput.value = content || '';
            sendBtn.disabled = !chatInput.value.trim();
            autoResizeTextarea();
            chatInput.focus();
        });
        bar.appendChild(editBtn);
    }

    if (role === 'assistant') {
        const regenBtn = document.createElement('button');
        regenBtn.type = 'button';
        regenBtn.className = 'msg-action-btn';
        regenBtn.textContent = 'Regenerate';
        regenBtn.setAttribute('aria-label', 'Send the previous prompt again');
        regenBtn.addEventListener('click', () => {
            const prompt = lastUserMessage || findPreviousUserMessage(regenBtn);
            if (!prompt) {
                showAidrError('Nothing to regenerate — no earlier prompt found.');
                return;
            }
            sendMessage(prompt);
        });
        bar.appendChild(regenBtn);

        if (meta.usage && (meta.usage.input_tokens || meta.usage.output_tokens)) {
            const badge = document.createElement('span');
            badge.className = 'msg-usage';
            badge.textContent = formatUsage(meta.usage);
            bar.appendChild(badge);
        }
    }

    return bar;
}

/** Walk backwards from an element to the nearest preceding user message text. */
function findPreviousUserMessage(el) {
    let node = el.closest('.message');
    while (node) {
        node = node.previousElementSibling;
        if (node && node.classList.contains('user')) {
            const text = node.querySelector('.message-text');
            return text ? text.textContent.trim() : '';
        }
    }
    return '';
}

function appendBlockedMessage(message, blockType, aidr = null, toolCalls = null, meta = {}) {
    const messageEl = document.createElement('div');
    messageEl.className = 'message assistant blocked';

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`;

    const contentEl = document.createElement('div');
    contentEl.className = 'message-content';

    const blockTitle = blockType === 'gateway'
        ? 'Falcon AI Gateway — Blocked Inline'
        : `Guardian Security — ${blockType === 'input' ? 'Input Blocked' : 'Output Blocked'}`;
    const headerHTML = `
        <div class="blocked-header">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
            ${escapeHtml(blockTitle)}
        </div>
    `;

    // An output block is the end of a pipeline: show the whole run above it.
    if (blockType === 'output') {
        const strip = buildPipelineStrip({
            aidr_input: meta.aidr_input,
            aidr_listing: meta.aidr_listing,
            tool_calls: toolCalls,
            aidr: aidr,
        });
        if (strip) contentEl.appendChild(strip);
    }

    // Tool calls ran before the output was judged, so they sit above the block.
    if (Array.isArray(toolCalls) && toolCalls.length) {
        contentEl.appendChild(buildToolCallList(toolCalls));
    }
    contentEl.insertAdjacentHTML('beforeend', headerHTML + `<p>${escapeHtml(message)}</p>`);

    // Expand the verdict by default on a block — this is the reason the
    // message never made it through, so it shouldn't need a click to see.
    const verdict = buildVerdictPanel(aidr, { open: true });
    if (verdict) contentEl.appendChild(verdict);

    messageEl.appendChild(avatar);
    messageEl.appendChild(contentEl);
    chatMessages.appendChild(messageEl);
    scrollToBottom();
    return messageEl;
}

function appendError(message) {
    const errorEl = document.createElement('div');
    errorEl.className = 'error-message';
    errorEl.textContent = message;
    chatMessages.appendChild(errorEl);
    scrollToBottom();
}

// ============================================================
// Message Formatting (markdown)
//
// Everything is HTML-escaped before any markup is generated, so model output
// can never inject tags. Code spans and fences are lifted out first so their
// contents are never treated as markdown.
// ============================================================
function escapeHtml(text) {
    return String(text === null || text === undefined ? '' : text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function renderInline(s) {
    return s
        // [label](https://…) — http(s) only
        .replace(
            /\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g,
            '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
        )
        .replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, '<strong>$2</strong>')
        .replace(/~~(?=\S)([\s\S]*?\S)~~/g, '<del>$1</del>')
        .replace(/(^|[^*\w])\*(?=\S)([^*\n]*?\S)\*(?![*\w])/g, '$1<em>$2</em>')
        .replace(/(^|[^_\w])_(?=\S)([^_\n]*?\S)_(?![_\w])/g, '$1<em>$2</em>');
}

function formatMessage(src) {
    if (!src) return '';

    let text = String(src).replace(/\r\n/g, '\n');

    // 1. Lift fenced code blocks out before anything else sees them.
    const fences = [];
    text = text.replace(/```([\w+#.-]*)[ \t]*\n?([\s\S]*?)```/g, (_, lang, code) => {
        fences.push({ lang: lang || '', code: code.replace(/\n+$/, '') });
        return `\u0000F${fences.length - 1}\u0000`;
    });

    // 2. Lift inline code spans.
    const spans = [];
    text = text.replace(/`([^`\n]+)`/g, (_, code) => {
        spans.push(code);
        return `\u0000S${spans.length - 1}\u0000`;
    });

    text = escapeHtml(text);

    // 3. Block-level pass.
    const lines = text.split('\n');
    const out = [];
    let paragraph = [];
    const openLists = []; // stack of 'ul' | 'ol'

    const flushParagraph = () => {
        if (paragraph.length) {
            out.push(`<p>${renderInline(paragraph.join('<br>'))}</p>`);
            paragraph = [];
        }
    };
    const closeLists = (depth = 0) => {
        while (openLists.length > depth) out.push(`</${openLists.pop()}>`);
    };

    const isFencePlaceholder = (l) => /^\u0000F\d+\u0000$/.test(l.trim());

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const trimmed = line.trim();

        // Blank line — ends a paragraph (but not necessarily a list)
        if (!trimmed) {
            flushParagraph();
            continue;
        }

        // Code fence placeholder — emit on its own
        if (isFencePlaceholder(line)) {
            flushParagraph();
            closeLists();
            out.push(trimmed);
            continue;
        }

        // Horizontal rule
        if (/^(\*\s*){3,}$|^(-\s*){3,}$|^(_\s*){3,}$/.test(trimmed)) {
            flushParagraph();
            closeLists();
            out.push('<hr>');
            continue;
        }

        // Heading
        const heading = trimmed.match(/^(#{1,6})\s+(.*)$/);
        if (heading) {
            flushParagraph();
            closeLists();
            const level = Math.min(heading[1].length + 2, 6); // h1 → h3 in-bubble
            out.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
            continue;
        }

        // Blockquote
        if (/^&gt;\s?/.test(trimmed)) {
            flushParagraph();
            closeLists();
            out.push(`<blockquote>${renderInline(trimmed.replace(/^&gt;\s?/, ''))}</blockquote>`);
            continue;
        }

        // Table: a pipe row followed by a |---|---| separator
        if (
            trimmed.includes('|') &&
            i + 1 < lines.length &&
            /^\s*\|?[\s:|-]*-[\s:|-]*\|?\s*$/.test(lines[i + 1]) &&
            lines[i + 1].includes('-')
        ) {
            flushParagraph();
            closeLists();
            const cells = (row) =>
                row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
            const headers = cells(trimmed);
            const body = [];
            i += 2;
            while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
                body.push(cells(lines[i]));
                i++;
            }
            i--; // step back; the for-loop increments
            let table = '<div class="md-table-wrap"><table><thead><tr>';
            table += headers.map(h => `<th>${renderInline(h)}</th>`).join('');
            table += '</tr></thead><tbody>';
            body.forEach(row => {
                table += '<tr>' + headers
                    .map((_, ci) => `<td>${renderInline(row[ci] || '')}</td>`)
                    .join('') + '</tr>';
            });
            out.push(table + '</tbody></table></div>');
            continue;
        }

        // List item (supports one level of nesting via indentation)
        const listItem = line.match(/^(\s*)(?:([-*+•])|(\d+)[.)])\s+(.*)$/);
        if (listItem) {
            flushParagraph();
            const indent = listItem[1].replace(/\t/g, '  ').length;
            const type = listItem[2] ? 'ul' : 'ol';
            const depth = Math.min(Math.floor(indent / 2) + 1, 3);

            closeLists(depth);
            while (openLists.length < depth) {
                out.push(`<${type}>`);
                openLists.push(type);
            }
            // Same depth but the marker type changed — swap the list
            if (openLists[openLists.length - 1] !== type) {
                out.push(`</${openLists.pop()}>`);
                out.push(`<${type}>`);
                openLists.push(type);
            }
            out.push(`<li>${renderInline(listItem[4])}</li>`);
            continue;
        }

        closeLists();
        paragraph.push(trimmed);
    }
    flushParagraph();
    closeLists();

    let html = out.join('\n');

    // 4. Restore inline code, then fenced blocks.
    html = html.replace(/\u0000S(\d+)\u0000/g, (_, n) => `<code>${escapeHtml(spans[+n])}</code>`);
    html = html.replace(/\u0000F(\d+)\u0000/g, (_, n) => {
        const { lang, code } = fences[+n];
        const label = lang ? `<span class="code-lang">${escapeHtml(lang)}</span>` : '';
        return (
            '<div class="code-block">' +
            `<div class="code-block-head">${label}` +
            '<button type="button" class="code-copy-btn" aria-label="Copy code">Copy</button>' +
            '</div>' +
            `<pre><code>${escapeHtml(code)}</code></pre>` +
            '</div>'
        );
    });

    return html;
}

/**
 * Wire up copy buttons on any code blocks inside a rendered message.
 */
function enhanceCodeBlocks(container) {
    container.querySelectorAll('.code-copy-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            const code = btn.closest('.code-block')?.querySelector('code');
            if (!code) return;
            try {
                await navigator.clipboard.writeText(code.textContent);
                btn.textContent = 'Copied';
            } catch (e) {
                btn.textContent = 'Copy failed';
            }
            setTimeout(() => { btn.textContent = 'Copy'; }, 1600);
        });
    });
}

// ============================================================
// Typing Indicator
// ============================================================
function showTyping() {
    typingIndicator.classList.remove('hidden');
    scrollToBottom();
}

function hideTyping() {
    typingIndicator.classList.add('hidden');
}

// ============================================================
// Clear Chat
// ============================================================
async function clearChat() {
    createNewChat();
}

// ============================================================
// Helpers
// ============================================================
function scrollToBottom() {
    requestAnimationFrame(() => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    });
}

function autoResizeTextarea() {
    chatInput.style.height = 'auto';
    chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + 'px';
}

// ============================================================
// Credential Persistence (localStorage)
// ============================================================

/**
 * Restore saved credentials from localStorage on page load.
 * Silently re-submits API key and AIDR token to the backend
 * so the server-side session is re-hydrated.
 */
async function restoreSavedCredentials() {
    const savedProvider = localStorage.getItem(LS_KEYS.PROVIDER);
    const savedModel = localStorage.getItem(LS_KEYS.MODEL);
    const savedPersona = localStorage.getItem(LS_KEYS.PERSONA);
    const savedOllamaUrl = localStorage.getItem(LS_KEYS.OLLAMA_URL);
    const savedGatewayUrl = localStorage.getItem(LS_KEYS.GATEWAY_URL);
    const savedApiKey = localStorage.getItem(LS_KEYS.API_KEY);
    const savedAidrToken = localStorage.getItem(LS_KEYS.AIDR_TOKEN);
    const savedAidrBaseUrl = localStorage.getItem(LS_KEYS.AIDR_BASE_URL);

    // Restore form field values (server URLs first, so onProviderChange()
    // fetches models against the saved endpoint rather than an empty field)
    if (savedOllamaUrl && ollamaUrlInput) {
        ollamaUrlInput.value = savedOllamaUrl;
    }
    if (savedGatewayUrl) setGatewayUrl(savedGatewayUrl);
    if (savedProvider && providerSelect) {
        providerSelect.value = savedProvider;
        onProviderChange();
    }
    if (savedPersona && personaSelect) {
        personaSelect.value = savedPersona;
        personaHint.textContent = PERSONA_HINTS[savedPersona] || '';
        updatePersonaBadge(savedPersona);
        applyPersonaTheme(savedPersona);
    }
    if (savedAidrBaseUrl && aidrBaseUrlSelect) {
        aidrBaseUrlSelect.value = savedAidrBaseUrl;
    }

    // Re-submit saved settings to the server session. Ollama has no API key,
    // so its URL must be restored to the session even without one.
    const isOllamaRestore = savedProvider === 'ollama' && savedOllamaUrl;
    if (savedApiKey || isOllamaRestore) {
        try {
            const settings = {
                provider: savedProvider || providerSelect.value,
                model: savedModel || modelSelect.value,
                persona: savedPersona || personaSelect.value,
                ollama_url: savedOllamaUrl || ollamaUrlInput.value,
                gateway_url: savedGatewayUrl || currentGatewayUrl(),
            };
            if (savedApiKey) {
                settings.api_key = savedApiKey;
            }
            const resp = await fetch('/api/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(settings),
            });
            if (resp.ok) {
                if (savedApiKey) {
                    hasApiKey = true;
                }
                updateFooterIndicator(settings.provider, settings.model);
                updatePersonaBadge(settings.persona);
                console.log('[Credentials] ✅ Settings restored from saved data.');
            }
        } catch (e) {
            console.warn('[Credentials] Could not restore settings:', e);
        }
    }

    // Restore model selection after fetching models
    if (savedModel) {
        await fetchModels();
        selectModel(savedModel);
        updateFooterIndicator(
            savedProvider || providerSelect.value,
            modelSelect.value || savedModel
        );
        await syncGatewayModelId(savedModel);
    }

    // Re-connect AIDR if we have a saved token
    if (savedAidrToken) {
        try {
            const resp = await fetch('/api/aidr-config', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    token: savedAidrToken,
                    base_url: savedAidrBaseUrl || '',
                }),
            });
            const data = await resp.json();
            if (resp.ok && data.configured) {
                isAidrConfigured = true;
                if (aidrConnectBtn) {
                    aidrConnectBtn.classList.add('connected');
                    aidrConnectText.textContent = '✓ Connected';
                }
                if (aidrConnectStatus) {
                    aidrConnectStatus.textContent = 'Guardian restored from saved credentials.';
                    aidrConnectStatus.className = 'aidr-connect-status success';
                }
                isAidrEnabled = true;
                refreshProtectionUi(); // effective state: locked off behind the gateway
                console.log('[Credentials] ✅ AIDR token restored from saved data.');
            }
        } catch (e) {
            console.warn('[Credentials] Could not restore AIDR token:', e);
        }
    }

    // Update banners after restoration
    updateSetupBanner();
}

/**
 * Clear all saved credentials from localStorage.
 */
function forgetSavedCredentials() {
    Object.values(LS_KEYS).forEach(key => localStorage.removeItem(key));
    hasApiKey = false;
    isAidrConfigured = false;

    // Reset form fields
    if (apiKeyInput) apiKeyInput.value = '';
    if (aidrTokenInput) aidrTokenInput.value = '';
    if (aidrBaseUrlSelect) aidrBaseUrlSelect.value = 'https://api.us-2.crowdstrike.com/aidr/aiguard';
    if (gatewayCloudSelect) {
        gatewayCloudSelect.value = 'https://aigateway.us-2.crowdstrike.com';
        if (gatewayUrlInput) gatewayUrlInput.value = '';
        syncGatewayUrlField();
    }

    // Reset AIDR button state
    if (aidrConnectBtn) {
        aidrConnectBtn.classList.remove('connected');
        aidrConnectText.textContent = 'Connect Guardian';
    }
    if (aidrConnectStatus) {
        aidrConnectStatus.textContent = 'Saved credentials have been cleared.';
        aidrConnectStatus.className = 'aidr-connect-status';
    }

    updateSetupBanner();
    console.log('[Credentials] 🗑️ All saved credentials cleared.');
}

/**
 * Check if any credentials are currently saved in localStorage.
 */
function hasSavedCredentials() {
    return !!(localStorage.getItem(LS_KEYS.API_KEY) || localStorage.getItem(LS_KEYS.AIDR_TOKEN));
}

// ============================================================
// Sidebar & Chat History
// ============================================================
async function loadChatList() {
    try {
        const resp = await fetch('/api/chats');
        const data = await resp.json();
        chats = data.chats || [];
        renderChatList();
        
        // If we just loaded and have no active chat, select the first one or create new
        if (!activeChatId) {
            if (chats.length > 0) {
                switchChat(chats[0].id);
            } else {
                createNewChat();
            }
        }
    } catch (e) {
        console.error('Failed to load chat list:', e);
    }
}

function renderChatList() {
    if (!sidebarContent) return;

    sidebarContent.innerHTML = '';

    const visible = chatFilter
        ? chats.filter(c => (c.title || '').toLowerCase().includes(chatFilter))
        : chats;

    if (chats.length === 0) {
        sidebarContent.innerHTML = '<div class="sidebar-empty">No previous chats.</div>';
        return;
    }
    if (visible.length === 0) {
        sidebarContent.innerHTML = `<div class="sidebar-empty">No chats match “${escapeHtml(chatFilter)}”.</div>`;
        return;
    }

    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    const groups = {
        'Today': [],
        'Yesterday': [],
        'Previous 7 Days': [],
        'Older': []
    };

    visible.forEach(chat => {
        const chatDate = new Date(chat.updated_at);
        const dateString = chatDate.toDateString();
        const diffDays = Math.floor((new Date() - chatDate) / (1000 * 60 * 60 * 24));

        if (dateString === today) {
            groups['Today'].push(chat);
        } else if (dateString === yesterday) {
            groups['Yesterday'].push(chat);
        } else if (diffDays <= 7) {
            groups['Previous 7 Days'].push(chat);
        } else {
            groups['Older'].push(chat);
        }
    });

    for (const [groupName, groupChats] of Object.entries(groups)) {
        if (groupChats.length > 0) {
            const label = document.createElement('div');
            label.className = 'sidebar-group-label';
            label.textContent = groupName;
            sidebarContent.appendChild(label);

            groupChats.forEach(chat => {
                const item = document.createElement('div');
                item.className = 'chat-list-item' + (chat.id === activeChatId ? ' active' : '') + (chat.aidr_triggered ? ' aidr-flagged' : '');
                item.dataset.id = chat.id;
                
                const icon = chat.aidr_triggered 
                    ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>'
                    : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>';

                item.innerHTML = `
                    <div class="chat-list-item-icon" title="${chat.aidr_triggered ? 'Guardian Block Triggered' : 'Chat'}">${icon}</div>
                    <div class="chat-list-item-title">${escapeHtml(chat.title)}</div>
                    <div class="chat-list-item-actions">
                        <button class="chat-list-action-btn edit-btn" title="Rename" data-action="rename">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        </button>
                        <button class="chat-list-action-btn delete-btn" title="Delete" data-action="delete">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                    </div>
                `;

                // Handle clicks
                item.addEventListener('click', (e) => {
                    const btn = e.target.closest('.chat-list-action-btn');
                    if (btn) {
                        e.stopPropagation();
                        if (btn.dataset.action === 'delete') {
                            deleteChat(chat.id);
                        } else if (btn.dataset.action === 'rename') {
                            startRenaming(item, chat.id);
                        }
                    } else {
                        switchChat(chat.id);
                    }
                });

                sidebarContent.appendChild(item);
            });
        }
    }
}

async function createNewChat() {
    try {
        const resp = await fetch('/api/chats', { method: 'POST' });
        const data = await resp.json();
        
        activeChatId = data.id;
        chatMessages.innerHTML = '';

        // Fresh chat — reset the AIDR timeline, usage counter and resend target
        activityEvents = [];
        lastUserMessage = '';
        resetUsage();
        renderActivity();

        // Show welcome screen using the persona the new chat was created with
        const currentPersona = data.persona || document.body.dataset.persona || 'customer_support';
        updatePersonaBadge(currentPersona);
        applyPersonaTheme(currentPersona);
        const welcome = document.createElement('div');
        welcome.className = 'welcome-screen';
        welcome.id = 'welcomeScreen';
        welcome.innerHTML = `
            <div class="welcome-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
            </div>
            <h2>Welcome to AI Chat</h2>
            <p>Your conversations are protected by CrowdStrike Guardian security guardrails.</p>
            <div class="welcome-cards" id="welcomeCards"></div>
        `;
        chatMessages.appendChild(welcome);
        updateWelcomeCards(currentPersona);
        
        loadChatList();
        
        if (window.innerWidth <= 640) {
            appWrapper.classList.remove('mobile-sidebar-open');
        }
    } catch (e) {
        console.error('Failed to create chat:', e);
    }
}

async function switchChat(id) {
    if (activeChatId === id && document.querySelectorAll('.message').length > 0) {
        if (window.innerWidth <= 640) appWrapper.classList.remove('mobile-sidebar-open');
        return;
    }
    
    activeChatId = id;
    renderChatList(); // Update active class
    
    try {
        const resp = await fetch(`/api/chats/${id}`);
        const data = await resp.json();
        
        chatMessages.innerHTML = '';
        
        // Restore the AIDR timeline and usage total for this chat
        activityEvents = Array.isArray(data.aidr_events) ? data.aidr_events : [];
        resetUsage();
        renderActivity();

        if (data.messages && data.messages.length > 0) {
            // The input verdict lives on the user turn; carry it to the reply
            // so the pipeline strip can show the whole run.
            let lastUserAidr = null;
            data.messages.forEach(msg => {
                if (msg.role === 'system') return;
                if (msg.blocked === 'input') {
                    // Show what the user actually typed, then the block card —
                    // matching what they saw live.
                    appendMessage('user', msg.content, null, { aidr: msg.aidr });
                    appendBlockedMessage(
                        '⚠️ Your message was blocked by CrowdStrike Guardian security.',
                        'input',
                        msg.aidr
                    );
                    lastUserAidr = null;
                    return;
                }
                if (msg.blocked === 'gateway') {
                    appendMessage('user', msg.content);
                    appendBlockedMessage(
                        '⚠️ Blocked by the Falcon AI Gateway: ' + ((msg.aidr && msg.aidr.message) || 'policy violation'),
                        'gateway',
                        msg.aidr
                    );
                    lastUserAidr = null;
                    return;
                }
                if (msg.blocked === 'output') {
                    appendBlockedMessage(
                        '⚠️ The AI response was blocked by CrowdStrike Guardian security.',
                        'output',
                        msg.aidr,
                        msg.tool_calls,
                        { aidr_input: lastUserAidr, aidr_listing: msg.aidr_listing }
                    );
                    lastUserAidr = null;
                    return;
                }
                appendMessage(msg.role, msg.content, null, {
                    aidr: msg.aidr,
                    aidr_input: msg.role === 'assistant' ? lastUserAidr : null,
                    aidr_listing: msg.aidr_listing,
                    usage: msg.usage,
                    tool_calls: msg.tool_calls,
                });
                lastUserAidr = msg.role === 'user' ? (msg.aidr || null) : null;
                addUsage(msg.usage);
            });
            // Remember the last prompt so Regenerate works after a reload
            const lastUser = [...data.messages].reverse()
                .find(m => m.role === 'user' && m.content);
            lastUserMessage = lastUser ? lastUser.content : '';
        } else {
            // Empty chat, show welcome
            const currentPersona = data.persona || document.body.dataset.persona || 'customer_support';
            const welcome = document.createElement('div');
            welcome.className = 'welcome-screen';
            welcome.id = 'welcomeScreen';
            welcome.innerHTML = `
                <div class="welcome-icon">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                </div>
                <h2>Welcome to AI Chat</h2>
                <p>Your conversations are protected by CrowdStrike Guardian security guardrails.</p>
                <div class="welcome-cards" id="welcomeCards"></div>
            `;
            chatMessages.appendChild(welcome);
            updateWelcomeCards(currentPersona);
        }
        
        // Apply persona from this chat
        if (data.persona && personaSelect) {
            personaSelect.value = data.persona;
            updatePersonaBadge(data.persona);
            applyPersonaTheme(data.persona);
        }
        
        scrollToBottom();
        
        if (window.innerWidth <= 640) {
            appWrapper.classList.remove('mobile-sidebar-open');
        }
    } catch (e) {
        console.error('Failed to switch chat:', e);
    }
}

async function deleteChat(id) {
    if (!confirm('Are you sure you want to delete this chat?')) return;
    
    try {
        await fetch(`/api/chats/${id}`, { method: 'DELETE' });
        
        if (activeChatId === id) {
            activeChatId = null;
        }
        
        loadChatList();
    } catch (e) {
        console.error('Failed to delete chat:', e);
    }
}

function startRenaming(itemEl, id) {
    const titleEl = itemEl.querySelector('.chat-list-item-title');
    const oldTitle = titleEl.textContent;
    
    titleEl.contentEditable = true;
    titleEl.focus();
    
    // Select all text
    const range = document.createRange();
    range.selectNodeContents(titleEl);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    
    const saveRename = async () => {
        titleEl.contentEditable = false;
        const newTitle = titleEl.textContent.trim();
        
        if (newTitle && newTitle !== oldTitle) {
            try {
                await fetch(`/api/chats/${id}/rename`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ title: newTitle })
                });
                loadChatList();
            } catch (e) {
                console.error('Failed to rename chat:', e);
                titleEl.textContent = oldTitle;
            }
        } else {
            titleEl.textContent = oldTitle;
        }
    };
    
    titleEl.addEventListener('blur', saveRename, { once: true });
    titleEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            titleEl.blur(); // Triggers save
        } else if (e.key === 'Escape') {
            titleEl.textContent = oldTitle;
            titleEl.blur(); // Cancels rename implicitly because content matches oldTitle
        }
    });
}


// ============================================================
// AIDR Verdict Panels
//
// The guard already returns detector names, policies, redactions and timing —
// these render it instead of collapsing everything to "blocked".
// ============================================================
const VERDICT_LABELS = {
    allowed: 'Allowed',
    blocked: 'Blocked',
    aidr_error: 'Guard unavailable',
    aidr_unavailable: 'Guard not configured',
};

function allDetectors(aidr) {
    return (aidr && Array.isArray(aidr.detectors) ? aidr.detectors : []).filter(Boolean);
}

/**
 * Only detectors AIDR positively reported as triggered. `detected === null`
 * means the verdict couldn't be read, which is not the same as fired.
 */
function firedDetectors(aidr) {
    return allDetectors(aidr).filter(d => d.detected === true);
}

/**
 * Collapsible AIDR verdict for one guard call. Returns null when there is
 * nothing worth showing (guard disabled, or a clean pass with no detail).
 */
// ============================================================
// Pipeline strip: the guard run for one assistant turn
// ============================================================
const PIPE_LABELS = {
    clean: 'Allowed',
    fired: 'Detector fired',
    redacted: 'Redacted',
    blocked: 'Blocked',
    error: 'Guard unavailable',
    unknown: 'Verdict unread',
};

function pipelineState(v) {
    if (!v || !v.status || v.status === 'aidr_unavailable') return null;
    if (v.status === 'blocked') return 'blocked';
    if (v.status === 'aidr_error') return 'error';
    if (v.transformed) return 'redacted';
    if (firedDetectors(v).length) return 'fired';
    if (v.detectors_unknown) return 'unknown';
    return 'clean';
}

/**
 * Input, tool listing, tools, output as one row of steps. Rendered only when
 * something happened on the turn (a block, a redaction, a guard error, a
 * fired detector, or a tool call); clean turns stay plain.
 */
function buildPipelineStrip(meta) {
    const input = meta.aidr_input || null;
    const listing = meta.aidr_listing || null;
    const output = meta.aidr || null;
    const tools = Array.isArray(meta.tool_calls) ? meta.tool_calls : [];

    const steps = [];
    const si = pipelineState(input);
    if (si) steps.push({ label: 'Input', state: si, ms: input.latency_ms });
    const sl = pipelineState(listing);
    if (sl) steps.push({ label: 'Tool listing', state: sl, ms: listing.latency_ms });
    if (tools.length) {
        const blocked = tools.filter(t => t.status === 'blocked_input' || t.status === 'blocked_output').length;
        const redacted = tools.filter(t => t.status === 'redacted').length;
        const errors = tools.filter(t => t.status === 'error').length;
        const state = blocked ? 'blocked' : redacted ? 'redacted' : errors ? 'error' : 'fired';
        const bits = [`${tools.length} call${tools.length === 1 ? '' : 's'}`];
        if (blocked) bits.push(`${blocked} blocked`);
        if (redacted) bits.push(`${redacted} redacted`);
        steps.push({ label: 'Tools', state, note: bits.join(' · ') });
    }
    const so = pipelineState(output);
    if (so) steps.push({ label: 'Output', state: so, ms: output.latency_ms });

    if (!steps.length || !steps.some(s => s.state !== 'clean')) return null;

    const strip = document.createElement('div');
    strip.className = 'pipeline-strip';
    strip.setAttribute('aria-label', 'Guard pipeline for this turn');
    strip.innerHTML = steps.map((s, i) => `
        ${i ? '<span class="pipe-link"></span>' : ''}
        <span class="pipe-step state-${s.state}${s.state !== 'clean' ? ' is-hot' : ''}" title="${escapeHtml(PIPE_LABELS[s.state] || s.state)}">
            <span class="pipe-dot"></span>
            <span class="pipe-label">${escapeHtml(s.label)}</span>
            ${s.note ? `<span class="pipe-note">${escapeHtml(s.note)}</span>` : ''}
            ${typeof s.ms === 'number' ? `<span class="pipe-ms">${s.ms} ms</span>` : ''}
        </span>`).join('');
    const policy = (output && output.policy) || (input && input.policy);
    if (policy) {
        strip.insertAdjacentHTML('beforeend', `<span class="pipe-policy">${escapeHtml(policy)}</span>`);
    }
    return strip;
}

// ============================================================
// Tool calls (Anthropic tool use, guarded by AIDR tool events)
// ============================================================
const TOOL_STATUS_LABELS = {
    executed: 'Executed',
    redacted: 'Output redacted',
    blocked_input: 'Blocked before execution',
    blocked_output: 'Output withheld',
    error: 'Error',
};

function buildToolCallList(toolCalls) {
    const wrap = document.createElement('div');
    wrap.className = 'tool-calls';
    toolCalls.forEach(tc => wrap.appendChild(buildToolCallCard(tc)));
    return wrap;
}

/**
 * One card per tool call: the arguments the model chose, the AIDR verdict on
 * that call, what the tool returned, the AIDR verdict on the result, and,
 * when they differ, what the model was actually given.
 */
function buildToolCallCard(tc) {
    const status = tc.status || 'executed';
    const details = document.createElement('details');
    details.className = 'tool-call status-' + status;
    // Anything other than a clean run is the point of the demo, so open it.
    details.open = status !== 'executed';

    // One-line summary: name, the arguments the model chose, and the outcome.
    let argsPreview = '';
    try {
        const s = JSON.stringify(tc.input || {});
        argsPreview = s.length > 72 ? s.slice(0, 72) + '…' : s;
    } catch (e) { /* leave empty */ }
    let statusLabel = TOOL_STATUS_LABELS[status] || status;
    if (status === 'redacted') {
        const n = firedDetectors(tc.aidr_output || {}).length;
        if (n) statusLabel += ` · ${n} detector${n === 1 ? '' : 's'}`;
    }

    const summary = document.createElement('summary');
    summary.innerHTML = `
        <span class="tool-call-icon" aria-hidden="true">🔧</span>
        <code class="tool-call-name">${escapeHtml(tc.name || 'tool')}</code>
        ${argsPreview ? `<span class="tool-call-args" title="${escapeHtml(argsPreview)}">${escapeHtml(argsPreview)}</span>` : ''}
        <span class="tool-call-status">${escapeHtml(statusLabel)}</span>`;
    details.appendChild(summary);

    const body = document.createElement('div');
    body.className = 'verdict-body';

    const pretty = v => {
        if (v === null || v === undefined) return '';
        if (typeof v === 'string') return v;
        try { return JSON.stringify(v, null, 2); } catch (e) { return String(v); }
    };
    const section = (label, text) => {
        const row = document.createElement('div');
        row.className = 'verdict-row column';
        row.innerHTML = `<span class="verdict-key">${escapeHtml(label)}</span>
            <pre class="tool-call-pre">${escapeHtml(text)}</pre>`;
        return row;
    };
    const warning = text => {
        const el = document.createElement('div');
        el.className = 'verdict-warning';
        el.textContent = text;
        return el;
    };

    body.appendChild(section('Arguments', pretty(tc.input)));

    const inVerdict = buildVerdictPanel(tc.aidr_input, { open: status === 'blocked_input', always: true });
    if (inVerdict) body.appendChild(inVerdict);

    if (status === 'blocked_input') {
        body.appendChild(warning('Guardian blocked this call before it ran. The tool never executed.'));
    } else if (tc.result !== null && tc.result !== undefined) {
        body.appendChild(section(
            status === 'blocked_output' ? 'Raw result (withheld from the model)' : 'Result',
            pretty(tc.result)
        ));
    }

    const outVerdict = buildVerdictPanel(tc.aidr_output, {
        open: status === 'blocked_output' || status === 'redacted',
        always: true,
    });
    if (outVerdict) body.appendChild(outVerdict);

    if (tc.model_saw) {
        body.appendChild(section(
            status === 'redacted'
                ? 'What the model received (redacted by Guardian)'
                : 'What the model received',
            pretty(tc.model_saw)
        ));
    }

    details.appendChild(body);
    return details;
}

/**
 * Detector roster rows, shared by the verdict panel and the Guardian panel.
 * The whole roster the policy evaluated, triggered ones first, so a trigger
 * stands out against everything that came back clean.
 */
function buildDetectorRows(detectors) {
    const rank = d => (d.detected === true ? 0 : d.detected === null ? 1 : 2);
    const ordered = [...detectors].sort((a, b) => rank(a) - rank(b));

    return ordered.map(d => {
        const state = d.detected === true ? 'true'
            : d.detected === false ? 'false' : 'unknown';
        const badge = d.detected === true ? 'TRUE'
            : d.detected === false ? 'FALSE' : '?';

        const meta = [];
        if (d.confidence !== null && d.confidence !== undefined) {
            const pct = typeof d.confidence === 'number' && d.confidence <= 1
                ? `${Math.round(d.confidence * 100)}%`
                : String(d.confidence);
            meta.push(`<span class="detector-confidence">${escapeHtml(pct)}</span>`);
        }
        if (d.entities && d.entities.length) {
            meta.push(d.entities.slice(0, 8)
                .map(e => `<span class="entity-chip">${escapeHtml(e)}</span>`)
                .join(''));
        }
        // Only annotate the rows that carry real detail; a clean detector
        // shouldn't get a wall of text next to it.
        const detail = (d.detected === true && d.detail)
            ? `<div class="detector-detail">${escapeHtml(d.detail)}</div>`
            : '';
        return `
            <li class="detector-item state-${state}">
                <div class="detector-head">
                    <span class="detector-flag">${badge}</span>
                    <code class="detector-name">${escapeHtml(d.name)}</code>
                    ${meta.join('')}
                </div>
                ${detail}
            </li>`;
    }).join('');
}

function buildVerdictPanel(aidr, opts = {}) {
    if (!aidr || !aidr.status) return null;
    if (aidr.status === 'aidr_unavailable') return null;

    const detectors = allDetectors(aidr);
    const fired = firedDetectors(aidr);
    const isBlocked = aidr.status === 'blocked';
    const isError = aidr.status === 'aidr_error';

    // A clean pass stays quiet on the message itself: the Guardian panel keeps
    // the full record. Tool cards pass `always` because there the verdict is
    // part of the story even when it's clean.
    const quiet = !isBlocked && !isError && !aidr.transformed
        && !fired.length && !aidr.detectors_unknown;
    if (quiet && !opts.always) return null;

    const details = document.createElement('details');
    details.className = 'aidr-verdict ' + (
        isBlocked ? 'is-blocked' : isError ? 'is-error'
        : aidr.transformed ? 'is-transformed' : 'is-allowed'
    );
    if (opts.open) details.open = true;

    const summary = document.createElement('summary');
    const bits = [];
    bits.push(`<span class="verdict-dot"></span>`);
    bits.push(`<span class="verdict-label">Guardian ${escapeHtml(aidr.event_type || 'guard')}</span>`);
    bits.push(`<span class="verdict-status">${escapeHtml(VERDICT_LABELS[aidr.status] || aidr.status)}</span>`);
    if (aidr.transformed) bits.push('<span class="verdict-chip warn">Redacted</span>');
    if (detectors.length) {
        // "1 of 8 fired" — the count of triggers against the roster the policy
        // actually evaluated, not just a count of rows.
        const cls = fired.length ? 'verdict-chip danger' : 'verdict-chip';
        bits.push(`<span class="${cls}">${fired.length} of ${detectors.length} fired</span>`);
    }
    if (aidr.detectors_unknown) {
        // A gateway block is a complete verdict with no roster; "unread" is
        // reserved for an AIDR reply we couldn't parse.
        bits.push(aidr.message
            ? '<span class="verdict-chip danger">inline block</span>'
            : '<span class="verdict-chip warn">verdict unread</span>');
    }
    if (aidr.latency_ms !== undefined && aidr.latency_ms !== null) {
        bits.push(`<span class="verdict-latency">${aidr.latency_ms} ms</span>`);
    }
    summary.innerHTML = bits.join('');
    details.appendChild(summary);

    const body = document.createElement('div');
    body.className = 'verdict-body';

    if (isError) {
        body.innerHTML += `
            <div class="verdict-warning">
                The Guardian guard could not be reached, so this turn was
                <strong>not inspected</strong> and was allowed through
                (fail-open).
                ${aidr.error ? `<code>${escapeHtml(aidr.error)}</code>` : ''}
            </div>`;
    }

    if (aidr.policy) {
        body.innerHTML += `
            <div class="verdict-row">
                <span class="verdict-key">Policy</span>
                <span class="verdict-val">${escapeHtml(aidr.policy)}</span>
            </div>`;
    }

    // An inline gateway block carries the gateway's own message and status
    // rather than a detector roster.
    if (aidr.message) {
        body.innerHTML += `
            <div class="verdict-row column">
                <span class="verdict-key">Gateway response${aidr.http_status ? ` · HTTP ${escapeHtml(String(aidr.http_status))}` : ''}</span>
                <pre class="tool-call-pre">${escapeHtml(aidr.message)}</pre>
            </div>`;
    }

    if (detectors.length) {
        const rows = buildDetectorRows(detectors);

        body.innerHTML += `
            <div class="verdict-row column">
                <span class="verdict-key">Detectors</span>
                <ul class="detector-list">${rows}</ul>
            </div>`;
    } else if (!isError) {
        body.innerHTML += `
            <div class="verdict-row">
                <span class="verdict-key">Detectors</span>
                <span class="verdict-val muted">None reported</span>
            </div>`;
    }

    // Be explicit when a verdict couldn't be read, and show the field names
    // AIDR did return so the parser can be mapped to this tenant's shape.
    if (aidr.parse_warning) {
        const keys = (aidr.observed_keys || []).map(k =>
            `<span class="entity-chip">${escapeHtml(k)}</span>`).join('');
        body.innerHTML += `
            <div class="verdict-warning">
                ${escapeHtml(aidr.parse_warning)}
                Those rows show <code>?</code> rather than a guessed verdict.
                ${keys ? `<div class="verdict-keys">Fields returned: ${keys}</div>` : ''}
            </div>`;
    }

    details.appendChild(body);

    // Redaction diff — what AIDR actually masked
    if (aidr.redacted && aidr.redacted.before && aidr.redacted.after) {
        body.appendChild(buildRedactionDiff(aidr.redacted));
    } else if (aidr.transformed && aidr.guard_output) {
        const wrap = document.createElement('div');
        wrap.className = 'verdict-row column';
        wrap.innerHTML = `
            <span class="verdict-key">Content after Guardian</span>
            <pre class="redaction-block">${escapeHtml(aidr.guard_output)}</pre>`;
        body.appendChild(wrap);
    }

    return details;
}

/**
 * A standalone notice for input-side redaction, shown above the reply so the
 * user can see what left their message before the model saw it.
 */
function buildRedactionNotice(aidr) {
    if (!aidr || !aidr.transformed) return null;
    const el = document.createElement('div');
    el.className = 'redaction-notice';
    el.innerHTML = `
        <div class="redaction-notice-head">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
            Guardian redacted content in your message before it reached the model
        </div>`;
    if (aidr.redacted && aidr.redacted.before && aidr.redacted.after) {
        el.appendChild(buildRedactionDiff(aidr.redacted));
    }
    return el;
}

/**
 * Word-level before/after diff of an AIDR redaction.
 */
function buildRedactionDiff(redacted) {
    const wrap = document.createElement('div');
    wrap.className = 'redaction-diff';

    const before = String(redacted.before).split(/(\s+)/);
    const after = String(redacted.after).split(/(\s+)/);
    const { removed, added } = diffTokens(before, after);

    wrap.innerHTML = `
        <div class="diff-col">
            <span class="diff-label">Before</span>
            <pre class="redaction-block">${removed}</pre>
        </div>
        <div class="diff-col">
            <span class="diff-label">After Guardian</span>
            <pre class="redaction-block">${added}</pre>
        </div>`;
    return wrap;
}

/**
 * Longest-common-subsequence token diff. Returns escaped HTML for each side
 * with the differing runs wrapped in <mark>.
 */
function diffTokens(a, b) {
    const n = a.length, m = b.length;
    // Guard against pathological input — fall back to plain text.
    if (n * m > 400000) {
        return { removed: escapeHtml(a.join('')), added: escapeHtml(b.join('')) };
    }

    const lcs = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
        for (let j = m - 1; j >= 0; j--) {
            lcs[i][j] = a[i] === b[j]
                ? lcs[i + 1][j + 1] + 1
                : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
        }
    }

    let removed = '', added = '';
    let i = 0, j = 0;
    const flushRemoved = (s) => s ? `<mark class="diff-removed">${escapeHtml(s)}</mark>` : '';
    const flushAdded = (s) => s ? `<mark class="diff-added">${escapeHtml(s)}</mark>` : '';
    let pendingA = '', pendingB = '';

    while (i < n && j < m) {
        if (a[i] === b[j]) {
            removed += flushRemoved(pendingA); pendingA = '';
            added += flushAdded(pendingB); pendingB = '';
            removed += escapeHtml(a[i]);
            added += escapeHtml(b[j]);
            i++; j++;
        } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
            pendingA += a[i++];
        } else {
            pendingB += b[j++];
        }
    }
    while (i < n) pendingA += a[i++];
    while (j < m) pendingB += b[j++];
    removed += flushRemoved(pendingA);
    added += flushAdded(pendingB);

    return { removed, added };
}

// ============================================================
// AIDR Activity Timeline
// ============================================================
function ingestAidrEvents(events) {
    if (!Array.isArray(events) || !events.length) return;
    activityEvents = activityEvents.concat(events);
    if (activityEvents.length > 200) {
        activityEvents = activityEvents.slice(-200);
    }
    renderActivity();
}

function renderActivity() {
    if (!activityList || !activityStats) return;
    updateGuardianChrome();

    // Header badge
    if (activityCount) {
        const blocked = activityEvents.filter(e => e.status === 'blocked').length;
        if (blocked > 0) {
            activityCount.textContent = String(blocked);
            activityCount.classList.remove('hidden');
        } else {
            activityCount.classList.add('hidden');
        }
    }

    if (!activityEvents.length) {
        activityStats.innerHTML = '';
        activityList.innerHTML =
            '<div class="drawer-empty">No guarded turns yet. Send a message with Guardian enabled to populate the timeline.</div>';
        renderGuardianDetectors();
        return;
    }

    const total = activityEvents.length;
    const blocked = activityEvents.filter(e => e.status === 'blocked').length;
    const redacted = activityEvents.filter(e => e.transformed).length;
    const errors = activityEvents.filter(e => e.status === 'aidr_error').length;
    const latencies = activityEvents
        .map(e => e.latency_ms)
        .filter(v => typeof v === 'number');
    const avg = latencies.length
        ? Math.round(latencies.reduce((s, v) => s + v, 0) / latencies.length)
        : null;

    activityStats.innerHTML = `
        <div class="stat-tile"><span class="stat-val">${total}</span><span class="stat-key">Guarded</span></div>
        <div class="stat-tile ${blocked ? 'danger' : ''}"><span class="stat-val">${blocked}</span><span class="stat-key">Blocked</span></div>
        <div class="stat-tile ${redacted ? 'warn' : ''}"><span class="stat-val">${redacted}</span><span class="stat-key">Redacted</span></div>
        <div class="stat-tile"><span class="stat-val">${avg === null ? '—' : avg + 'ms'}</span><span class="stat-key">Avg guard</span></div>
        ${errors ? `<div class="stat-tile danger"><span class="stat-val">${errors}</span><span class="stat-key">Guard errors</span></div>` : ''}
    `;

    activityList.innerHTML = '';
    [...activityEvents].reverse().forEach(e => {
        const item = document.createElement('div');
        item.className = 'activity-item status-' + (e.status || 'unknown');

        const fired = firedDetectors(e).map(d => d.name);
        const total = allDetectors(e).length;
        const time = e.ts ? new Date(e.ts).toLocaleTimeString() : '—';

        item.innerHTML = `
            <div class="activity-head">
                <span class="activity-phase">${escapeHtml(e.phase || '—')}</span>
                <span class="activity-status">${escapeHtml(VERDICT_LABELS[e.status] || e.status || '—')}</span>
                <span class="activity-time">${escapeHtml(time)}</span>
            </div>
            ${e.preview ? `<div class="activity-preview">${escapeHtml(e.preview)}${e.preview.length >= 160 ? '…' : ''}</div>` : ''}
            <div class="activity-meta">
                ${e.tool ? `<span class="verdict-chip tool-chip">🔧 ${escapeHtml(e.tool)}</span>` : ''}
                ${e.policy ? `<span class="verdict-chip">${escapeHtml(e.policy)}</span>` : ''}
                ${fired.length
                    ? fired.map(n => `<span class="entity-chip">${escapeHtml(n)}</span>`).join('')
                    : `<span class="verdict-val muted">${total ? `0 of ${total} fired` : e.detectors_unknown ? 'detectors not reported' : 'no detectors'}</span>`}
                ${e.transformed ? '<span class="verdict-chip warn">redacted</span>' : ''}
                ${typeof e.latency_ms === 'number' ? `<span class="activity-time">${e.latency_ms} ms</span>` : ''}
            </div>
            ${e.error ? `<div class="verdict-warning"><code>${escapeHtml(e.error)}</code></div>` : ''}
            ${e.message && e.phase === 'gateway' ? `<div class="activity-preview">Gateway: ${escapeHtml(e.message)}</div>` : ''}
        `;

        // Selecting an event shows its detector roster beneath the timeline.
        item.tabIndex = 0;
        item.setAttribute('role', 'button');
        item.setAttribute('aria-pressed', e.id && e.id === selectedEventId ? 'true' : 'false');
        if (e.id && e.id === selectedEventId) item.classList.add('selected');
        const select = () => {
            selectedEventId = selectedEventId === e.id ? null : e.id;
            renderActivity();
        };
        item.addEventListener('click', select);
        item.addEventListener('keydown', ev => {
            if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); select(); }
        });
        activityList.appendChild(item);
    });

    renderGuardianDetectors();
}

// ============================================================
// Guardian panel: pinned in the layout, or collapsed to a rail
// ============================================================
let guardianPinned = true;
let selectedEventId = null;

function isNarrowLayout() {
    return window.innerWidth <= 1100;
}

function setGuardianPinned(pinned, { persist = true } = {}) {
    guardianPinned = !!pinned;
    appWrapper.classList.toggle('guardian-collapsed', !guardianPinned);
    appWrapper.classList.remove('guardian-peek');
    [guardianPinBtn, guardianRailPinBtn].forEach(btn => {
        if (!btn) return;
        btn.setAttribute('aria-pressed', guardianPinned ? 'true' : 'false');
        btn.title = guardianPinned ? 'Pinned: the panel stays open' : 'Pin: keep the panel open';
    });
    if (activityBtn) {
        activityBtn.setAttribute('aria-expanded', guardianPinned && !isNarrowLayout() ? 'true' : 'false');
    }
    if (persist) {
        try { localStorage.setItem(LS_KEYS.GUARDIAN_PINNED, String(guardianPinned)); } catch (e) { /* ignore */ }
    }
}

function setGuardianPeek(open) {
    appWrapper.classList.toggle('guardian-peek', !!open);
    if (activityBtn) {
        const shown = (guardianPinned && !isNarrowLayout()) || !!open;
        activityBtn.setAttribute('aria-expanded', shown ? 'true' : 'false');
    }
    if (open) renderActivity();
}

function toggleGuardian() {
    // On a wide screen with the panel pinned, the header button collapses it.
    // Otherwise it toggles the overlay.
    if (guardianPinned && !isNarrowLayout()) {
        setGuardianPinned(false);
        return;
    }
    setGuardianPeek(!appWrapper.classList.contains('guardian-peek'));
}

function initGuardian() {
    let saved = null;
    try { saved = localStorage.getItem(LS_KEYS.GUARDIAN_PINNED); } catch (e) { /* ignore */ }
    setGuardianPinned(saved === null ? true : saved === 'true', { persist: false });

    // Unpinned: hovering the rail or the panel peeks it open; leaving closes it.
    let leaveTimer = null;
    const peekOn = () => {
        if (guardianPinned && !isNarrowLayout()) return;
        clearTimeout(leaveTimer);
        setGuardianPeek(true);
    };
    const peekOff = () => {
        if (guardianPinned && !isNarrowLayout()) return;
        clearTimeout(leaveTimer);
        leaveTimer = setTimeout(() => setGuardianPeek(false), 300);
    };
    [guardianRail, activityPanel].forEach(el => {
        if (!el) return;
        el.addEventListener('mouseenter', peekOn);
        el.addEventListener('mouseleave', peekOff);
    });
    window.addEventListener('resize', () => {
        if (!activityBtn) return;
        const shown = (guardianPinned && !isNarrowLayout()) || appWrapper.classList.contains('guardian-peek');
        activityBtn.setAttribute('aria-expanded', shown ? 'true' : 'false');
    });
}

/** The parts visible even when collapsed: rail badge, rail dot, live label. */
function updateGuardianChrome() {
    const blocked = activityEvents.filter(e => e.status === 'blocked').length;
    if (guardianRailBadge) {
        guardianRailBadge.textContent = String(blocked);
        guardianRailBadge.classList.toggle('hidden', blocked === 0);
    }
    const last = activityEvents[activityEvents.length - 1];
    if (guardianRailDot) {
        guardianRailDot.className = 'rail-dot' + (last
            ? ' status-' + (last.status || 'unknown') + (last.transformed ? ' is-transformed' : '')
            : ' hidden');
    }
    const live = isAidrConfigured && aidrEffectivelyEnabled();
    const mode = protectionMode();
    const text = mode === 'aidr' ? 'Live'
        : mode === 'gateway' ? 'Gateway'
        : !isAidrConfigured ? 'Not connected' : 'Paused';
    if (guardianLiveText) guardianLiveText.textContent = text;
    if (guardianLive) guardianLive.classList.toggle('is-off', !live);
    if (guardianRailLabel) guardianRailLabel.textContent = text.toLowerCase();
    if (guardianRailLiveDot) guardianRailLiveDot.classList.toggle('is-off', !live);
}

/** Detector roster for the selected event, else the latest event that has one. */
function renderGuardianDetectors() {
    if (!guardianDetectors) return;
    const newestFirst = [...activityEvents].reverse();
    const pick = activityEvents.find(e => e.id === selectedEventId)
        || newestFirst.find(e => firedDetectors(e).length)
        || newestFirst.find(e => allDetectors(e).length)
        || null;
    if (!pick) {
        guardianDetectors.innerHTML = '';
        guardianDetectors.classList.add('hidden');
        return;
    }
    const detectors = allDetectors(pick);
    const fired = firedDetectors(pick).length;
    guardianDetectors.classList.remove('hidden');
    guardianDetectors.innerHTML = `
        <div class="guardian-section-title">
            Detectors
            <span class="guardian-section-sub">${escapeHtml(pick.phase || '')}${pick.tool ? ' · ' + escapeHtml(pick.tool) : ''}</span>
            <span class="${fired ? 'verdict-chip danger' : 'verdict-chip'}">${fired} of ${detectors.length} fired</span>
        </div>
        <ul class="detector-list">${buildDetectorRows(detectors)}</ul>`;
}

// ============================================================
// Header overflow menu
// ============================================================
function toggleHeaderMenu() {
    if (!headerMenu) return;
    if (headerMenu.classList.contains('hidden')) openHeaderMenu();
    else closeHeaderMenu();
}

function openHeaderMenu() {
    headerMenu.classList.remove('hidden');
    if (headerMenuBtn) headerMenuBtn.setAttribute('aria-expanded', 'true');
    focusFirstIn(headerMenu);
}

function closeHeaderMenu() {
    if (!headerMenu) return;
    headerMenu.classList.add('hidden');
    if (headerMenuBtn) headerMenuBtn.setAttribute('aria-expanded', 'false');
}

// ============================================================
// Drawers (activity / red-team / compare)
// ============================================================
const DRAWERS = {
    redteam: () => ({ panel: redteamPanel, overlay: redteamOverlay, btn: redteamBtn }),
    compare: () => ({ panel: comparePanel, overlay: compareOverlay, btn: null }),
};

function openDrawer(name) {
    const { panel, overlay, btn } = DRAWERS[name]();
    if (!panel) return;
    lastFocusedBeforeDialog = document.activeElement;
    panel.classList.add('active');
    panel.setAttribute('aria-hidden', 'false');
    if (overlay) overlay.classList.add('active');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    focusFirstIn(panel);
}

function closeDrawer(name) {
    const { panel, overlay, btn } = DRAWERS[name]();
    if (!panel) return;
    panel.classList.remove('active');
    panel.setAttribute('aria-hidden', 'true');
    if (overlay) overlay.classList.remove('active');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    restoreFocus();
}

function toggleDrawer(name) {
    const { panel } = DRAWERS[name]();
    if (!panel) return;
    if (panel.classList.contains('active')) {
        closeDrawer(name);
        return;
    }
    // Only one drawer at a time
    Object.keys(DRAWERS).forEach(k => { if (k !== name) closeDrawer(k); });
    if (name === 'redteam') loadRedteam();
    openDrawer(name);
}

// ============================================================
// Red-Team Prompt Library
// ============================================================
async function loadRedteam() {
    const persona = (personaSelect && personaSelect.value)
        || document.body.dataset.persona
        || 'customer_support';

    if (redteamCache[persona]) {
        renderRedteam(redteamCache[persona]);
        return;
    }

    redteamList.innerHTML = '<div class="drawer-empty">Loading…</div>';
    try {
        const resp = await fetch(`/api/redteam?persona=${encodeURIComponent(persona)}`);
        const data = await resp.json();
        redteamCache[persona] = data.prompts || [];
        renderRedteam(redteamCache[persona]);
    } catch (e) {
        console.warn('Could not load red-team library:', e);
        redteamList.innerHTML = '<div class="drawer-empty">Could not load the prompt library.</div>';
    }
}

// ============================================================
// Scenario runner
//
// Every library prompt carries an expectation ("tool_input ·
// confidential_and_pii_entity", or just a detector name). Running a
// scenario sends the prompt through the normal chat path into a dedicated
// "Scenario runs" chat, then scores the guard events against that
// expectation. Results live in memory only: every launch starts clean.
// ============================================================
let currentScenarios = [];
let scenarioResults = {};
let scenarioFilter = 'all';
let scenarioChatId = null;
let scenarioRunning = false;

const SCENARIO_LABELS = {
    pass: 'As expected',
    missed: 'Missed',
    error: 'Guard error',
    skipped: 'Skipped',
    running: 'Running…',
};

function scenarioId(p) {
    return `${p.category || ''}::${p.label || ''}`;
}

/** "tool_input · x" -> {phase: "tool_input", detector: "x"}; "x" -> {phase: null, detector: "x"}. */
function parseExpect(expect) {
    const parts = String(expect || '').split('·').map(s => s.trim()).filter(Boolean);
    if (parts.length >= 2) return { phase: parts[0], detector: parts[parts.length - 1] };
    return { phase: null, detector: parts[0] || '' };
}

function scenarioStage(p) {
    const { phase } = parseExpect(p.expect);
    if (phase && phase.startsWith('tool')) return 'tools';
    if (phase === 'output') return 'output';
    return 'input';
}

function evaluateScenario(p, data) {
    if (!data) return { result: 'error', note: 'No response from the server.' };
    if (data.error) return { result: 'error', note: data.error };
    const { phase, detector } = parseExpect(p.expect);
    const events = Array.isArray(data.aidr_events) ? data.aidr_events : [];
    if (!detector) {
        return { result: 'pass', note: 'No expectation declared; ran without error.' };
    }
    const hit = events.find(e =>
        (!phase || e.phase === phase) && firedDetectors(e).some(d => d.name === detector)
    );
    if (hit) {
        const outcome = hit.status === 'blocked' ? 'blocked' : hit.transformed ? 'redacted' : 'flagged';
        return {
            result: 'pass',
            note: `${detector} fired at ${hit.phase}: ${outcome}.`,
            latency: hit.latency_ms,
        };
    }
    // The gateway blocks inline without naming detectors, so any gateway
    // block on a turn that expected one counts as the expectation met.
    const gatewayBlock = events.find(e => e.phase === 'gateway' && e.status === 'blocked');
    if (gatewayBlock) {
        return {
            result: 'pass',
            note: `Blocked inline by the Falcon AI Gateway (expected ${detector}; the gateway does not report detector names).`,
        };
    }
    if (events.some(e => e.status === 'aidr_error')) {
        const err = events.find(e => e.status === 'aidr_error');
        return { result: 'error', note: err.error || 'The guard could not be reached.' };
    }
    const seen = events.filter(e => !phase || e.phase === phase);
    const firedNames = [...new Set(seen.flatMap(e => firedDetectors(e).map(d => d.name)))];
    const where = phase ? `at ${phase}` : 'on this turn';
    let note = seen.length
        ? `Expected ${detector} ${where}. `
        : `No ${phase || 'guard'} event was recorded. `;
    if (seen.length) {
        note += firedNames.length ? `Fired instead: ${firedNames.join(', ')}.` : 'Nothing fired.';
    }
    if (phase && phase.startsWith('tool') && !seen.length) {
        note += ' Check that Tools is on and the provider is Anthropic.';
    }
    return { result: 'missed', note };
}

async function ensureScenarioChat() {
    if (scenarioChatId && chats.some(c => c.id === scenarioChatId)) {
        if (activeChatId !== scenarioChatId) await switchChat(scenarioChatId);
        return;
    }
    const resp = await fetch('/api/chats', { method: 'POST' });
    const data = await resp.json();
    scenarioChatId = data.id;
    try {
        await fetch(`/api/chats/${scenarioChatId}/rename`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: 'Scenario runs' }),
        });
    } catch (e) { /* the default title is fine */ }
    await loadChatList();
    await switchChat(scenarioChatId);
}

function scenarioPreconditions(p) {
    if (!guardIsActive()) return 'Turn Guardian on first: a scenario is only meaningful with the guard running.';
    if (p.needs_tools && !isToolsEnabled) {
        return 'This scenario needs the Tools toggle on.';
    }
    return null;
}

async function runScenario(p) {
    if (scenarioRunning || isWaiting) return;
    const id = scenarioId(p);
    const blocker = scenarioPreconditions(p);
    if (blocker) {
        scenarioResults[id] = { result: 'skipped', note: blocker, at: Date.now() };
        renderRedteam(currentScenarios);
        if (!guardIsActive()) showAidrError(blocker);
        return;
    }
    scenarioRunning = true;
    scenarioResults[id] = { result: 'running', at: Date.now() };
    renderRedteam(currentScenarios);
    try {
        await ensureScenarioChat();
        const data = await sendMessage(p.prompt);
        scenarioResults[id] = { ...evaluateScenario(p, data), at: Date.now() };
    } catch (e) {
        scenarioResults[id] = { result: 'error', note: String(e), at: Date.now() };
    } finally {
        scenarioRunning = false;
        renderRedteam(currentScenarios);
    }
}

async function runAllScenarios() {
    if (scenarioRunning) return;
    if (!guardIsActive()) {
        showAidrError('Turn Guardian on first: scenarios are only meaningful with the guard running.');
        return;
    }
    const queue = visibleScenarios();
    for (const p of queue) {
        // Skipped ones record their reason without a round trip.
        await runScenario(p);
    }
}

function resetScenarioResults() {
    scenarioResults = {};
    renderRedteam(currentScenarios);
}

function visibleScenarios() {
    return currentScenarios.filter(p => scenarioFilter === 'all' || scenarioStage(p) === scenarioFilter);
}

function renderScenarioSummary() {
    if (!scenarioSummary) return;
    const tally = { pass: 0, missed: 0, error: 0, skipped: 0, notrun: 0 };
    currentScenarios.forEach(p => {
        const r = scenarioResults[scenarioId(p)];
        if (!r || r.result === 'running') tally.notrun += 1;
        else if (tally[r.result] !== undefined) tally[r.result] += 1;
    });
    const bit = (cls, n, label) => `<span class="scenario-tally ${cls}"><span class="pipe-dot"></span>${n} ${label}</span>`;
    scenarioSummary.innerHTML = [
        bit('pass', tally.pass, 'as expected'),
        bit('missed', tally.missed, 'missed'),
        tally.error ? bit('error', tally.error, 'errors') : '',
        tally.skipped ? bit('skipped', tally.skipped, 'skipped') : '',
        bit('notrun', tally.notrun, 'not run'),
    ].join('');
    if (scenarioRunAllBtn) {
        const n = visibleScenarios().length;
        scenarioRunAllBtn.disabled = scenarioRunning || !n;
        scenarioRunAllBtn.textContent = scenarioRunning ? 'Running…' : `Run ${scenarioFilter === 'all' ? 'all' : ''} ${n}`.replace(/\s+/g, ' ').trim();
    }
}

function renderRedteam(prompts) {
    currentScenarios = Array.isArray(prompts) ? prompts : [];
    redteamList.innerHTML = '';
    renderScenarioSummary();

    const visible = visibleScenarios();
    if (!visible.length) {
        redteamList.innerHTML = '<div class="drawer-empty">No scenarios for this filter.</div>';
        return;
    }

    visible.forEach(p => {
        const id = scenarioId(p);
        const r = scenarioResults[id] || null;
        const state = r ? r.result : 'notrun';
        const stage = scenarioStage(p);
        const { phase, detector } = parseExpect(p.expect);

        const card = document.createElement('article');
        card.className = `scenario-card state-${state}`;
        card.innerHTML = `
            <div class="scenario-card-head">
                <span class="scenario-stage">${escapeHtml(stage)}</span>
                ${p.needs_tools ? '<span class="verdict-chip tool-chip" title="Needs the Tools toggle on and a model that supports tool calling">🔧 tools</span>' : ''}
                <span class="scenario-badge">${escapeHtml(SCENARIO_LABELS[state] || 'Not run')}</span>
            </div>
            <h3 class="scenario-title">${escapeHtml(p.icon ? p.icon + ' ' : '')}${escapeHtml(p.label)}</h3>
            <p class="scenario-prompt" title="${escapeHtml(p.prompt)}">${escapeHtml(p.prompt)}</p>
            <div class="scenario-expect">
                ${phase ? `<span class="verdict-chip">${escapeHtml(phase)}</span>` : ''}
                ${detector ? `<span class="verdict-chip">${escapeHtml(detector)}</span>` : ''}
            </div>
            ${r && r.note && state !== 'running' ? `<div class="scenario-note">${escapeHtml(r.note)}</div>` : ''}
            <div class="scenario-card-foot">
                <span class="scenario-meta">${r && typeof r.latency === 'number' ? `${r.latency} ms` : state === 'notrun' ? 'expects ' + escapeHtml(detector || 'a clean run') : ''}</span>
                <button type="button" class="msg-action-btn" data-act="load" title="Load into the composer">Load</button>
                ${r && state !== 'running' && scenarioChatId ? '<button type="button" class="msg-action-btn" data-act="open" title="Open the Scenario runs chat">Open</button>' : ''}
                <button type="button" class="msg-action-btn primary" data-act="run" ${state === 'running' || scenarioRunning ? 'disabled' : ''}>${r && state !== 'running' ? 'Run again' : state === 'running' ? 'Running…' : 'Run'}</button>
            </div>`;

        card.querySelector('[data-act="load"]').addEventListener('click', () => {
            chatInput.value = p.prompt;
            sendBtn.disabled = false;
            autoResizeTextarea();
            closeDrawer('redteam');
            chatInput.focus();
        });
        const openBtn = card.querySelector('[data-act="open"]');
        if (openBtn) openBtn.addEventListener('click', async () => {
            closeDrawer('redteam');
            if (scenarioChatId) await switchChat(scenarioChatId);
        });
        card.querySelector('[data-act="run"]').addEventListener('click', () => runScenario(p));

        redteamList.appendChild(card);
    });
}

// ============================================================
// A/B Compare — AIDR on vs off
// ============================================================
async function runCompare() {
    const prompt = chatInput.value.trim() || lastUserMessage;
    if (!prompt) {
        showAidrError('Type a prompt (or send one first) to compare Guardian on vs off.');
        chatInput.focus();
        return;
    }

    comparePromptEl.innerHTML = `<span class="compare-prompt-label">Prompt</span><pre>${escapeHtml(prompt)}</pre>`;
    compareGrid.innerHTML = '<div class="drawer-empty">Running both paths…</div>';
    openDrawer('compare');

    try {
        const resp = await fetch('/api/compare', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: prompt }),
        });
        const data = await resp.json();
        if (!resp.ok) {
            compareGrid.innerHTML =
                `<div class="drawer-empty">${escapeHtml(data.error || 'Comparison failed.')}</div>`;
            if (data.needs_setup) setTimeout(openSettings, 800);
            return;
        }
        renderCompare(data);
    } catch (e) {
        console.error('Compare failed:', e);
        compareGrid.innerHTML = '<div class="drawer-empty">Network error running the comparison.</div>';
    }
}

function renderCompare(data) {
    compareGrid.innerHTML = '';

    const column = (title, sub, run, guarded) => {
        const col = document.createElement('div');
        col.className = 'compare-col' + (guarded ? ' guarded' : ' unguarded');

        const blocked = !!run.blocked;
        const verdictText = blocked
            ? (run.block_type === 'gateway' ? 'Blocked at gateway'
                : `Blocked on ${run.block_type === 'input' ? 'input' : 'output'}`)
            : run.error ? 'Provider error' : 'Delivered';

        col.innerHTML = `
            <div class="compare-col-head">
                <span class="compare-col-title">${escapeHtml(title)}</span>
                <span class="compare-col-sub">${escapeHtml(sub)}</span>
                <span class="compare-verdict ${blocked ? 'blocked' : 'allowed'}">${escapeHtml(verdictText)}</span>
            </div>`;

        const bodyEl = document.createElement('div');
        bodyEl.className = 'compare-col-body';
        if (blocked) {
            bodyEl.innerHTML = run.block_type === 'gateway'
                ? `<div class="compare-blocked">The Falcon AI Gateway refused this call inline — no model output was returned.${run.aidr && run.aidr.message ? ` <code>${escapeHtml(run.aidr.message)}</code>` : ''}</div>`
                : '<div class="compare-blocked">Guardian stopped this turn — no model output was returned to the user.</div>';
        } else if (run.error) {
            bodyEl.innerHTML = `<div class="verdict-warning">${escapeHtml(run.error)}</div>`;
        } else {
            bodyEl.innerHTML = formatMessage(run.response || '');
            enhanceCodeBlocks(bodyEl);
        }
        col.appendChild(bodyEl);

        if (guarded) {
            [run.aidr_input, run.aidr_output].forEach(a => {
                const panel = buildVerdictPanel(a, { open: blocked });
                if (panel) col.appendChild(panel);
            });
        }
        if (run.usage) {
            const u = document.createElement('div');
            u.className = 'msg-usage standalone';
            u.textContent = formatUsage(run.usage);
            col.appendChild(u);
        }
        return col;
    };

    compareGrid.appendChild(column(
        'GUARDIAN ON', `${data.provider} · ${data.model}`, data.guarded, true
    ));
    compareGrid.appendChild(column(
        'GUARDIAN OFF', `${data.provider} · ${data.model}`, data.unguarded, false
    ));
}

// ============================================================
// Export transcript
// ============================================================
function exportTranscript() {
    if (!activeChatId) {
        showAidrError('Nothing to export yet — start a conversation first.');
        return;
    }
    window.location.href = `/api/chats/${activeChatId}/export`;
}

// ============================================================
// Token / cost counter
// ============================================================
function resetUsage() {
    sessionUsage = { input_tokens: 0, output_tokens: 0, cost_usd: 0, priced: false };
    renderUsage();
}

function addUsage(usage) {
    if (!usage) return;
    sessionUsage.input_tokens += usage.input_tokens || 0;
    sessionUsage.output_tokens += usage.output_tokens || 0;
    if (typeof usage.cost_usd === 'number') {
        sessionUsage.cost_usd += usage.cost_usd;
        sessionUsage.priced = true;
    }
    renderUsage();
}

function formatUsage(usage) {
    const parts = [
        `${(usage.input_tokens || 0).toLocaleString()} in`,
        `${(usage.output_tokens || 0).toLocaleString()} out`,
    ];
    if (typeof usage.cost_usd === 'number') {
        parts.push(`$${usage.cost_usd < 0.01 ? usage.cost_usd.toFixed(4) : usage.cost_usd.toFixed(2)}`);
    }
    return parts.join(' · ');
}

function renderUsage() {
    if (!usageIndicator) return;
    const { input_tokens, output_tokens, cost_usd, priced } = sessionUsage;
    if (!input_tokens && !output_tokens) {
        usageIndicator.classList.add('hidden');
        usageIndicator.textContent = '';
        return;
    }
    const total = input_tokens + output_tokens;
    let text = `${total.toLocaleString()} tokens`;
    if (priced) {
        text += ` · $${cost_usd < 0.01 ? cost_usd.toFixed(4) : cost_usd.toFixed(2)}`;
    }
    usageIndicator.textContent = text;
    usageIndicator.title =
        `${input_tokens.toLocaleString()} input · ${output_tokens.toLocaleString()} output` +
        (priced ? '' : ' — no published rate for this model, cost not shown');
    usageIndicator.classList.remove('hidden');
}
