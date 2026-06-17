import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'

const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'it-support.db')

let _db: Database.Database | null = null

export function getDb(): Database.Database {
  if (_db) return _db
  const dir = path.dirname(DB_PATH)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  _db = new Database(DB_PATH)
  _db.pragma('journal_mode = WAL')
  initSchema(_db)
  return _db
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tickets (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      title           TEXT    NOT NULL,
      description     TEXT    NOT NULL,
      category        TEXT    NOT NULL DEFAULT 'other',
      priority        TEXT    NOT NULL DEFAULT 'medium',
      status          TEXT    NOT NULL DEFAULT 'open',
      submitter       TEXT    NOT NULL DEFAULT '',
      assigned_to     TEXT    NOT NULL DEFAULT '',
      asset_id        INTEGER,
      ai_classification  TEXT,
      troubleshoot_steps TEXT,
      resolution      TEXT,
      created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
      resolved_at     DATETIME
    );

    CREATE TABLE IF NOT EXISTS assets (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      name            TEXT    NOT NULL,
      type            TEXT    NOT NULL DEFAULT 'other',
      brand           TEXT    NOT NULL DEFAULT '',
      model           TEXT    NOT NULL DEFAULT '',
      serial_number   TEXT    NOT NULL DEFAULT '',
      asset_tag       TEXT    NOT NULL DEFAULT '',
      status          TEXT    NOT NULL DEFAULT 'active',
      assigned_to     TEXT    NOT NULL DEFAULT '',
      department      TEXT    NOT NULL DEFAULT '',
      location        TEXT    NOT NULL DEFAULT '',
      purchase_date   DATE,
      warranty_expiry DATE,
      lifecycle_stage TEXT    NOT NULL DEFAULT 'active',
      notes           TEXT    NOT NULL DEFAULT '',
      created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS device_compliance (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      asset_id        INTEGER NOT NULL,
      device_name     TEXT    NOT NULL DEFAULT '',
      last_sync       DATETIME,
      intune_status   TEXT    NOT NULL DEFAULT 'unknown',
      defender_status TEXT    NOT NULL DEFAULT 'unknown',
      bitlocker_status TEXT   NOT NULL DEFAULT 'unknown',
      os_version      TEXT    NOT NULL DEFAULT '',
      os_compliant    INTEGER NOT NULL DEFAULT 0,
      compliance_issues TEXT,
      updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (asset_id) REFERENCES assets(id)
    );

    CREATE TABLE IF NOT EXISTS software_licences (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      software_name    TEXT    NOT NULL,
      vendor           TEXT    NOT NULL DEFAULT '',
      licence_type     TEXT    NOT NULL DEFAULT 'subscription',
      total_licences   INTEGER NOT NULL DEFAULT 0,
      assigned_licences INTEGER NOT NULL DEFAULT 0,
      expiry_date      DATE,
      cost_per_unit    REAL    NOT NULL DEFAULT 0,
      currency         TEXT    NOT NULL DEFAULT 'AUD',
      assigned_users   TEXT,
      notes            TEXT    NOT NULL DEFAULT '',
      created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at       DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS knowledge_articles (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      title            TEXT    NOT NULL,
      category         TEXT    NOT NULL DEFAULT 'other',
      content          TEXT    NOT NULL,
      tags             TEXT,
      source_ticket_id INTEGER,
      views            INTEGER DEFAULT 0,
      helpful          INTEGER DEFAULT 0,
      created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at       DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS daily_reports (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      date       DATE    NOT NULL UNIQUE,
      content    TEXT    NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `)

  // Safe migration: add asset_id to tickets if missing
  const cols = (db.prepare("PRAGMA table_info(tickets)").all() as { name: string }[]).map(c => c.name)
  if (!cols.includes('asset_id')) {
    db.exec('ALTER TABLE tickets ADD COLUMN asset_id INTEGER')
  }

  const count = (db.prepare('SELECT COUNT(*) as c FROM tickets').get() as { c: number }).c
  if (count === 0) seedDemoData(db)
}

function seedDemoData(db: Database.Database) {
  // --- Assets ---
  const insertAsset = db.prepare(`
    INSERT INTO assets (name,type,brand,model,serial_number,asset_tag,status,assigned_to,department,location,purchase_date,warranty_expiry,lifecycle_stage,notes)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `)
  const assets = [
    ['LAPTOP-001','laptop','Apple','MacBook Pro 14" M3','C02XG1JXJG5H','IT-001','active','sarah.lee@company.com','IT','Level 2','2023-09-01','2026-09-01','active','Primary work machine'],
    ['LAPTOP-002','laptop','Dell','Latitude 5540','DL8F92KP','IT-002','active','john.doe@company.com','Finance','Level 1','2022-03-15','2025-03-15','aging','Due for replacement in 2025'],
    ['LAPTOP-003','laptop','Lenovo','ThinkPad X1 Carbon','LN7J34PX','IT-003','active','mike.wong@company.com','Operations','Level 3','2024-01-10','2027-01-10','active',''],
    ['LAPTOP-004','laptop','Apple','MacBook Air M2','C02ZK9YZMD6T','IT-004','in_repair','alice.tan@company.com','Marketing','Level 1','2023-06-20','2026-06-20','active','Screen replacement in progress'],
    ['DESKTOP-001','desktop','HP','EliteDesk 800 G9','HP2J7K9L','IT-005','active','bob.smith@company.com','IT','Server Room','2023-01-05','2026-01-05','active',''],
    ['MOBILE-001','mobile','Apple','iPhone 15 Pro','DNPJQ3X7V8GH','IT-006','active','carol.ng@company.com','Sales','Mobile','2023-11-01','2024-11-01','active','Corporate SIM assigned'],
    ['MOBILE-002','mobile','Samsung','Galaxy S24','R58N10A9P3B','IT-007','active','david.lim@company.com','HR','Mobile','2024-02-14','2025-02-14','active',''],
    ['MONITOR-001','monitor','Dell','27" UltraSharp U2723D','DL9P2Q1R','IT-008','active','john.doe@company.com','Finance','Level 1','2022-03-15','2025-03-15','aging','Paired with LAPTOP-002'],
    ['PRINTER-001','printer','HP','LaserJet Pro MFP M428','HP3K1L2M','IT-009','active','','IT','Level 2 Print Room','2021-08-01','2024-08-01','end_of_life','Warranty expired — replacement scheduled'],
    ['DOCK-001','dock','CalDigit','TS4 Thunderbolt 4','CD5R3S9T','IT-010','active','sarah.lee@company.com','IT','Level 2','2023-09-01','2026-09-01','active',''],
    ['LAPTOP-005','laptop','Dell','Latitude 5540','DL7E81JP','IT-011','inactive','','IT','IT Storage','2021-06-01','2024-06-01','end_of_life','Decommissioned — awaiting disposal'],
    ['LAPTOP-006','laptop','Apple','MacBook Pro 16" M3 Pro','C02YH3KNLVCF','IT-012','active','emma.tan@company.com','Engineering','Level 4','2024-03-01','2027-03-01','new',''],
  ]
  for (const a of assets) insertAsset.run(...a)

  // --- Device Compliance ---
  const insertCompliance = db.prepare(`
    INSERT INTO device_compliance (asset_id,device_name,last_sync,intune_status,defender_status,bitlocker_status,os_version,os_compliant,compliance_issues)
    VALUES (?,?,?,?,?,?,?,?,?)
  `)
  const compliance = [
    [1,'Sarahs-MacBook-Pro',ago(-1),'compliant','active','enabled','macOS 14.5',1,JSON.stringify([])],
    [2,'John-Dell-Latitude',ago(-25),'non_compliant','active','disabled','Windows 11 22H2',0,JSON.stringify(['BitLocker not enabled','Last check-in > 24 hours ago','OS version below minimum (22H2 required: 23H2)'])],
    [3,'Mike-ThinkPad-X1',ago(-2),'compliant','active','enabled','Windows 11 23H2',1,JSON.stringify([])],
    [4,'Alice-MacBook-Air',ago(-72),'non_compliant','inactive','unknown','macOS 13.6',0,JSON.stringify(['Device in repair — offline','Defender real-time protection inactive','Last sync > 72 hours'])],
    [5,'HP-Desktop-Server',ago(-3),'compliant','active','enabled','Windows Server 2022',1,JSON.stringify([])],
    [6,'Carols-iPhone15',ago(-1),'compliant','active','enabled','iOS 17.5',1,JSON.stringify([])],
    [7,'Davids-Galaxy-S24',ago(-48),'non_compliant','active','enabled','Android 14',0,JSON.stringify(['Device encryption policy not acknowledged','Company Portal app outdated'])],
    [12,'Emma-MacBook-Pro-16',ago(-1),'compliant','active','enabled','macOS 14.5',1,JSON.stringify([])],
  ]
  for (const c of compliance) insertCompliance.run(...c)

  // --- Software Licences ---
  const insertLicence = db.prepare(`
    INSERT INTO software_licences (software_name,vendor,licence_type,total_licences,assigned_licences,expiry_date,cost_per_unit,currency,assigned_users,notes)
    VALUES (?,?,?,?,?,?,?,?,?,?)
  `)
  const licences = [
    ['Microsoft 365 Business Premium','Microsoft','per_user',50,43,'2025-08-31',22.80,'AUD',JSON.stringify(['sarah.lee','john.doe','mike.wong','alice.tan','bob.smith','carol.ng','david.lim','emma.tan']),'Annual subscription — auto-renew'],
    ['Adobe Creative Cloud','Adobe','per_user',5,4,'2025-03-15',84.99,'AUD',JSON.stringify(['emma.tan@company.com','carol.ng@company.com']),'Design team only'],
    ['Microsoft Defender for Business','Microsoft','per_user',50,43,'2025-08-31',3.00,'AUD',null,'Bundled with M365 BP'],
    ['Cisco AnyConnect VPN','Cisco','site',100,67,'2025-12-31',0,'AUD',null,'Site licence — no per-user cost'],
    ['1Password Teams','AgileBits','per_user',50,41,'2025-06-30',4.99,'AUD',null,'Password manager for all staff'],
    ['Zoom Business','Zoom','per_user',20,18,'2025-01-15',18.32,'AUD',null,'Expiring soon — review needed'],
    ['GitHub Enterprise','GitHub','per_user',10,7,'2026-01-01',21.00,'AUD',JSON.stringify(['emma.tan@company.com']),'Engineering team'],
    ['Snagit','TechSmith','per_device',5,5,'2025-07-01',62.99,'AUD',null,'All licences assigned — need 2 more'],
  ]
  for (const l of licences) insertLicence.run(...l)

  // --- Tickets ---
  const insertTicket = db.prepare(`
    INSERT INTO tickets (title,description,category,priority,status,submitter,assigned_to,asset_id,resolution,created_at,resolved_at)
    VALUES (?,?,?,?,?,?,?,?,?,datetime('now',?),?)
  `)
  const tickets = [
    ['Word cached credentials expired','User cannot open Word, keeps asking for login and fails with cached credential error.','account','high','resolved','john.doe@company.com','IT Support',2,'Cleared credential manager entries for Microsoft Office. Reconnected with fresh credentials.','-2 hours',new Date().toISOString()],
    ['Intune device non-compliant','MacBook Air shows non-compliant in Intune portal. Unable to access company resources.','intune','high','in_progress','alice.tan@company.com','IT Support',4,null,'-1 hours',null],
    ['OneDrive sync failed','OneDrive icon shows red X. Files not syncing for 3 days.','m365','medium','open','mike.wong@company.com','',3,null,'-30 minutes',null],
    ['Defender real-time protection off','Defender showing real-time protection is off. Cannot re-enable manually.','defender','critical','open','alice.tan@company.com','',4,null,'-15 minutes',null],
    ['Cannot connect to office Wi-Fi','New laptop cannot connect to corporate Wi-Fi. Shows authentication error.','network','medium','resolved','bob.smith@company.com','IT Support',5,'Re-joined domain and pushed Wi-Fi profile via Intune.','-5 hours',new Date(Date.now()-4*3600000).toISOString()],
    ['Teams not loading on mobile','Microsoft Teams app crashes on iPhone immediately after login.','mobile','medium','resolved','carol.ng@company.com','IT Support',6,'Cleared app cache and re-signed in. Updated to latest Teams version.','-1 days',new Date(Date.now()-23*3600000).toISOString()],
    ['Outlook keeps asking for password','Outlook prompts for password every few minutes despite correct credentials.','email','high','open','david.lim@company.com','',7,null,'-45 minutes',null],
    ['Printer not found on network','HP LaserJet Pro not visible in printer list after network migration.','printer','low','resolved','emma.tan@company.com','IT Support',9,'Updated printer IP in settings and reinstalled driver.','-3 days',new Date(Date.now()-3*24*3600000+3600000).toISOString()],
  ]
  for (const t of tickets) insertTicket.run(...t)

  // --- Knowledge Articles ---
  const insertArticle = db.prepare(`
    INSERT INTO knowledge_articles (title,category,content,tags,views,helpful)
    VALUES (?,?,?,?,?,?)
  `)
  insertArticle.run(
    'Fix Word Cached Credentials Expired','account',
    `## Problem\nMicrosoft Word or other Office apps keep prompting for login and fail with a "cached credentials" error.\n\n## Root Cause\nWindows Credential Manager stores old Office 365 tokens. When they expire or become invalid (e.g. after password change or MFA re-enroll), Office cannot authenticate silently.\n\n## Resolution Steps\n1. Open **Control Panel** > **Credential Manager** > **Windows Credentials**\n2. Find and delete all entries starting with \`MicrosoftOffice\` or \`Microsoft_OC\`\n3. Also remove entries under **Generic Credentials** for Office/365\n4. Open any Office app and sign in fresh with company credentials\n5. If MFA prompt appears, complete the authentication\n\n## Notes\n- This issue commonly occurs after password resets or MFA re-enrollment\n- If problem persists, try signing out of all Office apps via Account settings first`,
    JSON.stringify(['office','credentials','word','outlook','mfa']),42,38
  )
  insertArticle.run(
    'Resolve Intune Device Non-Compliant Status','intune',
    `## Problem\nDevice shows as "Not Compliant" in Intune / Company Portal, blocking access to corporate resources.\n\n## Common Causes\n- Device hasn't synced with Intune in >8 hours\n- OS version below minimum required version\n- BitLocker/FileVault not enabled\n- Jailbroken/rooted device detected\n\n## Resolution Steps\n1. Open **Company Portal** app on the device\n2. Tap **Check Status** or **Sync Device**\n3. Wait 5-10 minutes and check compliance again\n4. If still non-compliant, check the specific reason in Intune portal\n5. Address the specific policy failure\n6. Run: \`Start-Process "intunemanagementextension://syncapp"\`\n\n## Notes\n- Policy changes take up to 15 minutes to propagate\n- Devices must check in every 8 hours to maintain compliance`,
    JSON.stringify(['intune','compliance','mdm','company portal','device']),67,61
  )
  insertArticle.run(
    'Re-enable Defender Real-Time Protection','defender',
    `## Problem\nMicrosoft Defender real-time protection is turned off and cannot be re-enabled manually.\n\n## Common Causes\n- Third-party antivirus software conflict\n- Tamper Protection disabled by policy\n- Defender service stopped or corrupted\n\n## Resolution Steps\n1. Check if third-party AV is installed\n2. Open **PowerShell (Admin)** and run:\n\`\`\`powershell\nGet-MpComputerStatus | Select RealTimeProtectionEnabled, AMServiceEnabled\n\`\`\`\n3. If service is stopped:\n\`\`\`powershell\nSet-MpPreference -DisableRealtimeMonitoring $false\nStart-Service WinDefend\n\`\`\`\n4. Check Tamper Protection in Windows Security\n5. If managed by Intune, verify the Defender configuration profile is correctly assigned\n\n## Notes\n- If a Defender policy is deployed via Intune, local changes may be overwritten`,
    JSON.stringify(['defender','antivirus','real-time protection','intune','security']),89,82
  )
}

function ago(hours: number): string {
  return new Date(Date.now() + hours * 3600000).toISOString()
}
