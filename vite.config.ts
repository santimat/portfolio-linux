import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

interface VercelRedirect {
  source: string
  destination: string
  permanent?: boolean
  statusCode?: number
}

function loadVercelRedirects(): VercelRedirect[] {
  try {
    const raw = readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')
    const parsed = JSON.parse(raw) as { redirects?: VercelRedirect[] }
    return Array.isArray(parsed.redirects) ? parsed.redirects : []
  } catch {
    return []
  }
}

function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, '')
  return trimmed === '' ? '/' : trimmed
}

function localRedirectsPlugin(): Plugin {
  const registerMiddleware = (middlewares: {
    use: (
      fn: (
        req: { url?: string },
        res: {
          statusCode: number
          setHeader: (name: string, value: string) => void
          end: () => void
        },
        next: () => void,
      ) => void,
    ) => void
  }) => {
    middlewares.use((req, res, next) => {
      if (!req.url) {
        next()
        return
      }

      const { pathname } = new URL(req.url, 'http://localhost')
      const normalizedPathname = normalizePath(pathname)
      const redirect = loadVercelRedirects().find(
        (entry) => normalizePath(entry.source) === normalizedPathname,
      )

      if (!redirect) {
        next()
        return
      }

      const statusCode = redirect.statusCode ?? (redirect.permanent ? 308 : 307)
      res.statusCode = statusCode
      res.setHeader('Location', redirect.destination)
      res.end()
    })
  }

  return {
    name: 'local-vercel-redirects',
    configureServer(server) {
      registerMiddleware(server.middlewares)
    },
    configurePreviewServer(server) {
      registerMiddleware(server.middlewares)
    },
  }
}

const LOCAL_API_ROUTES: Record<string, string> = {
  '/api/feedback': '/api/feedback.ts',
  '/api/stack-scores': '/api/stack-scores.ts',
}

function localApiPlugin(mode: string): Plugin {
  return {
    name: 'local-vercel-api',
    configureServer(server) {
      const env = loadEnv(mode, process.cwd(), '')
      Object.assign(process.env, env)

      for (const [route, modulePath] of Object.entries(LOCAL_API_ROUTES)) {
        server.middlewares.use(route, async (req, res) => {
          try {
            const chunks: Buffer[] = []
            for await (const chunk of req) {
              chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
            }
            const rawBody = Buffer.concat(chunks).toString('utf8')
            let parsedBody: unknown = undefined
            if (rawBody) {
              try {
                parsedBody = JSON.parse(rawBody)
              } catch {
                parsedBody = rawBody
              }
            }

            const parsedUrl = new URL(req.url ?? '/', 'http://localhost')
            const query: Record<string, string | string[]> = {}
            for (const [key, value] of parsedUrl.searchParams.entries()) {
              const existing = query[key]
              if (existing === undefined) {
                query[key] = value
              } else if (Array.isArray(existing)) {
                existing.push(value)
              } else {
                query[key] = [existing, value]
              }
            }

            const mod = await server.ssrLoadModule(modulePath)
            const handler = mod.default as (
              request: {
                method?: string
                url?: string
                query: Record<string, string | string[]>
                headers: Record<string, string | string[] | undefined>
                body: unknown
              },
              response: {
                setHeader: (name: string, value: string) => void
                status: (code: number) => {
                  json: (payload: unknown) => void
                }
              },
            ) => Promise<void>

            const apiReq = {
              method: req.method,
              url: req.url,
              query,
              headers: req.headers,
              body: parsedBody,
            }

            const apiRes = {
              setHeader: (name: string, value: string) => {
                res.setHeader(name, value)
              },
              status: (code: number) => ({
                json: (payload: unknown) => {
                  res.statusCode = code
                  res.setHeader('Content-Type', 'application/json')
                  res.end(JSON.stringify(payload))
                },
              }),
            }

            await handler(apiReq, apiRes)
          } catch (error) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(
              JSON.stringify({
                error:
                  error instanceof Error
                    ? error.message
                    : 'Error interno en la API local.',
              }),
            )
          }
        })
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), localRedirectsPlugin(), localApiPlugin(mode)],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-motion',
              test: /node_modules[\\/]framer-motion/,
            },
            {
              name: 'vendor-rnd',
              test: /node_modules[\\/](react-rnd|react-draggable|re-resizable)/,
            },
            {
              name: 'vendor-icons',
              test: /node_modules[\\/]lucide-react/,
            },
          ],
        },
      },
    },
  },
}))
