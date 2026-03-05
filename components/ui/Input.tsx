/**
 * components/ui/Input.tsx
 *
 * Styled text input / textarea with label and error support.
 */

'use client'

import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from 'react'

const inputBase =
  'w-full bg-white/[0.04] border border-white/10 rounded-lg text-sm text-white placeholder:text-white/30 transition-all duration-200 focus:outline-none focus:border-indigo-500/60 focus:bg-white/[0.06] focus:shadow-[0_0_0_3px_rgba(99,102,241,0.15)]'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-medium text-white/60 tracking-wide uppercase">
          {label}
        </label>
      )}
      <input
        ref={ref}
        className={`${inputBase} px-3 py-2.5 h-10 ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-400 mt-0.5">{error}</p>}
    </div>
  )
)
Input.displayName = 'Input'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className = '', ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-medium text-white/60 tracking-wide uppercase">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        className={`${inputBase} px-3 py-2.5 resize-none ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-400 mt-0.5">{error}</p>}
    </div>
  )
)
Textarea.displayName = 'Textarea'
