const MENU_ID = 'toggleUserSelect';

// 拡張機能インストール時の処理
chrome.runtime.onInstalled.addListener(() => {
  createContextMenu(false);
});

// コンテキストメニューを作成/更新
function createContextMenu(enabled) {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: enabled
        ? chrome.i18n.getMessage('disableUserSelect')
        : chrome.i18n.getMessage('enableUserSelect'),
      contexts: ['all']
    });
  });
}

// コンテキストメニューのクリックイベント
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_ID || !tab.id) return;
  
  try {
    // 現在の状態を取得
    const response = await chrome.tabs.sendMessage(tab.id, { action: 'getState' });
    const newEnabled = !response.enabled;
    
    // 状態を切り替え
    await chrome.tabs.sendMessage(tab.id, {
      action: 'toggleUserSelect',
      enabled: newEnabled
    });
    
    // コンテキストメニューを更新
    updateContextMenuForTab(tab.id);
  } catch (error) {
    // エラーは無視（コンテンツスクリプトがまだ読み込まれていない場合など）
  }
});

// タブのアクティブ状態が変更されたときにコンテキストメニューを更新
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  updateContextMenuForTab(activeInfo.tabId);
});

// タブが更新されたときにコンテキストメニューを更新
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.active) {
    updateContextMenuForTab(tabId);
  }
});

// 指定されたタブの状態に基づいてコンテキストメニューを更新
async function updateContextMenuForTab(tabId) {
  try {
    const response = await chrome.tabs.sendMessage(tabId, { action: 'getState' });
    chrome.contextMenus.update(MENU_ID, {
      title: response.enabled
        ? chrome.i18n.getMessage('disableUserSelect')
        : chrome.i18n.getMessage('enableUserSelect')
    });
  } catch (error) {
    // エラーの場合はデフォルト（無効）状態のメニューを表示
    chrome.contextMenus.update(MENU_ID, {
      title: chrome.i18n.getMessage('enableUserSelect')
    });
  }
}