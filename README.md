# ランダム駅セレクター

関東地方（埼玉、東京、千葉、神奈川）の駅をランダムで選択するスロットマシン風アプリケーションです。

## 🌐 GitHub Pagesで試す

**オンライン版**: https://yourusername.github.io/randomStation/?apikey=YOUR_API_KEY

（YOUR_API_KEYを自分のGoogle Maps APIキーに置き換えてください）

## 📋 セットアップ

### ローカル開発の場合

1. Google Maps APIキーを取得
2. `config.local.js`を作成してAPIキーを設定

```javascript
// config.local.js
const LOCAL_API_KEY = 'あなたのAPIキー';
```

### GitHub Pages の場合

APIキーをURLパラメータで指定してアクセス:
```
https://yourusername.github.io/randomStation/?apikey=あなたのAPIキー
```

## 📁 ファイル構成

- `index.html` - メインのHTMLファイル
- `style.css` - スタイルシート  
- `script.js` - JavaScriptロジック
- `config.js` - API設定（URLパラメータ対応）
- `station.csv` - 駅データ（pref_cd: 11=埼玉、12=千葉、13=東京、14=神奈川）
- `config.local.js` - ローカル開発用APIキー（.gitignoreで除外）

## 🎮 使い方

1. 都道府県フィルターで対象エリアを選択
2. スタートボタンでスロットマシンを開始  
3. ストップボタンで停止（3秒かけてゆっくり停止）
4. 選択された駅がGoogle Mapで表示される

## 🔐 APIキー管理

- **ローカル**: `config.local.js`に保存（GitHubにアップロードされない）
- **GitHub Pages**: URLパラメータで指定
- APIキーは公開されても問題ありませんが、使用量制限の設定を推奨します

## 🚀 GitHub Pagesへのデプロイ

1. GitHubリポジトリを作成
2. ファイルをアップロード
3. Settings > Pages > Source で「Deploy from a branch」を選択  
4. Branch で「main」を選択
5. `https://yourusername.github.io/randomStation/?apikey=YOUR_API_KEY` でアクセス