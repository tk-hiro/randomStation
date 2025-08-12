// 設定ファイル
// GitHub Pages用: URLパラメータからAPIキーを取得
// 例: https://yourusername.github.io/randomStation/?apikey=YOUR_API_KEY
const CONFIG = {
    GOOGLE_MAPS_API_KEY: getApiKey()
};

function getApiKey() {
    // URLパラメータからAPIキーを取得
    const urlParams = new URLSearchParams(window.location.search);
    const apiKeyFromUrl = urlParams.get('apikey');
    
    if (apiKeyFromUrl) {
        return apiKeyFromUrl;
    }
    
    // ローカル開発用（config.local.jsが存在する場合）
    if (typeof LOCAL_API_KEY !== 'undefined') {
        return LOCAL_API_KEY;
    }
    
    // デフォルト（設定が必要）
    return 'YOUR_API_KEY_HERE';
}