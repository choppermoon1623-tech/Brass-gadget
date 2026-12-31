# 吹奏楽部サポートアプリ

中学生の吹奏楽部活動のための練習サポートWebアプリ。ブラウザだけで動きます（インストール不要・スマホ対応）。

## 公開方法（GitHub Pages）
1. このフォルダの中身をリポジトリのルートにアップロード
2. リポジトリの **Settings → Pages** を開く
3. Source: **Deploy from a branch** ／ Branch: **main** ／ フォルダ: **/(root)** を選んで Save
4. 数分後に `https://<ユーザー名>.github.io/<リポジトリ名>/` で公開されます

※ マイクを使う機能（チューナー・録音モード）は **HTTPS必須**。GitHub PagesはHTTPSなのでそのまま動きます。
※ iPhoneは本体横の**消音スイッチがONだと音が鳴らない**場合があります。解除して使ってください。

## 機能一覧
| # | ページ | 内容 |
|---|---|---|
| ① | breath-guide.html | 呼吸と身体のビジュアルガイド（断面図は `assets/section.js` が絵を変形させる共通部品、`aperture.js` が唇のすき間、`mouth.js` が口、`body.js` が肺と姿勢。絵 `assets/*-section.webp` は Codex の画像生成で作成） |
| ② | note-names.html | ドイツ音名ガイド |
| ③ | fingering.html | 楽器ごとの運指表 |
| ④ | flashcards.html | 音符読みフラッシュカード |
| ⑤ | rhythm-sequencer.html | リズムシーケンサー |
| ⑥ | rhythm-trainer.html | リズムトレーニング |
| ⑦ | recorder.html | 録音モード（自己評価つき） |
| ⑧ | tuner-metronome.html | チューナー＆メトロノーム |
| ⑨ | harmony-trainer.html | ハーモニートレーナー |
| ⑩ | ensemble.html | 基礎合奏メニュー |
| ⑪ | advisor.html | お悩み相談チャート |
| ⑫ | reference-library.html | 参考音源ライブラリ |
| ⑬ | event-calendar.html | カウントダウン＆練習カレンダー |
| ⑭ | glossary.html | 音楽用語辞典と特殊奏法の吹き方 |

## 共通ファイル（2026-12-31 の改修から）
| ファイル | 役目 |
|---|---|
| assets/app.css | 全ページ共通の見た目。各ページの `<style>` のあとに読む |
| assets/app.js | 上の帯・道具の一覧・前後の道具・「自分の楽器」の共有（`bg_inst`） |
| assets/icons.js | アイコン14個 |
| assets/instruments.js | 運指・音域・移調のデータと運指図。運指表と基礎合奏が使う。**運指を直すのはここだけ** |
| assets/hero.jpg・step1〜4.jpg | 挿絵（AIで生成） |

- 道具を足すときは `app.js` の `GROUPS` に1行足すと、ホームと一覧に出る。
- `assets/hm-works-logo.png` は HMWorks ポータルが直接読んでいるので、消したり動かしたりしない。
- 木管の運指は The Woodwind Fingering Guide の Basic 表と照合ずみ。
