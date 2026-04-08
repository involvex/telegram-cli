/* eslint-disable @typescript-eslint/no-explicit-any */
import {saveSession, loadSession, saveConfig, loadConfig} from './session.js'
import {TelegramClient} from 'telegram'
import {sessions} from 'telegram'
const {StringSession} = sessions

export type AuthState =
	| {type: 'logged_out'}
	| {type: 'awaiting_code'; phone: string}
	| {type: 'awaiting_password'; phone: string}
	| {type: 'logged_in'; phone: string}

let client: any = null
let authState: AuthState = {type: 'logged_out'}
let pendingPhone = ''

export function getClient(): any {
	return client
}

export function getAuthState(): AuthState {
	return authState
}

export function setAuthState(state: AuthState) {
	authState = state
}

export function getPendingPhone(): string {
	return pendingPhone
}

export async function initTelegram(): Promise<boolean> {
	const config = await loadConfig()
	if (!config) {
		return false
	}

	const sessionString = await loadSession()
	const session = new StringSession(sessionString || '')

	client = new TelegramClient(session, config.apiId, config.apiHash, {
		connectionRetries: 5,
	})

	if (sessionString) {
		try {
			await client.connect()
			const me = await client.getMe()
			if (me) {
				authState = {type: 'logged_in', phone: me.phone || ''}
				return true
			}
		} catch {
			authState = {type: 'logged_out'}
		}
	}

	return false
}

export async function startLogin(
	apiId: number,
	apiHash: string,
	phone: string,
): Promise<void> {
	await saveConfig({apiId, apiHash})
	pendingPhone = phone

	const session = new StringSession('')
	client = new TelegramClient(session, apiId, apiHash, {
		connectionRetries: 5,
	})

	await client.connect()

	await client.sendCode(phone)

	authState = {type: 'awaiting_code', phone}
}

export async function submitCode(code: string): Promise<boolean> {
	if (!client || !pendingPhone) return false

	try {
		const signInResult = await client.signIn(pendingPhone, code)
		if (signInResult.user) {
			const session = client.session.save()
			await saveSession(session as string)
			authState = {type: 'logged_in', phone: pendingPhone}
			return true
		}
	} catch (error: any) {
		if (error.error?.error_message === 'SESSION_PASSWORD_NEEDED') {
			authState = {type: 'awaiting_password', phone: pendingPhone}
			return true
		}
	}

	return false
}

export async function submitPassword(password: string): Promise<boolean> {
	if (!client || !pendingPhone) return false

	try {
		await client.checkPassword(password)
		const session = client.session.save()
		await saveSession(session as string)
		authState = {type: 'logged_in', phone: pendingPhone}
		return true
	} catch {
		return false
	}
}

export interface Dialog {
	id: number
	title: string
	lastMessage?: string
	date?: number
	unreadCount?: number
}

export async function getDialogs(): Promise<Dialog[]> {
	if (!client) return []

	try {
		const dialogs = await client.getDialogs()

		return dialogs.map((dialog: any) => {
			const entity = dialog.entity
			let title = 'Unknown'
			let id = 0

			if (!entity) return {id: 0, title}

			if (entity.classType === 'User') {
				title = entity.firstName || entity.username || 'User'
				id = Number(entity.id)
			} else if (
				entity.classType === 'Chat' ||
				entity.classType === 'Channel'
			) {
				title = entity.title || 'Chat'
				id = Number(entity.id)
			}

			return {
				id,
				title,
				lastMessage: dialog.lastMessage,
				date: dialog.date,
				unreadCount: dialog.unreadCount,
			}
		})
	} catch {
		return []
	}
}

export interface Message {
	id: number
	message: string
	date: number
	out: boolean
}

export async function getMessages(
	peerId: number,
	limit = 50,
): Promise<Message[]> {
	if (!client) return []

	try {
		const entity =
			peerId > 0
				? await client.getEntity(peerId)
				: await client.getEntity(-peerId)

		if (!entity) return []

		const messages = await client.getMessages(entity, {limit})

		return messages.map((msg: any) => ({
			id: msg.id,
			message: msg.message || '',
			date: msg.date,
			out: msg.out ?? false,
		}))
	} catch {
		return []
	}
}

export async function sendMessage(
	peerId: number,
	text: string,
): Promise<boolean> {
	if (!client) return false

	try {
		await client.sendMessage(peerId, {message: text})
		return true
	} catch {
		return false
	}
}

export async function logout(): Promise<void> {
	if (client) {
		try {
			await client.logOut()
		} catch {
			// Ignore errors on logout
		}
		await client.disconnect()
	}
	client = null
	authState = {type: 'logged_out'}
	pendingPhone = ''
}

export async function getCurrentUser() {
	if (!client) return null

	try {
		return await client.getMe()
	} catch {
		return null
	}
}
