// スタイル要素
let styleElement = null;

// CSSを追加
function addUserSelectCSS() {
  if (!styleElement) {
    styleElement = document.createElement('style');
    styleElement.textContent = `
      * {
        user-select: text !important;
      }
    `;
    document.head.appendChild(styleElement);
  }
}

// CSSを削除
function removeUserSelectCSS() {
  if (styleElement) {
    styleElement.remove();
    styleElement = null;
  }
}

// バックグラウンドからのメッセージを受信
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'toggleUserSelect') {
    if (request.enabled) {
      addUserSelectCSS();
    } else {
      removeUserSelectCSS();
    }
    sendResponse({ success: true });
  } else if (request.action === 'getState') {
    // 現在の状態を返す（styleElementが存在するかどうか）
    sendResponse({ enabled: !!styleElement });
  }
  return true; // 非同期レスポンスのため
});

// 初期状態は何もしない（デフォルトで無効）