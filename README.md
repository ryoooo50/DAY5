# 講義音声トランスライター (README.md)

本アプリは、講義音声を Google Gemini API を用いて文字起こし・要約する Web アプリケーションの MVP です。

## セットアップと実行方法

### 1. 準備物
- **Google Gemini API キー**: [Google AI Studio](https://aistudio.google.com/app/apikey) より取得してください。
- **音声ファイル**: 講義を録音した mp3, wav, m4a 等のファイル。

### 2. 実行手順
本アプリはクライアントサイドのみで動作するため、ローカルサーバーで起動するのが最も簡単です。

#### 方法 A: Python を使う場合 (推奨)
1. ターミナル（またはコマンドプロンプト）を開きます。
2. 本ディレクトリへ移動します。
3. 以下のコマンドを実行します：
   ```bash
   python3 -m http.server 8000
   ```
4. ブラウザで `http://localhost:8000/` を開きます。

#### 方法 B: Node.js (npx) を使う場合
1. 以下のコマンドを実行します：
   ```bash
   npx serve -l 8000
   ```
2. ブラウザで `http://localhost:8000/` を開きます。

### 3. 注意事項
- **セキュリティ**: API キーはブラウザ内部のみで利用され、どこにも保存・送信（Google API を除く）されません。
- **利用制限**: 無料枠（Free Tier）を利用している場合、連続してリクエストを送ると「429 Quota Exceeded」エラーが出ることがあります。その場合は表示される待ち時間を置いてから再試行してください。

## ファイル構成
- `index.html`: アプリの構造
- `style.css`: スマホ最適化デザイン
- `app.js`: Gemini 連携・コピー機能・UI ロジック
- `specification.md`: アプリ仕様書
- `TESTCASES.md`: テスト項目と結果
- `PROMPTS.md`: AI プロンプト履歴
- `STATUS.md`: 開発ステータス
