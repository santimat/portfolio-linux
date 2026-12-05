import { BriefcaseBusiness, HeartPulse } from 'lucide-react'
import gestiONIcon from '@/assets/icons/gestiON.svg'
import unluCorrelativas from '@/assets/icons/unlu-correlativas.svg'
import nagareImg from '@/assets/img/nagare.webp'
import gestionPreview from '@/assets/img/projects/gestion.jpg'
import nagarePreview from '@/assets/img/projects/nagare.jpg'
import rejuntePreview from '@/assets/img/projects/rejunte.jpg'
import unluPreview from '@/assets/img/projects/unlu-correlativas.jpg'
import rejunteImg from '@/assets/img/rejunte.webp'
import type { ProjectItem } from '@/components/ProjectCard'

export const PROJECTS: ProjectItem[] = [
  {
    id: 'gestion',
    name: 'gestiON',
    description:
      'Landing de gestiON, un sistema de stock y ventas pensado para comercios.',
    url: 'https://gestion-landing.vercel.app/',
    iconSrc: gestiONIcon,
    preview: gestionPreview,
    tech: ['Astro'],
    featured: true,
  },
  {
    id: 'rejunte',
    name: 'Rejunte',
    description:
      'Enviá una foto, video, audio o texto con tus ingredientes y recibí recetas posibles al instante.',
    url: 'https://rejunte-bot-frontend.vercel.app/',
    iconSrc: rejunteImg,
    adaptiveIcon: true,
    preview: rejuntePreview,
    tech: ['Next.js'],
  },
  {
    id: 'unlu-correlativas',
    name: 'Unlu Correlativas',
    description:
      'Mapa interactivo de correlativas de la Licenciatura en Sistemas (UNLu): requisitos por cuatrimestre, plan y calendario.',
    url: 'https://unlu-correlativas.vercel.app/',
    iconSrc: unluCorrelativas,
    preview: unluPreview,
    tech: ['Astro'],
  },
  {
    id: 'nagare-landing',
    name: 'Nagare landing',
    description:
      'Landing de Nagare Studio, soluciones digitales para empresas y particulares.',
    url: 'https://nagarestudio.site',
    iconSrc: nagareImg,
    preview: nagarePreview,
    tech: ['Astro'],
  },
  {
    id: 'portfolio-pdf-json',
    name: 'Portfolio PDF via JSON',
    description:
      'Portfolio en formato PDF generado dinámicamente a partir de JSON.',
    url: 'https://santinomaturo.dev',
    icon: BriefcaseBusiness,
  },
  {
    id: 'data-analysis-mental-health',
    name: 'Analisis de datos, Salud mental y burnout',
    description:
      'Resultados encontrados del analisis de una dataset de salud mental y burnout en trabajadores del mundo tech 2026',
    url: 'https://mental-health.nagarestudio.site/',
    icon: HeartPulse,
  },
]

export const FEATURED_PROJECT: ProjectItem =
  PROJECTS.find((project) => project.featured) ?? PROJECTS[0]
