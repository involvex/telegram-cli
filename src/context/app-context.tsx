import {
	initTelegram,
	getAuthState,
	setAuthState,
	type AuthState,
	type Dialog,
	type Message,
	logout as telegramLogout,
	getDialogs,
	getMessages,
	sendMessage as telegramSendMessage,
} from '../lib/telegram-client.js'
import {
	createContext,
	useContext,
	useState,
	useEffect,
	type ReactNode,
} from 'react'

interface AppContextType {
	authState: AuthState
	currentDialogs: Dialog[]
	currentMessages: Message[]
	currentChatId: number | null
	selectedDialogIndex: number
	loading: boolean
	error: string | null
	login: (apiId: number, apiHash: string, phone: string) => Promise<void>
	submitCode: (code: string) => Promise<boolean>
	submitPassword: (password: string) => Promise<boolean>
	logout: () => Promise<void>
	loadDialogs: () => Promise<void>
	selectChat: (index: number) => void
	sendMessage: (text: string) => Promise<boolean>
	clearError: () => void
	navigateTo: (screen: string) => void
	currentScreen: string
}

const AppContext = createContext<AppContextType | null>(null)

export function useApp(): AppContextType {
	const context = useContext(AppContext)
	if (!context) {
		throw new Error('useApp must be used within AppProvider')
	}
	return context
}

interface AppProviderProps {
	children: ReactNode
}

export function AppProvider({children}: AppProviderProps) {
	const [authState, setAuthStateLocal] = useState<AuthState>({
		type: 'logged_out',
	})
	const [currentDialogs, setCurrentDialogs] = useState<Dialog[]>([])
	const [currentMessages, setCurrentMessages] = useState<Message[]>([])
	const [currentChatId, setCurrentChatId] = useState<number | null>(null)
	const [selectedDialogIndex, setSelectedDialogIndex] = useState(0)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)
	const [currentScreen, setCurrentScreen] = useState('menu')

	useEffect(() => {
		async function init() {
			setLoading(true)
			try {
				const hasSession = await initTelegram()
				const state = getAuthState()
				setAuthStateLocal(state)

				if (hasSession && state.type === 'logged_in') {
					setCurrentScreen('chats')
				}
			} catch (err) {
				setError(String(err))
			} finally {
				setLoading(false)
			}
		}
		init()
	}, [])

	const updateAuthState = (state: AuthState) => {
		setAuthState(state)
		setAuthStateLocal(state)
	}

	const login = async (apiId: number, apiHash: string, phone: string) => {
		setLoading(true)
		setError(null)
		try {
			const {startLogin} = await import('../lib/telegram-client.js')
			await startLogin(apiId, apiHash, phone)
			updateAuthState({type: 'awaiting_code', phone})
		} catch (err) {
			setError(String(err))
		} finally {
			setLoading(false)
		}
	}

	const submitCode = async (code: string): Promise<boolean> => {
		setLoading(true)
		setError(null)
		try {
			const {submitCode: submit, getPendingPhone} =
				await import('../lib/telegram-client.js')
			const phone = getPendingPhone()
			const success = await submit(code)
			if (success) {
				updateAuthState({type: 'logged_in', phone})
				setCurrentScreen('chats')
			}
			return success
		} catch (err) {
			setError(String(err))
			return false
		} finally {
			setLoading(false)
		}
	}

	const submitPassword = async (password: string): Promise<boolean> => {
		setLoading(true)
		setError(null)
		try {
			const {submitPassword: submit, getPendingPhone} =
				await import('../lib/telegram-client.js')
			const phone = getPendingPhone()
			const success = await submit(password)
			if (success) {
				updateAuthState({type: 'logged_in', phone})
				setCurrentScreen('chats')
			}
			return success
		} catch (err) {
			setError(String(err))
			return false
		} finally {
			setLoading(false)
		}
	}

	const logout = async () => {
		setLoading(true)
		try {
			await telegramLogout()
			updateAuthState({type: 'logged_out'})
			setCurrentScreen('menu')
		} catch (err) {
			setError(String(err))
		} finally {
			setLoading(false)
		}
	}

	const loadDialogs = async () => {
		setLoading(true)
		setError(null)
		try {
			const dialogs = await getDialogs()
			setCurrentDialogs(dialogs)
		} catch (err) {
			setError(String(err))
		} finally {
			setLoading(false)
		}
	}

	const selectChat = (index: number) => {
		setSelectedDialogIndex(index)
		const dialog = currentDialogs[index]
		if (dialog) {
			setCurrentChatId(dialog.id)
			setCurrentScreen('chat')
		}
	}

	const sendMessage = async (text: string): Promise<boolean> => {
		if (!currentChatId) return false

		setLoading(true)
		setError(null)
		try {
			const success = await telegramSendMessage(currentChatId, text)
			if (success) {
				const messages = await getMessages(currentChatId)
				setCurrentMessages(messages)
			}
			return success
		} catch (err) {
			setError(String(err))
			return false
		} finally {
			setLoading(false)
		}
	}

	const clearError = () => setError(null)

	const navigateTo = (screen: string) => {
		setCurrentScreen(screen)
	}

	const value: AppContextType = {
		authState,
		currentDialogs,
		currentMessages,
		currentChatId,
		selectedDialogIndex,
		loading,
		error,
		login,
		submitCode,
		submitPassword,
		logout,
		loadDialogs,
		selectChat,
		sendMessage,
		clearError,
		navigateTo,
		currentScreen,
	}

	return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
