import {AppProvider, useApp} from './context/app-context.js'
import SelectInput from './components/select-input.js'
import pkg from '../package.json' with {type: 'json'}
import ChatViewScreen from './screens/chat-view.js'
import ChatListScreen from './screens/chat-list.js'
import DisplayVersion from './commands/version.js'
import LoginScreen from './screens/login.js'
import About from './commands/about.js'
import {Text, Box, useInput} from 'ink'
import Help from './commands/help.js'
import {useState} from 'react'

type AppState = 'menu' | 'help' | 'about' | 'version'
function BackableScreen({
	children,
	onBack,
}: {
	children: React.ReactNode
	onBack: () => void
}) {
	useInput((_input, key) => {
		if (key.escape) onBack()
	})
	return (
		<Box flexDirection="column">
			<Box paddingX={2} paddingY={0}>
				<Text dimColor>{'← Esc to return to menu'}</Text>
			</Box>
			{children}
		</Box>
	)
}

function AppContent() {
	const {authState, currentScreen, logout, navigateTo} = useApp()
	const [state, setState] = useState<AppState>('menu')
	const goMenu = () => setState('menu')

	if (
		currentScreen === 'login' ||
		authState.type === 'logged_out' ||
		authState.type === 'awaiting_code' ||
		authState.type === 'awaiting_password'
	) {
		return <LoginScreen />
	}

	if (currentScreen === 'chats') {
		return <ChatListScreen />
	}

	if (currentScreen === 'chat') {
		return <ChatViewScreen />
	}

	const menuItems = [
		{label: 'Chats', value: 'chats'},
		{label: 'Logout', value: 'logout'},
		{label: 'Help', value: 'help'},
		{label: 'About', value: 'about'},
		{label: 'Version', value: 'version'},
		{label: 'Exit', value: 'exit'},
	]

	const handleSelect = (item: {label: string; value: string}) => {
		const value = item.value
		if (value === 'exit') {
			process.exit(0)
		}
		if (value === 'logout') {
			logout()
			return
		}
		if (value === 'chats') {
			navigateTo('chats')
			return
		}
		setState(value as AppState)
	}

	if (state === 'menu') {
		return (
			<Box flexDirection="column">
				<Box marginY={1} paddingX={2}>
					<Text bold color="green">
						Welcome to {pkg.name}
					</Text>
				</Box>
				<Box>
					<SelectInput items={menuItems} onSelect={handleSelect} />
				</Box>
			</Box>
		)
	}

	if (state === 'help') {
		return (
			<BackableScreen onBack={goMenu}>
				<Help />
			</BackableScreen>
		)
	}

	if (state === 'about') {
		return (
			<BackableScreen onBack={goMenu}>
				<About />
			</BackableScreen>
		)
	}

	if (state === 'version') {
		return (
			<BackableScreen onBack={goMenu}>
				<DisplayVersion />
			</BackableScreen>
		)
	}

	return null
}

export default function App() {
	return (
		<AppProvider>
			<AppContent />
		</AppProvider>
	)
}
