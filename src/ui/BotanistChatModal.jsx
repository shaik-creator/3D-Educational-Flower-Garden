import { useState } from 'react'
import { askBotanist } from '../ai/botanistService'
import { useValley } from '../store'

const STARTERS = [
  'Tell me about Sacred Lotus',
  'How do I care for French Lavender?',
  'Is Foxglove toxic?',
  'Recommend flowers for butterflies',
  'Explain photosynthesis',
  'What does the stigma do?',
]

export default function BotanistChatModal() {
  const { activePanel, closePanels, openPanel } = useValley()
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I am your Botanical Assistant. Ask me about any of our 60 flower species, plant care, toxicity safety, pollinators, flower anatomy, or ecosystems.',
    },
  ])

  if (activePanel !== 'ai') return null

  const send = async (textToSend) => {
    const q = (textToSend ?? input).trim()
    if (!q || busy) return
    setInput('')
    setMessages((m) => [...m, { role: 'user', text: q }])
    setBusy(true)
    const reply = await askBotanist(q)
    setMessages((m) => [...m, { role: 'assistant', text: reply.text, relatedFlowerId: reply.relatedFlowerId }])
    setBusy(false)
  }

  return (
    <div className="modal-backdrop" onClick={closePanels} role="dialog" aria-modal="true" aria-label="AI Botanical Assistant">
      <div className="ency-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ency-head">
          <div>
            <h2>Botanical Study Assistant</h2>
            <p>Ask about flower species, plant care, biology, pollinators, or safety</p>
          </div>
          <button className="pill" onClick={closePanels}>Close</button>
        </div>

        <div className="ency-filters">
          {STARTERS.map((s) => (
            <button key={s} className="chip" onClick={() => send(s)}>{s}</button>
          ))}
        </div>

        <div className="chat-log">
          {messages.map((m, i) => (
            <div key={i} className={`chat-msg ${m.role}`}>
              <div style={{ whiteSpace: 'pre-line' }}>{m.text}</div>
              {m.relatedFlowerId && (
                <button
                  className="chip on"
                  style={{ marginTop: 8 }}
                  onClick={() => openPanel('encyclopedia', { selectedFlowerId: m.relatedFlowerId })}
                >
                  Open Full Profile →
                </button>
              )}
            </div>
          ))}
          {busy && <div className="chat-msg assistant">Thinking…</div>}
        </div>

        <form
          className="chat-form"
          onSubmit={(e) => { e.preventDefault(); send() }}
        >
          <input
            type="text"
            className="ency-search"
            placeholder="Ask a botanical question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            autoFocus
          />
          <button className="pill primary" type="submit" disabled={busy}>Ask</button>
        </form>
      </div>
    </div>
  )
}
