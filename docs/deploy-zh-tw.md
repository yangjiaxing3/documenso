# 部署繁體中文（zh-TW）到 esign-app

分支：`feat/zh-TW`（`yangjiaxing3/documenso`）

## 已完成

- 語系代碼 `zh-TW` 已登記
- `packages/lib/translations/zh-TW/web.po` 為繁體目錄
- 簽署頁收到 `zh` 時會載入 `zh-TW` 目錄（`catalogFor`）
- `node --test packages/lib/utils/i18n-catalog.test.mjs` 通過

## 部署到 `esign-app.storeasy.com.tw`

主機目前在 `34.80.252.159`（Caddy）。本機已產生部署用金鑰：

- 私鑰：`~/.ssh/esign-app_ed25519`
- 公鑰：

```
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAINZJOcNs5DzkHma3iGQD20DSE/TNaOP1vPR1QSDnkySL esign-app-deploy
```

請把上面公鑰寫入主機 `~/.ssh/authorized_keys` 後，本機即可：

```bash
ssh -i ~/.ssh/esign-app_ed25519 jiaxingyang3@34.80.252.159
```

在有 SSH 權限的環境：

```bash
git clone -b feat/zh-TW https://github.com/yangjiaxing3/documenso.git
cd documenso
# 依既有上線流程 build / restart（compose 或 pm2）
# 編譯語系若上線流程會跑 lingui compile，會產出 web.mjs
```

部署後核對：

1. `https://esign-app.storeasy.com.tw/assets/locales-*.js` 含 `zh-TW`
2. 簽署對話框字串為「簽署」「繪製」「鍵入」「上傳」
3. 開啟簽署頁後，i18n 實際載入 `zh-TW` 目錄（即使外層仍送 `language: zh`）
