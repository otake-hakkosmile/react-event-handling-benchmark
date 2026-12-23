import { useRef, useState } from 'react'

type Counts = {
  onChange: number
  onInput: number
  onKeyDown: number
  onCompositionStart: number
  onCompositionUpdate: number
  onCompositionEnd: number
}

type Result = {
  label: string
  counts: Counts
  text: string
}

export default function App() {
  const changeRef = useRef(0)
  const inputRef = useRef(0)
  const keyDownRef = useRef(0)
  const compStartRef = useRef(0)
  const compUpdateRef = useRef(0)
  const compEndRef = useRef(0)
  const inputElRef = useRef<HTMLInputElement | null>(null)

  const [isRecording, setIsRecording] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [results, setResults] = useState<Result[]>([])
  const [value, setValue] = useState('')
  const [label, setLabel] = useState('英数入力')
  const [displayCounts, setDisplayCounts] = useState<Counts>({
    onChange: 0,
    onInput: 0,
    onKeyDown: 0,
    onCompositionStart: 0,
    onCompositionUpdate: 0,
    onCompositionEnd: 0,
  })

  const resetCounts = () => {
    changeRef.current = 0
    inputRef.current = 0
    keyDownRef.current = 0
    compStartRef.current = 0
    compUpdateRef.current = 0
    compEndRef.current = 0
    setValue('')
    setElapsed(0)
    setDisplayCounts({
      onChange: 0,
      onInput: 0,
      onKeyDown: 0,
      onCompositionStart: 0,
      onCompositionUpdate: 0,
      onCompositionEnd: 0,
    })
  }

  const startRecording = () => {
    resetCounts()
    setIsRecording(true)
    setTimeout(() => inputElRef.current?.focus(), 0)
    const start = performance.now()
    const tick = () => {
      const t = performance.now() - start
      setElapsed(t)
      setDisplayCounts({
        onChange: changeRef.current,
        onInput: inputRef.current,
        onKeyDown: keyDownRef.current,
        onCompositionStart: compStartRef.current,
        onCompositionUpdate: compUpdateRef.current,
        onCompositionEnd: compEndRef.current,
      })
      if (t >= 1000) {
        setIsRecording(false)
        setResults((prev) => [
          ...prev,
          {
            label,
            counts: {
              onChange: changeRef.current,
              onInput: inputRef.current,
              onKeyDown: keyDownRef.current,
              onCompositionStart: compStartRef.current,
              onCompositionUpdate: compUpdateRef.current,
              onCompositionEnd: compEndRef.current,
            },
            text: value,
          },
        ])
        return
      }
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }

  return (
    <div
      style={{
        padding: 24,
        fontFamily: 'system-ui, sans-serif',
        maxWidth: 760,
        margin: '0 auto',
      }}
    >
      <h1>React イベント実行頻度ベンチマーク</h1>
      <p>
        React 19 の <code>onChange</code> / <code>onInput</code> / <code>onKeyDown</code> を
        1 秒間連続入力して実行回数を比較します。
      </p>

      <section style={{ marginTop: 16 }}>
        <label>
          計測ラベル：
          <select
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            style={{ marginLeft: 8, padding: 4 }}
          >
            <option value="英数入力">英数入力</option>
            <option value="日本語 IME 入力">日本語 IME 入力</option>
          </select>
        </label>
      </section>

      <section style={{ marginTop: 16 }}>
        <button
          onClick={startRecording}
          disabled={isRecording}
          style={{ padding: '8px 16px', fontSize: 16, cursor: 'pointer' }}
        >
          {isRecording ? '計測中...' : '計測開始（1 秒間タイピング）'}
        </button>
        <span style={{ marginLeft: 12 }}>経過: {elapsed.toFixed(0)} ms</span>
      </section>

      <section style={{ marginTop: 16 }}>
        <input
          ref={inputElRef}
          type="text"
          value={value}
          autoComplete="off"
          onChange={(e) => {
            changeRef.current += 1
            setValue(e.target.value)
          }}
          onInput={() => {
            inputRef.current += 1
          }}
          onKeyDown={() => {
            keyDownRef.current += 1
          }}
          onCompositionStart={() => {
            compStartRef.current += 1
          }}
          onCompositionUpdate={() => {
            compUpdateRef.current += 1
          }}
          onCompositionEnd={() => {
            compEndRef.current += 1
          }}
          placeholder={
            isRecording ? 'ここに 1 秒間連続タイピング' : '計測開始ボタンを押してください'
          }
          style={{
            width: '100%',
            padding: 10,
            fontSize: 18,
            boxSizing: 'border-box',
            border: isRecording ? '2px solid #1976d2' : '1px solid #ccc',
            borderRadius: 4,
          }}
        />
      </section>

      <section style={{ marginTop: 16 }}>
        <h2>現在のカウント（リアルタイム）</h2>
        <ul style={{ lineHeight: 1.8 }}>
          <li>
            <code>onChange</code>: <strong>{displayCounts.onChange}</strong> 回
          </li>
          <li>
            <code>onInput</code>: <strong>{displayCounts.onInput}</strong> 回
          </li>
          <li>
            <code>onKeyDown</code>: <strong>{displayCounts.onKeyDown}</strong> 回
          </li>
          <li>
            <code>onCompositionStart</code>:{' '}
            <strong>{displayCounts.onCompositionStart}</strong> 回
          </li>
          <li>
            <code>onCompositionUpdate</code>:{' '}
            <strong>{displayCounts.onCompositionUpdate}</strong> 回
          </li>
          <li>
            <code>onCompositionEnd</code>: <strong>{displayCounts.onCompositionEnd}</strong> 回
          </li>
        </ul>
      </section>

      <section style={{ marginTop: 16 }}>
        <h2>計測結果</h2>
        {results.length === 0 ? (
          <p>まだ計測結果はありません</p>
        ) : (
          <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 13 }}>
            <thead style={{ background: '#f5f5f5' }}>
              <tr>
                <th style={cell}>ラベル</th>
                <th style={cell}>onChange</th>
                <th style={cell}>onInput</th>
                <th style={cell}>onKeyDown</th>
                <th style={cell}>compStart</th>
                <th style={cell}>compUpdate</th>
                <th style={cell}>compEnd</th>
                <th style={cell}>入力テキスト</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <tr key={i}>
                  <td style={cell}>{r.label}</td>
                  <td style={cell}>{r.counts.onChange}</td>
                  <td style={cell}>{r.counts.onInput}</td>
                  <td style={cell}>{r.counts.onKeyDown}</td>
                  <td style={cell}>{r.counts.onCompositionStart}</td>
                  <td style={cell}>{r.counts.onCompositionUpdate}</td>
                  <td style={cell}>{r.counts.onCompositionEnd}</td>
                  <td style={cell}>{r.text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section style={{ marginTop: 16 }}>
        <button onClick={() => setResults([])} style={{ padding: '4px 12px', cursor: 'pointer' }}>
          結果クリア
        </button>
      </section>

      <section style={{ marginTop: 24, padding: 12, background: '#fff8e1', borderRadius: 4 }}>
        <strong>計測手順:</strong>
        <ol style={{ marginTop: 8, lineHeight: 1.6 }}>
          <li>計測ラベルを「英数入力」にする</li>
          <li>IME を OFF（半角/全角キーで英数モード）</li>
          <li>「計測開始」ボタンを押す</li>
          <li>input にフォーカスが移ったら 1 秒間連続タイピング（適当な英数キー）</li>
          <li>計測ラベルを「日本語 IME 入力」に切替</li>
          <li>IME を ON（日本語入力モード）</li>
          <li>「計測開始」ボタンを押す</li>
          <li>input に 1 秒間連続タイピング（「あいうえお」等をローマ字で）</li>
        </ol>
      </section>
    </div>
  )
}

const cell: React.CSSProperties = {
  border: '1px solid #ccc',
  padding: '6px 10px',
  textAlign: 'left',
}
