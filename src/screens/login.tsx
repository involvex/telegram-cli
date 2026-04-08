import {useApp} from '../context/app-context.js'
import {useState, useEffect} from 'react'
import {Text, Box, useInput} from 'ink'

interface InputProps {
	value: string
	onChange: (value: string) => void
	onSubmit: () => void
	placeholder?: string
	password?: boolean
}

function Input({
	value,
	onChange,
	onSubmit,
	placeholder = '',
	password = false,
}: InputProps) {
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
		<Text>
			{'> '}
			{password
				? input.replace(/./g, '*')
				: input || <Text dimColor>{placeholder}</Text>}
		</Text>
	)
}

export default function LoginScreen() {
	const {login, submitCode, submitPassword, error, loading, authState} =
		useApp()
	const [apiId, setApiId] = useState('')
	const [apiHash, setApiHash] = useState('')
	const [phone, setPhone] = useState('')
	const [code, setCode] = useState('')
	const [password, setPassword] = useState('')
	const [step, setStep] = useState<
		'credentials' | 'phone' | 'code' | 'password'
	>('credentials')

	useEffect(() => {
		if (authState.type === 'awaiting_code') {
			setStep('code')
		} else if (authState.type === 'awaiting_password') {
			setStep('password')
		}
	}, [authState])

	const handleCredentials = async () => {
		const apiIdNum = parseInt(apiId, 10)
		if (isNaN(apiIdNum) || !apiHash) return
		await login(apiIdNum, apiHash, phone)
	}

	const handlePhone = async () => {
		if (!phone) return
		const apiIdNum = parseInt(apiId, 10)
		await login(apiIdNum, apiHash, phone)
	}

	const handleCode = async () => {
		if (!code) return
		await submitCode(code)
	}

	const handlePassword = async () => {
		if (!password) return
		await submitPassword(password)
	}

	if (step === 'credentials') {
		return (
			<Box flexDirection="column" padding={1}>
				<Text bold color="cyan">
					Telegram API Credentials
				</Text>
				<Text dimColor>Get your API ID and Hash from my.telegram.org</Text>
				<Text />
				<Text>API ID: </Text>
				<Input
					value={apiId}
					onChange={setApiId}
					onSubmit={handleCredentials}
					placeholder="12345678"
				/>
				<Text>API Hash: </Text>
				<Input
					value={apiHash}
					onChange={setApiHash}
					onSubmit={handleCredentials}
					placeholder="abc123..."
				/>
				<Text />
				<Text dimColor>Press Enter to continue</Text>
				{loading && <Text color="yellow">Loading...</Text>}
				{error && <Text color="red">{error}</Text>}
			</Box>
		)
	}

	if (step === 'phone') {
		return (
			<Box flexDirection="column" padding={1}>
				<Text bold color="cyan">
					Login
				</Text>
				<Text>Enter your phone number (with country code):</Text>
				<Text />
				<Input
					value={phone}
					onChange={setPhone}
					onSubmit={handlePhone}
					placeholder="+1234567890"
				/>
				<Text />
				<Text dimColor>Press Enter to continue</Text>
				{loading && <Text color="yellow">Loading...</Text>}
				{error && <Text color="red">{error}</Text>}
			</Box>
		)
	}

	if (step === 'code') {
		return (
			<Box flexDirection="column" padding={1}>
				<Text bold color="cyan">
					Verification Code
				</Text>
				<Text>Enter the code sent to your phone:</Text>
				<Text />
				<Input
					value={code}
					onChange={setCode}
					onSubmit={handleCode}
					placeholder="12345"
				/>
				<Text />
				<Text dimColor>Press Enter to verify</Text>
				{loading && <Text color="yellow">Loading...</Text>}
				{error && <Text color="red">{error}</Text>}
			</Box>
		)
	}

	if (step === 'password') {
		return (
			<Box flexDirection="column" padding={1}>
				<Text bold color="cyan">
					Two-Factor Authentication
				</Text>
				<Text>Enter your password:</Text>
				<Text />
				<Input
					value={password}
					onChange={setPassword}
					onSubmit={handlePassword}
					password
					placeholder="password"
				/>
				<Text />
				<Text dimColor>Press Enter to login</Text>
				{loading && <Text color="yellow">Loading...</Text>}
				{error && <Text color="red">{error}</Text>}
			</Box>
		)
	}

	return null
}
