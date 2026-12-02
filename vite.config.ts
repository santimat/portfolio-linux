import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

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
  plugins: [react(), tailwindcss(), localApiPlugin(mode)],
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
