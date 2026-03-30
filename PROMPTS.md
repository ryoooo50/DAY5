# プロンプト履歴 (PROMPTS.md)

本開発において AI エージェント（Antigravity）に提供された主要な指示と、採用された回答、調査結果を記録します。

## 1. 主要プロンプト

### システム構成・UI 指示
> 講義音声を文字起こし・要約するスマホ向けWebアプリを作ってください。MVPとして録音機能は入れず、ファイルアップロード専用にします。1画面完結、モダンで清潔感のあるUIにしてください。

### AI 連携ロジック指示
> 以下の講義音声を文字起こしし、要約と重要ポイントを日本語で生成してください。出力形式は必ず 【要約】【重要ポイント】【全文文字起こし】 のセクションを含めてください。

### エラーハンドリング・デバッグ指示
> 429 エラーが発生しました。デバッグしてください。

## 2. 採用された技術回答と調査結果

### Gemini API での音声処理
- **回答**: Gemini 1.5 系列以降では、`inlineData` (Base64) または `File API` を介して音声を直接プロンプトに含めることができる。
- **採用**: MVP の簡便性を重視し、SDK を用いた `inlineData` 送信方式を採用。
- **参照**: [Gemini API Audio Documentation](https://ai.google.dev/gemini-api/docs/audio?hl=ja)

### 2026年時点のモデル状況（検索結果より）
- **調査結果**: 2026年3月現在、Gemini 3.1 Pro/Flash および Gemini 2.5 Pro/Flash が主流。
- **採用**: `gemini-1.5-flash` (安定性・低コスト) を基本とし、ユーザーの指示により `gemini-2.5-flash` 等へ切り替え可能な設計とした。
- **参照**: Google AI for Developers (Current Models 2026)

### コピーボタンのフォールバック
- **回答**: `navigator.clipboard` はセキュアコンテキスト以外や一部環境で制限される。
- **採用**: `execCommand('copy')` をフォールバックとして組み合わせた堅牢な実装を採用。
- **参照**: [MDN Clipboard API](https://developer.mozilla.org/ja/docs/Web/API/Clipboard_API)
