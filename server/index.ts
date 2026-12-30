import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { createApp } from './app.ts'

const root = resolve(import.meta.dirname, '..')
const dbPath = process.env.DB_PATH ?? resolve(root, 'data/staywise.db')
const port = Number(process.env.PORT ?? 3001)
mkdirSync(dirname(dbPath), { recursive: true })

const { app } = createApp(dbPath, { secure: process.env.NODE_ENV === 'production', staticDir: resolve(root, 'dist') })
app.listen(port, () => console.log(`Staywise server on http://localhost:${port}`))
