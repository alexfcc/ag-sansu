# さんすう チャレンジ！（ag-sansu）

小学生向けの算数タイムアタック Web アプリ（Angular + Firebase Hosting 無料枠）。
成長に合わせて「一桁計算」「二桁計算」「九九」などの単元を統一UIで拡張できる設計になっています。

- **公開URL**: https://sansu-challenge-2026.web.app
- **Firebaseプロジェクト**: `sansu-challenge-2026`（Spark 無料プラン）

## ローカル開発（VS Code / PC）

```bash
npm install
npm start
```

ブラウザで `http://localhost:4200` を開くと動作確認できます。

## ビルド & Firebase Hosting デプロイ

```bash
npm run build
npx firebase-tools login
npx firebase-tools deploy --only hosting
```

## 単元の追加場所

- 問題モデル定義: `src/app/models/math.model.ts`
- 単元・問題生成ロジック: `src/app/services/unit.service.ts`
- 音声（Web Audio API）: `src/app/services/audio.service.ts`
- 記録・スタンプ帳（LocalStorage）: `src/app/services/storage.service.ts`
