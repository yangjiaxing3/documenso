# 閘道簽署殼層語系

線上 `esign.storeasy.com.tw/s/...` 殼層目前把 iframe 錨點寫成：

```text
#base64(encodeURIComponent(JSON.stringify({ language: "zh" })))
```

部署本分支後，Documenso 會把進來的 `zh` 載入 `zh-TW` 繁體目錄。若要讓錨點本身也改成 `zh-TW`，在 Cloudflare Worker / 閘道殼層把 language 改掉即可：

```js
const hash = btoa(encodeURIComponent(JSON.stringify({ language: 'zh-TW' })));
// iframe src = `${esignApp}/embed/sign/${token}#${hash}`
```

注意：在 `esign-app` 尚未部署含 `zh-TW` 的 build 前，不要只改錨點；`ZSupportedLanguageCodeSchema` 會把未知語系退回 `en`。
