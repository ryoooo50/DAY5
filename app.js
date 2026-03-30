import { GoogleGenerativeAI } from "@google/generative-ai";

const ELEMENTS = {
    lectureName: document.getElementById('lecture-name'),
    apiKey: document.getElementById('api-key'),
    audioFile: document.getElementById('audio-file'),
    processBtn: document.getElementById('process-btn'),
    statusArea: document.getElementById('status-area'),
    statusMessage: document.getElementById('status-message'),
    resultArea: document.getElementById('result-area'),
    summaryResult: document.getElementById('summary-result'),
    pointsResult: document.getElementById('points-result'),
    transcriptResult: document.getElementById('transcript-result'),
    fileInfo: document.getElementById('file-info'),
    loader: document.querySelector('.loader'),
    btnText: document.querySelector('.btn-text')
};

// ファイル選択時の表示更新
ELEMENTS.audioFile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        ELEMENTS.fileInfo.textContent = `選択中: ${file.name} (${(file.size / (1024 * 1024)).toFixed(2)} MB)`;
    } else {
        ELEMENTS.fileInfo.textContent = '';
    }
});

// コピー機能
document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
        const targetId = btn.getAttribute('data-target');
        const element = document.getElementById(targetId);
        const content = element.innerText || element.textContent;
        
        if (!content || content.trim() === '') {
            console.warn('コピーする内容がありません');
            return;
        }

        try {
            // モダンな方法
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(content);
                showCopyFeedback(btn, '完了！');
            } else {
                throw new Error('Clipboard API not available');
            }
        } catch (err) {
            console.warn('Clipboard API失敗。フォールバックを試みます', err);
            // フォールバック（古い方法）
            try {
                const textArea = document.createElement("textarea");
                textArea.value = content;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                showCopyFeedback(btn, '完了！');
            } catch (fallbackErr) {
                console.error('コピーに失敗しました', fallbackErr);
                showCopyFeedback(btn, '失敗', true);
            }
        }
    });
});

/**
 * コピーボタンのフィードバック表示
 */
function showCopyFeedback(btn, text, isError = false) {
    const originalText = 'コピー';
    btn.textContent = text;
    btn.style.backgroundColor = isError ? '#ef4444' : '#10b981';
    btn.style.color = 'white';
    
    setTimeout(() => {
        btn.textContent = originalText;
        btn.style.backgroundColor = '';
        btn.style.color = '';
    }, 2000);
}

// メイン処理
ELEMENTS.processBtn.addEventListener('click', async () => {
    const key = ELEMENTS.apiKey.value.trim();
    const file = ELEMENTS.audioFile.files[0];
    const lectureName = ELEMENTS.lectureName.value.trim() || 'なし';

    // バリデーション
    if (!key) {
        showStatus('Gemini APIキーを入力してください', 'error');
        return;
    }
    if (!file) {
        showStatus('音声ファイルを選択してください', 'error');
        return;
    }

    if (!file.type.startsWith('audio/')) {
        showStatus('対応していないファイル形式です。音声ファイルを選択してください。', 'error');
        return;
    }

    try {
        setLoading(true);
        showStatus('音声ファイルを処理中...（数分かかる場合があります）', 'processing');

        // ファイルをBase64に変換
        const base64Data = await fileToBase64(file);

        const genAI = new GoogleGenerativeAI(key);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `
以下の講義音声（講義名：${lectureName}）を文字起こしし、要約と重要ポイントを日本語で生成してください。
出力形式は必ず以下のセクションを正確に含めてください。各セクションの開始には 【 】 で囲ったタイトルを付けてください。

【要約】
（ここに3行程度の要約を書いてください）

【重要ポイント】
（ここに3〜5個の箇条書きを書いてください）

【全文文字起こし】
（ここに聞き取った内容をすべて文字起こししてください。段落を適宜分けて読みやすくしてください）
`;

        const result = await model.generateContent([
            prompt,
            {
                inlineData: {
                    data: base64Data.split(',')[1],
                    mimeType: file.type
                }
            }
        ]);

        const response = await result.response;
        const text = response.text();

        parseAndDisplayResults(text);
        showStatus('処理が完了しました！', 'success');
        ELEMENTS.resultArea.classList.remove('hidden');

    } catch (error) {
        console.error(error);
        let msg = 'エラーが発生しました。';

        // 詳細なエラーハンドリング
        if (error.message.includes('429') || error.message.includes('quota')) {
            msg = '【クォータ制限（429）】無料枠の利用制限を超えました。少し時間をおいてから再度お試しください。';
            // 再試行待ち時間の抽出（もしあれば）
            const retryMatch = error.message.match(/retry in ([\d.]+)s/);
            if (retryMatch) {
                msg += `（推定待ち時間: 約 ${Math.ceil(retryMatch[1])} 秒）`;
            }
        } else if (error.message.includes('API_KEY_INVALID')) {
            msg = 'APIキーが無効です。正しく入力されているか確認してください。';
        } else if (error.message.includes('404') || error.message.includes('not found')) {
            msg = 'モデル名が見つからないか、APIが未対応です。モデル名（gemini-2.5-flash 等）を確認してください。';
        } else if (error.message.includes('model is overloaded')) {
            msg = '現在AIモデルが混み合っています。少し時間をおいて再度お試しください。';
        } else {
            msg += ` (${error.message})`;
        }
        showStatus(msg, 'error');
    } finally {
        setLoading(false);
    }
});

/**
 * 結果テキストをパースして各エリアに表示
 */
function parseAndDisplayResults(text) {
    const summaryMatch = text.match(/【要約】([\s\S]*?)(?=【|$)/);
    const pointsMatch = text.match(/【重要ポイント】([\s\S]*?)(?=【|$)/);
    const transcriptMatch = text.match(/【全文文字起こし】([\s\S]*?)(?=【|$)/);

    ELEMENTS.summaryResult.textContent = summaryMatch ? summaryMatch[1].trim() : 'パース失敗';
    ELEMENTS.pointsResult.textContent = pointsMatch ? pointsMatch[1].trim() : 'パース失敗';
    ELEMENTS.transcriptResult.textContent = transcriptMatch ? transcriptMatch[1].trim() : 'パース失敗';
}

/**
 * ファイルをBase64文字列に変換
 */
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

/**
 * ステータスメッセージを表示
 */
function showStatus(message, type) {
    ELEMENTS.statusArea.classList.remove('hidden', 'error', 'success', 'processing');
    ELEMENTS.statusArea.classList.add(type);
    ELEMENTS.statusMessage.textContent = message;
}

/**
 * ローディング状態の切り替え
 */
function setLoading(isLoading) {
    if (isLoading) {
        ELEMENTS.loader.classList.remove('hidden');
        ELEMENTS.btnText.textContent = '処理中...';
        ELEMENTS.processBtn.disabled = true;
        ELEMENTS.resultArea.classList.add('hidden');
    } else {
        ELEMENTS.loader.classList.add('hidden');
        ELEMENTS.btnText.textContent = '実行する';
        ELEMENTS.processBtn.disabled = false;
    }
}
