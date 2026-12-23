# React Event Handling Benchmark

React 19 の `onChange` / `onInput` / `onKeyDown` / `onCompositionStart` / `onCompositionUpdate` / `onCompositionEnd` が **1 秒間の連続タイピングで何回発火するか** を実測するベンチマークツールです。

ブログ記事「[React FormEvent 非推奨対応ガイド](https://hakkosmile.info/dev/react-event-handling/)」の独自ベンチマーク章で使用した計測コードを公開しています。

## 概要

Web 上では「IME 入力中は `onChange` が発火しない」といった解説をよく見かけますが、**React 19 + Chromium 環境では実際どうなのか** を実測で確認することを目的としています。

計測項目：

| イベント | 発火タイミング |
|---|---|
| `onChange` | React が内部的に DOM の input イベントにバインド |
| `onInput` | DOM 標準の input イベント |
| `onKeyDown` | キーボードのキー押下 |
| `onCompositionStart` | IME 入力の開始 |
| `onCompositionUpdate` | IME 未確定文字の変化 |
| `onCompositionEnd` | IME 変換の確定 |

## セットアップ

Node.js 20+ 推奨。

```bash
git clone https://github.com/otake-hakkosmile/react-event-handling-benchmark.git
cd react-event-handling-benchmark
npm install
npm run dev
```

ブラウザで `http://localhost:5173/` を開く。

## 使い方

1. 計測ラベルを「英数入力」に設定
2. IME を OFF（Windows なら半角/全角キー、タスクバーが「A」表示）
3. 「計測開始（1 秒間タイピング）」ボタンをクリック
4. 青い枠の input 要素にフォーカスが移ったら、1 秒間連続タイピング（例: `asdfghjkl` を繰り返し）
5. 自動で止まると結果テーブルに 1 行追加される
6. 計測ラベルを「日本語 IME 入力」に変更
7. IME を ON（タスクバーが「あ」表示）
8. 「計測開始」ボタンをクリック
9. input に 1 秒間、ローマ字で連続打鍵（例: `aiueokakikuke...`、変換確定の Enter / Space は押さない）
10. 結果テーブルに 2 行目が追加される

## 計測結果の一例（Chrome、Windows 11）

| ラベル | onChange | onInput | onKeyDown | compStart | compUpdate | compEnd |
|---|---|---|---|---|---|---|
| 英数入力 | 8 | 8 | 8 | 0 | 0 | 0 |
| 日本語 IME 入力（未確定） | 16 | 16 | 16 | 1 | 16 | 0 |

### この結果から分かること

- **英数入力時**: `onChange` = `onInput` = `onKeyDown` で完全一致。React の `onChange` は DOM の `input` イベントと同じタイミングで発火する
- **日本語 IME 入力時**: React 19 + Chromium では **未確定文字入力中も `onChange` が発火する**。通説と異なる挙動
- `onCompositionStart` / `onCompositionUpdate` で IME 入力中かどうかを完全に判別可能
- 詳細な考察は [ブログ記事](https://hakkosmile.info/dev/react-event-handling/) を参照

## 計測の仕組み

- カウント保持は `useRef` を使用（`useState` だと state 更新のたびに再レンダリングが走り計測自体が遅くなる）
- 1 秒経過判定は `requestAnimationFrame` で高精度タイマー（`performance.now()`）と組み合わせ
- 計測開始時に `inputElRef.current?.focus()` で input に強制フォーカス
- `autoComplete="off"` でブラウザ履歴補完候補を抑制

詳細は `src/App.tsx` を参照してください。

## カスタマイズヒント

- 計測時間を変える: `src/App.tsx` 内の `if (t >= 1000)` の `1000` をミリ秒単位で変更
- 計測対象イベントを追加: `useRef(0)` でカウンターを増やし、input に対応するハンドラ登録
- React 18 との比較: `package.json` の `react` / `react-dom` を `^18.3.0` に差し替えて再計測

## 技術スタック

- React 19.x
- TypeScript
- Vite

## ライセンス

MIT License. 詳細は `LICENSE` を参照。

## 作者

- Blog: [発光スマイル - hakkosmile.info](https://hakkosmile.info/)
- GitHub: [@otake-hakkosmile](https://github.com/otake-hakkosmile)
