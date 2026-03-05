/**
 * components/CreateTaskForm.tsx
 *
 * Form to create a new task. Uses TanStack Query's useMutation
 * to POST to /api/tasks, then invalidates the task query cache
 * so the list refreshes automatically.
 */

'use client'

import { useState, FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createTask } from '@/lib/api'
import { Input, Textarea } from './ui/Input'
import { Button } from './ui/Button'
import { Plus, ChevronDown, ChevronUp } from 'lucide-react'

export function CreateTaskForm() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [showDescription, setShowDescription] = useState(false)
  const [error, setError] = useState('')

  // Access the TanStack Query cache to invalidate after mutation
  const queryClient = useQueryClient()

  const { mutate, isPending } = useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      // Invalidate all task queries so the list fetches fresh data
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      setTitle('')
      setDescription('')
      setShowDescription(false)
      setError('')
    },
    onError: (err: Error) => {
      setError(err.message)
    },
  })

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      setError('Please enter a task title.')
      return
    }
    mutate({ title, description: description || undefined })
  }

  return (
    <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-5">
      <h2 className="text-sm font-semibold text-white/80 mb-4 flex items-center gap-2">
        <div className="w-5 h-5 rounded-md bg-indigo-500/20 flex items-center justify-center">
          <Plus className="w-3 h-3 text-indigo-400" />
        </div>
        New Task
      </h2>

      <form onSubmit={handleSubmit} className="space-y-3">
        <Input
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            setError('')
          }}
          error={error}
          disabled={isPending}
          autoFocus
        />

        {/* Collapsible description field */}
        <button
          type="button"
          onClick={() => setShowDescription((v) => !v)}
          className="flex items-center gap-1.5 text-xs text-white/35 hover:text-white/60 transition-colors"
        >
          {showDescription ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
          {showDescription ? 'Hide description' : 'Add description'}
        </button>

        {showDescription && (
          <Textarea
            placeholder="Add more details... (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            disabled={isPending}
          />
        )}

        <Button
          type="submit"
          isLoading={isPending}
          className="w-full"
          size="md"
        >
          <Plus className="w-4 h-4" />
          Add Task
        </Button>
      </form>
    </div>
  )
}
