function escaparHTML(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function renderMarkdown(texto: string): string {
  const lineas = texto.split('\n')
  let resultado = ''
  let i = 0

  while (i < lineas.length) {
    let linea = lineas[i]

    if (/^-\s/.test(linea) || /^\*\s/.test(linea)) {
      resultado += '<ul class="list-disc ml-4 space-y-1 mb-2">'
      while (i < lineas.length && (/^-\s/.test(lineas[i]) || /^\*\s/.test(lineas[i]))) {
        const contenido = lineas[i].replace(/^[-*]\s/, '')
        resultado += `<li>${formatearInline(contenido)}</li>`
        i++
      }
      resultado += '</ul>'
      continue
    }

    if (/^\d+[.)]\s/.test(linea)) {
      resultado += '<ol class="list-decimal ml-4 space-y-1 mb-2">'
      while (i < lineas.length && /^\d+[.)]\s/.test(lineas[i])) {
        const contenido = lineas[i].replace(/^\d+[.)]\s/, '')
        resultado += `<li>${formatearInline(contenido)}</li>`
        i++
      }
      resultado += '</ol>'
      continue
    }

    if (linea.trim() === '') {
      resultado += '<div class="h-2"></div>'
      i++
      continue
    }

    resultado += `<p class="mb-1">${formatearInline(linea)}</p>`
    i++
  }

  return resultado
}

function formatearInline(texto: string): string {
  let seguro = escaparHTML(texto)

  seguro = seguro.replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold">$1</strong>')

  seguro = seguro.replace(/\*(.+?)\*/g, '<em>$1</em>')

  seguro = seguro.replace(/`([^`]+)`/g, '<code class="bg-gray-100 px-1 rounded text-sm font-mono">$1</code>')

  return seguro
}
