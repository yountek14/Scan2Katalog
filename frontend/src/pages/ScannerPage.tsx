import { useState } from 'react'

export function ScannerPage() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [scanning, setScanning] = useState(false)
  const [results, setResults] = useState<string>('')

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) {
      setFile(f)
      setPreview(URL.createObjectURL(f))
    }
  }

  const handleScan = async () => {
    if (!file) return
    setScanning(true)
    setResults('Escaneando...')
    const form = new FormData()
    form.append('image', file)
    try {
      const r = await fetch('/api/ocr/escanear', { method: 'POST', body: form })
      const data = await r.json()
      setResults(JSON.stringify(data, null, 2))
    } catch {
      setResults('Error al escanear. El backend OCR no esta disponible.')
    }
    setScanning(false)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Escaner OCR</h1>
      <p className="text-gray-600 mb-4">
        Subi una foto de una pagina del catalogo Esika. El sistema detectara los codigos automaticamente.
      </p>
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <input type="file" accept="image/*" onChange={handleFile} className="mb-4" />
        {preview && <img src={preview} className="max-h-64 rounded-lg mb-4" alt="preview" />}
        <button
          onClick={handleScan}
          disabled={!file || scanning}
          className="bg-esika text-white px-6 py-3 rounded-xl font-semibold disabled:opacity-50"
        >
          {scanning ? 'Escaneando...' : 'Escanear'}
        </button>
        {results && (
          <pre className="mt-4 p-4 bg-gray-100 rounded-lg text-xs overflow-auto">{results}</pre>
        )}
      </div>
    </div>
  )
}
