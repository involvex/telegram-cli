import {
	getMessages,
	sendMessage as telegramSendMessage,
} from '../lib/telegram-client.js'
import {useApp} from '../context/app-context.js'
import {useState, useEffect} from 'react'
import {Text, Box, useInput} from 'ink'

function MessageBubble({message, isOut}: {message: string; isOut: boolean}) {
	return (
		<Box>
			<Box flexDirection="column" marginY={0}>
				<Text
					color={isOut ? 'blue' : 'white'}
					backgroundColor={isOut ? 'blue' : undefined}
				>
					{message}
				</Text>
			</Box>
		</Box>
	)
}

function InputField({
	value,
	onChange,
	onSubmit,
}: {
	value: string
	onChange: (value: string) => void
	onSubmit: () => void
}) {
	const [input, setInput] = useState(value)

	useEffect(() => {
		setInput(value)
	}, [value])

	useInput((char: string) => {
		if (char === '\r' || char === '\n') {
			onChange(input)
			onSubmit()
			setInput('')
		} else if (char === '\x7f' || char === '\b') {
			setInput(prev => prev.slice(0, -1))
		} else if (char.length === 1 && !char.startsWith('\x1b')) {
			setInput(prev => prev + char)
		}
	})

	return (
		<Box borderStyle="round" borderColor="cyan" paddingX={1} marginY={0}>
			<Text>{'> '}</Text>
			<Text>{input || <Text dimColor>Type a message...</Text>}</Text>
		</Box>
	)
}

export default function ChatViewScreen() {
	const {
		currentChatId,
		currentDialogs,
		selectedDialogIndex,
		navigateTo,
		loading,
		error,
	} = useApp()
	const [messages, setMessages] = useState<
		Array<{id: number; message: string; out: boolean}>
	>([])
	const [messageInput, setMessageInput] = useState('')
	const [sending, setSending] = useState(false)

	const currentChat = currentDialogs[selectedDialogIndex]

	useEffect(() => {
		async function load() {
			if (currentChatId) {
				const msgs = await getMessages(currentChatId)
				setMessages(msgs)
			}
		}
		load()
	}, [currentChatId])

	const handleSend = async () => {
		if (!messageInput.trim() || !currentChatId) return

		setSending(true)
		const success = await telegramSendMessage(currentChatId, messageInput)
		setSending(false)

		if (success) {
			setMessageInput('')
			const msgs = await getMessages(currentChatId)
			setMessages(msgs)
		}
	}

	useInput((_input, key) => {
		if (key.escape) {
			navigateTo('chats')
		}
	})

	return (
		<Box flexDirection="column" padding={1}>
			<Box borderStyle="bold" borderColor="cyan" paddingX={1}>
				<Text bold>{currentChat?.title || 'Chat'}</Text>
			</Box>
			<Text dimColor>Esc to go back</Text>
			<Text />

			<Box flexDirection="column" flexGrow={1} overflow="hidden">
				{messages.map(msg => (
					<MessageBubble key={msg.id} message={msg.message} isOut={msg.out} />
				))}
			</Box>

			<Text />
			<InputField
				value={messageInput}
				onChange={setMessageInput}
				onSubmit={handleSend}
			/>

			{(sending || loading) && <Text color="yellow">Sending...</Text>}
			{error && <Text color="red">{error}</Text>}
		</Box>
	)
}
