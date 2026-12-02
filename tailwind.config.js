import daisyui from 'daisyui'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {} },
  plugins: [daisyui],
  daisyui: {
    // Brand: green primary, red accent (pharmacy identity).
    // Light = "mdc", Dark = "mdcdark". Theme keys are stored in localStorage.
    themes: [
      {
        mdc: {
          primary: '#00843d',
          'primary-content': '#ffffff',
          secondary: '#0b3d20',
          'secondary-content': '#ffffff',
          accent: '#d71920',
          'accent-content': '#ffffff',
          neutral: '#1f2937',
          'base-100': '#ffffff',
          'base-200': '#f1f7f3',
          'base-300': '#dbe7df',
          info: '#0284c7',
          success: '#16a34a',
          warning: '#f59e0b',
          error: '#d71920',
        },
        mdcdark: {
          primary: '#22b45f',
          'primary-content': '#04200f',
          secondary: '#6ee7a1',
          'secondary-content': '#04200f',
          accent: '#f0505a',
          'accent-content': '#ffffff',
          neutral: '#111827',
          'base-100': '#18241d',
          'base-200': '#111a15',
          'base-300': '#0b120e',
          info: '#38bdf8',
          success: '#34d399',
          warning: '#fbbf24',
          error: '#f87171',
        },
      },
    ],
  },
}
