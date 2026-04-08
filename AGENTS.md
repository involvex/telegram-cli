# AGENTS.md - Guidelines for Agentic Coding

This file provides guidelines for agents working on this codebase.

## Project Overview

- **Type**: Telegram CLI application using React (Ink) + TypeScript
- **Runtime**: Bun (Node.js compatible)
- **Build Output**: `dist/` directory

## Commands

### Build & Development

```bash
bun run build          # Compile TypeScript to dist/
bun run dev            # Run CLI directly with bun
bun run prebuild       # Runs format, lint:fix, typecheck before build
```

### Linting & Formatting

```bash
bun run format         # Format all files with Prettier
bun run lint           # Lint source files with ESLint
bun run lint:fix       # Fix linting issues automatically
bun run typecheck      # Type-check TypeScript (no emit)
```

### Testing

```bash
bun test               # Run all tests with Bun test runner
bun test <file>        # Run single test file
bun test --watch      # Watch mode for tests
```

**Note**: Currently no tests exist. When adding tests, place them alongside source files with `.test.ts` or `.test.tsx` extension.

### Full Pipeline

To validate before committing:

```bash
bun run format && bun run lint && bun run typecheck
```

## Code Style Guidelines

### Formatting

- **Indentation**: Tabs (not spaces)
- **Line Endings**: LF (Unix-style)
- **Trailing Whitespace**: Trimmed
- **Final Newline**: Required

Configuration in `.editorconfig`.

### TypeScript

- Use explicit types for function parameters and return values when not obvious
- Prefer interfaces over types for object shapes
- Use `any` sparingly ( ESLint will flag with `eslint-disable` comment)
- Enable `strict: true` equivalent checks via `tsc --noEmit`

### Naming Conventions

- **Files**: camelCase for utilities (e.g., `telegram-client.ts`), PascalCase for components (e.g., `ChatList.tsx`)
- **Functions/variables**: camelCase
- **Types/Interfaces**: PascalCase
- **Constants**: UPPER_SNAKE_CASE or camelCase depending on scope
- **React Components**: PascalCase

### Imports

- Use named imports: `import {foo, bar} from './module'`
- Group imports (handled by Prettier plugins):
  1. React/External packages
  2. Internal relative imports
  3. Type imports
- Prettier plugins in use:
  - `prettier-plugin-organize-imports`
  - `prettier-plugin-sort-imports`
  - `prettier-plugin-packagejson`

### React & Ink Components

- Use functional components with arrow functions or `function` keyword
- Use hooks for state/effects (`useState`, `useEffect`, `useContext`)
- JSX runtime: automatic (no React import needed in .tsx files)
- Export components as named exports

```tsx
export function MyComponent() {
	const [value, setValue] = useState('')
	return <Input value={value} onChange={setValue} />
}
```

### Error Handling

- Use try/catch for async operations
- Return `false`, `null`, or empty arrays rather than throwing on recoverable errors
- Use discriminated unions for state types (e.g., `AuthState`)

### ESLint Rules

- `@typescript-eslint/no-unused-vars`: Error (prefix with `_` to ignore)
- `react/react-in-jsx-scope` & `react/jsx-uses-react`: Off (automatic JSX runtime)

### File Organization

```
src/
├── cli.tsx          # Entry point
├── app.tsx          # Main app component
├── components/     # Reusable UI components
├── screens/        # Screen-level components
├── commands/       # CLI commands
├── lib/            # Utility libraries
└── context/       # React context providers
```

### Commit Pre-Validation

Before committing, ensure:

1. `bun run format` passes
2. `bun run lint` passes (no errors)
3. `bun run typecheck` passes
4. Tests pass if any exist

## Dependencies

- **Runtime**: `telegram` (Telegram client), `ink` (React CLI), `react`
- **Dev**: TypeScript, ESLint, Prettier, Bun types

## Getting Help

- Check `package.json` for scripts
- See `tsconfig.json` for TypeScript configuration
- See `eslint.config.ts` for lint rules
- See `.editorconfig` for editor settings
