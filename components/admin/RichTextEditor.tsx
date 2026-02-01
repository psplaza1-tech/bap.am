"use client"

import { useEffect, useRef } from 'react'
import { Bold, Italic, Underline, List, ListOrdered, Link2 } from 'lucide-react'

type RichTextEditorProps = {
  name: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export default function RichTextEditor({ name, value, onChange, placeholder }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || ''
    }
  }, [value])

  const exec = (command: string, commandValue?: string) => {
    document.execCommand(command, false, commandValue)
    editorRef.current?.focus()
  }

  const handleLink = () => {
    const url = prompt('Enter URL')
    if (!url) return
    exec('createLink', url)
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
        <button type="button" onClick={() => exec('bold')} className="p-1 rounded hover:bg-white text-slate-600">
          <Bold size={16} />
        </button>
        <button type="button" onClick={() => exec('italic')} className="p-1 rounded hover:bg-white text-slate-600">
          <Italic size={16} />
        </button>
        <button type="button" onClick={() => exec('underline')} className="p-1 rounded hover:bg-white text-slate-600">
          <Underline size={16} />
        </button>
        <button type="button" onClick={() => exec('insertUnorderedList')} className="p-1 rounded hover:bg-white text-slate-600">
          <List size={16} />
        </button>
        <button type="button" onClick={() => exec('insertOrderedList')} className="p-1 rounded hover:bg-white text-slate-600">
          <ListOrdered size={16} />
        </button>
        <button type="button" onClick={handleLink} className="p-1 rounded hover:bg-white text-slate-600">
          <Link2 size={16} />
        </button>
      </div>
      <div
        ref={editorRef}
        className="min-h-[140px] p-3 text-sm text-slate-700 leading-relaxed focus:outline-none rich-editor"
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
      />
      <input type="hidden" name={name} value={value} />
    </div>
  )
}
