import { motion } from 'framer-motion'
import { ArrowUpRight, Folder } from 'lucide-react'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { FEATURED_PROJECT } from '@/data/projects'
import { useBrowserWindow } from '@/hooks/useBrowserWindow'
import { transition } from '@/utils/motion'

export const MobileFeaturedProjectWidget = memo(
  function MobileFeaturedProjectWidget() {
    const { t } = useTranslation()
    const { openBrowser } = useBrowserWindow()
    const FallbackIcon = FEATURED_PROJECT.icon ?? Folder
    const projectName = t(`projects.items.${FEATURED_PROJECT.id}.name`, {
      defaultValue: FEATURED_PROJECT.name,
    })
    const projectDescription = FEATURED_PROJECT.description
      ? t(`projects.items.${FEATURED_PROJECT.id}.description`, {
          defaultValue: FEATURED_PROJECT.description,
        })
      : undefined

    return (
      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        transition={transition.fast}
        onClick={() =>
          openBrowser({
            url: FEATURED_PROJECT.url,
            title: projectName,
          })
        }
        aria-label={t('mobile.featuredProjectAria', { name: projectName })}
        className="group relative flex w-full cursor-pointer flex-col overflow-hidden rounded-[26px] border border-accent/45 bg-surface bg-glass-panel p-3.5 text-left shadow-[var(--shadow-window),var(--shadow-accent-glow)] backdrop-blur-glass"
      >
        {/* Brillo sutil del acento */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -left-10 h-32 w-32 rounded-full opacity-25 blur-2xl"
          style={{
            background:
              'radial-gradient(circle, var(--color-accent) 0%, transparent 70%)',
          }}
        />

        <div className="relative flex items-center justify-between gap-2 px-0.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-accent shadow-accent-glow"
            />
            {t('mobile.featuredProjectLabel')}
          </span>
          <ArrowUpRight
            aria-hidden="true"
            className="h-4 w-4 text-ink-faint transition-transform group-active:translate-x-0.5 group-active:-translate-y-0.5"
            strokeWidth={2}
          />
        </div>

        {FEATURED_PROJECT.preview && (
          <div className="relative mt-2.5 h-32 w-full overflow-hidden rounded-2xl border border-surface-border bg-void-50/60">
            <img
              src={FEATURED_PROJECT.preview}
              alt=""
              aria-hidden="true"
              decoding="async"
              draggable={false}
              className="h-full w-full object-cover object-top"
            />
          </div>
        )}

        <div className="relative mt-3 flex items-center gap-3 px-0.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-surface-border bg-void-50/70 p-2">
            {FEATURED_PROJECT.iconSrc ? (
              <img
                src={FEATURED_PROJECT.iconSrc}
                alt=""
                aria-hidden="true"
                decoding="async"
                draggable={false}
                className={`h-full w-full object-contain ${
                  FEATURED_PROJECT.adaptiveIcon ? 'icon-adaptive' : ''
                }`}
              />
            ) : (
              <FallbackIcon
                aria-hidden="true"
                className="h-5 w-5 text-ink"
                strokeWidth={1.85}
              />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-semibold leading-tight tracking-tight text-ink">
                {projectName}
              </span>
              {FEATURED_PROJECT.tech?.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-surface-border bg-void-50/65 px-2 py-0.5 text-[11px] font-medium text-ink-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
            {projectDescription && (
              <p className="mt-0.5 line-clamp-1 text-xs text-ink-muted">
                {projectDescription}
              </p>
            )}
          </div>
        </div>
      </motion.button>
    )
  },
)

export default MobileFeaturedProjectWidget
