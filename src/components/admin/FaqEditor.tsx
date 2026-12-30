'use client'

import type { LocaleMap } from '@/lib/types'
import { FAQ_ANSWER_MAX, FAQ_MAX_ITEMS, FAQ_QUESTION_MAX, moveItem } from '@/lib/tour-faqs.mjs'
import { labelClass, secondaryButtonClass } from './form'
import { MultiLangFieldBase } from './MultiLangField'

export interface FaqInput {
  // Stable row key, so each row keeps its own language tab when reordered.
  id: number
  question: LocaleMap
  answer: LocaleMap
}

const smallButton = 'text-xs font-semibold text-body hover:underline disabled:opacity-30 disabled:no-underline'

export function FaqEditor({ name, rows, onChange }: { name: string; rows: FaqInput[]; onChange: (rows: FaqInput[]) => void }) {
  function update(i: number, patch: Partial<FaqInput>) {
    onChange(rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)))
  }
  function addRow() {
    onChange([...rows, { id: Math.max(0, ...rows.map((r) => r.id)) + 1, question: {}, answer: {} }])
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className={labelClass}>Questions and answers</span>
        <button
          type="button"
          onClick={addRow}
          disabled={rows.length >= FAQ_MAX_ITEMS}
          className={`${secondaryButtonClass} disabled:opacity-60`}
        >
          + Add question
        </button>
      </div>
      <p className="text-xs text-muted">
        Shown on this tour&apos;s page, after the general questions from Translations. Plain text, up to {FAQ_MAX_ITEMS}{' '}
        questions. English is required; an empty language shows the English text.
      </p>
      <input type="hidden" name={name} value={JSON.stringify(rows)} readOnly />
      <div className="flex flex-col gap-3">
        {rows.map((row, i) => (
          <div key={row.id} className="flex flex-col gap-2 border border-hairline rounded-md p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-body">Question {i + 1}</span>
              <div className="flex gap-3">
                <button
                  type="button"
                  className={smallButton}
                  disabled={i === 0}
                  onClick={() => onChange(moveItem(rows, i, -1))}
                  aria-label={`Move question ${i + 1} up`}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className={smallButton}
                  disabled={i === rows.length - 1}
                  onClick={() => onChange(moveItem(rows, i, 1))}
                  aria-label={`Move question ${i + 1} down`}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="text-xs text-status-cancelled-text"
                  onClick={() => onChange(rows.filter((_, idx) => idx !== i))}
                >
                  Remove
                </button>
              </div>
            </div>
            <MultiLangFieldBase
              label="Question"
              values={row.question}
              onChange={(v) => update(i, { question: v })}
              maxLength={FAQ_QUESTION_MAX}
              placeholder="Where do we sleep?"
            />
            <MultiLangFieldBase
              label="Answer"
              values={row.answer}
              onChange={(v) => update(i, { answer: v })}
              multiline
              rows={3}
              maxLength={FAQ_ANSWER_MAX}
              placeholder="Answer"
            />
          </div>
        ))}
      </div>
    </div>
  )
}
