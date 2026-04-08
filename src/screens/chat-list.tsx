import SelectInput from '../components/select-input.js'
import {useApp} from '../context/app-context.js'
import {useEffect} from 'react'
import {Text, Box} from 'ink'

export default function ChatListScreen() {
	const {currentDialogs, loadDialogs, selectChat, navigateTo, loading, error} =
		useApp()

	useEffect(() => {
		loadDialogs()
	}, [loadDialogs])

	if (currentDialogs.length === 0 && !loading) {
		return (
			<Box flexDirection="column" padding={1}>
				<Text bold color="cyan">
					Chats
				</Text>
				<Text>No chats found</Text>
				<Text />
				<Text dimColor>Press Enter to refresh, Esc to go back</Text>
				{error && <Text color="red">{error}</Text>}
			</Box>
		)
	}

	const items = currentDialogs.map(dialog => ({
		label: dialog.title,
		value: String(dialog.id),
	}))

	items.push({label: '← Back to menu', value: 'back'})

	return (
		<Box flexDirection="column" padding={1}>
			<Text bold color="cyan">
				Chats
			</Text>
			<Text dimColor>Use arrow keys to navigate, Enter to select</Text>
			<Text />
			<SelectInput
				items={items}
				onSelect={item => {
					const value = item.value
					if (value === 'back') {
						navigateTo('menu')
					} else {
						const index = currentDialogs.findIndex(d => String(d.id) === value)
						if (index >= 0) {
							selectChat(index)
						}
					}
				}}
			/>
			{loading && <Text color="yellow">Loading...</Text>}
			{error && <Text color="red">{error}</Text>}
		</Box>
	)
}
