// Modular AI Botanical Assistant:
// Uses an optional server-side proxy (VITE_BOTANIST_API_URL) if configured—never exposing API keys in frontend code—
// and provides a rich offline botanical knowledge engine powered by our verified datasets.
import { WORLD_FLOWERS } from '../data/flowersData'
import { NATURE_TOPICS } from '../data/natureTopics'
import { POLLINATORS } from '../data/pollinatorsData'
import { PLANT_ANATOMY_PARTS } from '../data/plantAnatomy'

function answerOffline(query) {
  const q = query.trim().toLowerCase()

  // 1. Check for specific flower match
  const flower = WORLD_FLOWERS.find((f) => {
    const names = [f.name, f.scientificName, ...(f.alternativeNames || []), f.id].map((s) => s.toLowerCase())
    return names.some((n) => q.includes(n) || n.includes(q))
  })

  if (flower) {
    if (q.includes('care') || q.includes('water') || q.includes('sun') || q.includes('grow') || q.includes('soil')) {
      return {
        text: `**${flower.name}** (*${flower.scientificName}* — ${flower.family}):\n• **Sunlight:** ${flower.care.sunlight}\n• **Water:** ${flower.care.water}\n• **Soil & pH:** ${flower.care.soil} (${flower.care.soilPh})\n• **Difficulty:** ${flower.care.difficulty}\n• **Tip:** ${flower.care.seasonalCare}`,
        relatedFlowerId: flower.id,
      }
    }
    if (q.includes('toxic') || q.includes('safe') || q.includes('poison') || q.includes('eat')) {
      return {
        text: `**Safety for ${flower.name}** (*${flower.scientificName}*):\n${flower.usesAndSafety.toxicityWarning}\n\n*Medical note:* ${flower.usesAndSafety.scientificMedicalEvidence}`,
        relatedFlowerId: flower.id,
      }
    }
    return {
      text: `**${flower.name}** (*${flower.scientificName}*)\nFamily: **${flower.family}** · Native to: ${flower.region}\n\n${flower.summary}\n\n• **Pollinators:** ${flower.ecology.pollinators.join(', ')}\n• **Fun Fact:** ${flower.knowledge.facts[0]}`,
      relatedFlowerId: flower.id,
    }
  }

  // 2. Recommendations (shade, drought, butterfly, bee, indoor)
  if (q.includes('recommend') || q.includes('suggest') || q.includes('which flower')) {
    if (q.includes('shade')) {
      const picks = WORLD_FLOWERS.filter((f) => f.care.sunlight.toLowerCase().includes('shade')).slice(0, 4)
      return {
        text: `Great flowers for **Partial Shade** include:\n${picks.map((p) => `• **${p.name}** (*${p.scientificName}*) — ${p.care.sunlight}`).join('\n')}`,
      }
    }
    if (q.includes('butterfly') || q.includes('butterflies')) {
      const picks = WORLD_FLOWERS.filter((f) => f.ecology.pollinators.some((p) => p.toLowerCase().includes('butterfl'))).slice(0, 4)
      return {
        text: `Top **butterfly-attracting flowers** in our database:\n${picks.map((p) => `• **${p.name}** (*${p.scientificName}*)`).join('\n')}`,
      }
    }
    if (q.includes('indoor')) {
      const picks = WORLD_FLOWERS.filter((f) => f.care.indoorOutdoor.toLowerCase().includes('indoor')).slice(0, 4)
      return {
        text: `Flowers suited for **bright indoor spaces** include:\n${picks.map((p) => `• **${p.name}** — ${p.care.sunlight}`).join('\n')}`,
      }
    }
    const easy = WORLD_FLOWERS.filter((f) => f.care.difficulty === 'Easy').slice(0, 4)
    return {
      text: `Here are **4 beginner-friendly flowers** to grow:\n${easy.map((p) => `• **${p.name}** (*${p.scientificName}*) — ${p.care.sunlight}, ${p.care.water} water`).join('\n')}`,
    }
  }

  // 3. Anatomy parts
  const part = PLANT_ANATOMY_PARTS.find((p) => q.includes(p.id) || q.includes(p.name.split(' (')[0].toLowerCase()))
  if (part) {
    return {
      text: `**${part.name}** (${part.group}):\n${part.summary}\n• **Function:** ${part.function}\n• **Example:** ${part.example}`,
    }
  }

  // 4. Nature topics
  const topic = NATURE_TOPICS.find((t) => q.includes(t.id) || q.includes(t.title.toLowerCase()) || t.title.toLowerCase().split(' ').some((w) => w.length > 4 && q.includes(w)))
  if (topic) {
    return {
      text: `**${topic.title}**:\n${topic.intro}\n\n${topic.science}\n\n• **Example:** ${topic.examples}`,
    }
  }

  // 5. Pollinators
  const poll = POLLINATORS.find((p) => q.includes(p.name.toLowerCase()) || q.includes(p.id))
  if (poll) {
    return {
      text: `**${poll.name}** (${poll.group}):\n• **Attracted by:** ${poll.attractedBy}\n• **How they pollinate:** ${poll.mechanism}\n• **How to protect:** ${poll.howToProtect}`,
    }
  }

  // 6. Quiz generation
  if (q.includes('quiz') || q.includes('question')) {
    const f = WORLD_FLOWERS[Math.floor(Math.random() * WORLD_FLOWERS.length)]
    return {
      text: `Quick Quiz! What is the botanical family of **${f.name}** (*${f.scientificName}*)?\n*(Hint: It is native to ${f.region}.)*\n\nAnswer: **${f.family}**!`,
      relatedFlowerId: f.id,
    }
  }

  return {
    text: `I’m your offline **Botanical Assistant** (connected to 60 verified flower species, 14 anatomy parts, 8 pollinators, and 10 ecology topics). Try asking:\n• "Tell me about Sacred Lotus"\n• "How do I care for French Lavender?"\n• "Is Foxglove toxic?"\n• "Recommend flowers for butterflies"\n• "Explain photosynthesis" or "What does the stigma do?"`,
  }
}

export async function askBotanist(query) {
  const endpoint = import.meta.env.VITE_BOTANIST_API_URL
  if (endpoint) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      })
      if (res.ok) {
        const data = await res.json()
        if (data?.reply) return { text: data.reply, mode: 'ai' }
      }
    } catch {
      // fall back cleanly to offline botanical engine
    }
  }
  const offline = answerOffline(query)
  return { ...offline, mode: 'offline' }
}
