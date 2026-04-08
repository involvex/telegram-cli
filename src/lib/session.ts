import {readFile, writeFile, mkdir} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {join} from 'node:path'

const CONFIG_DIR = join(
	process.env.HOME || process.env.USERPROFILE || '',
	'.telegram-cli',
)
const SESSION_FILE = join(CONFIG_DIR, 'session')
const CONFIG_FILE = join(CONFIG_DIR, 'config.json')

export interface TelegramConfig {
	apiId: number
	apiHash: string
}

async function ensureDir() {
	if (!existsSync(CONFIG_DIR)) {
		await mkdir(CONFIG_DIR, {recursive: true})
	}
}

export async function saveSession(sessionString: string): Promise<void> {
	await ensureDir()
	await writeFile(SESSION_FILE, sessionString, 'utf-8')
}

export async function loadSession(): Promise<string | null> {
	try {
		const data = await readFile(SESSION_FILE, 'utf-8')
		return data || null
	} catch {
		return null
	}
}

export async function saveConfig(config: TelegramConfig): Promise<void> {
	await ensureDir()
	await writeFile(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8')
}

export async function loadConfig(): Promise<TelegramConfig | null> {
	try {
		const data = await readFile(CONFIG_FILE, 'utf-8')
		return JSON.parse(data)
	} catch {
		return null
	}
}

export async function clearSession(): Promise<void> {
	try {
		const {unlink} = await import('node:fs/promises')
		await unlink(SESSION_FILE)
	} catch {
		// Ignore if file doesn't exist
	}
}
