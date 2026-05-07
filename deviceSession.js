import { base44 } from '@/api/base44Client';

// Generate or retrieve a persistent device ID
export function getDeviceId() {
  let id = localStorage.getItem('xauusd-device-id');
  if (!id) {
    id = 'dev-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem('xauusd-device-id', id);
  }
  return id;
}

// Parse a detailed device/OS name from user agent
export function getDeviceName() {
  const ua = navigator.userAgent;

  // iOS devices
  const iphoneMatch = ua.match(/iPhone\s*OS\s*([\d_]+)/i);
  if (iphoneMatch) {
    const osVer = iphoneMatch[1].replace(/_/g, '.');
    return `iOS ${osVer} – iPhone`;
  }
  const ipadMatch = ua.match(/iPad.*OS\s*([\d_]+)/i);
  if (ipadMatch) {
    const osVer = ipadMatch[1].replace(/_/g, '.');
    return `iPadOS ${osVer} – iPad`;
  }

  // Android — try to get device model
  const androidMatch = ua.match(/Android\s*([\d.]+);?\s*([^)]+)\)/i);
  if (androidMatch) {
    const osVer = androidMatch[1];
    const model = androidMatch[2]?.trim() || 'Android device';
    return `Android ${osVer} – ${model}`;
  }

  // Windows
  const winMatch = ua.match(/Windows NT ([\d.]+)/i);
  if (winMatch) {
    const verMap = { '10.0': '10/11', '6.3': '8.1', '6.2': '8', '6.1': '7', '6.0': 'Vista' };
    const ver = verMap[winMatch[1]] || winMatch[1];
    return `Windows ${ver} – PC`;
  }

  // Mac
  const macMatch = ua.match(/Mac OS X ([\d_]+)/i);
  if (macMatch) {
    const ver = macMatch[1].replace(/_/g, '.');
    return `macOS ${ver} – Mac`;
  }

  // Linux
  if (/Linux/i.test(ua)) return 'Linux – PC';

  return 'Unknown Device';
}

// Fetch public IP via a free API
export async function getPublicIp() {
  try {
    const res = await fetch('https://api.ipify.org?format=json');
    const data = await res.json();
    return data.ip || 'unknown';
  } catch {
    return 'unknown';
  }
}

// Register or update the session for this device
export async function registerSession(userEmail) {
  const device_id = getDeviceId();
  const user_agent = navigator.userAgent;
  const device_name = getDeviceName();
  const ip_address = await getPublicIp();
  const now = new Date().toISOString();

  const existing = await base44.entities.UserSession.filter({ user_email: userEmail });
  const mySession = existing.find(s => s.device_id === device_id);

  if (mySession) {
    await base44.entities.UserSession.update(mySession.id, {
      ip_address,
      last_seen: now,
      user_agent,
      device_name,
      is_online: true,
    });
  } else {
    await base44.entities.UserSession.create({
      user_email: userEmail,
      device_id,
      user_agent,
      device_name,
      ip_address,
      first_login: now,
      last_seen: now,
      is_online: true,
    });
  }

  return { device_id, ip_address, device_name };
}

// Mark user as offline (call on logout)
export async function markOffline(userEmail) {
  const device_id = getDeviceId();
  const sessions = await base44.entities.UserSession.filter({ user_email: userEmail });
  const mySession = sessions.find(s => s.device_id === device_id);
  if (mySession) {
    await base44.entities.UserSession.update(mySession.id, {
      is_online: false,
      last_logout: new Date().toISOString(),
      last_seen: new Date().toISOString(),
    });
  }
}

// Send a heartbeat to keep online status alive (call every 30s)
export async function sendHeartbeat(userEmail) {
  const device_id = getDeviceId();
  const sessions = await base44.entities.UserSession.filter({ user_email: userEmail });
  const mySession = sessions.find(s => s.device_id === device_id);
  if (mySession) {
    await base44.entities.UserSession.update(mySession.id, {
      last_seen: new Date().toISOString(),
      is_online: true,
    });
  }
}

// Check if this device is the registered device for the user (admins are exempt)
export async function checkDeviceAllowed(userEmail, isAdmin) {
  if (isAdmin) return true;

  const device_id = getDeviceId();
  const sessions = await base44.entities.UserSession.filter({ user_email: userEmail });

  if (sessions.length === 0) return true; // First login — allow

  // Find the earliest session (the "registered" device)
  const sorted = sessions.sort((a, b) => new Date(a.created_date) - new Date(b.created_date));
  const registeredDeviceId = sorted[0].device_id;

  return device_id === registeredDeviceId;
}