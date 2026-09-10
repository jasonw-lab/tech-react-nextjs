# 汎用 Markdown → HTML ドキュメント生成ルール

## 1. このルールの目的

この文書は、Markdownで管理する複数の技術文書を、次の特徴を持つ自己完結型HTMLへ変換するための汎用ルールである。

- 統合インデックスと単体ページを生成する
- カテゴリと文書タイトルによる2階層サイドメニューを持つ
- ライト・ダークテーマに対応する
- PC、タブレット、モバイルで表示が崩れない
- 表とコードブロックだけを必要に応じて横スクロールさせる
- コードを言語別にシンタックスハイライトする
- CDN、外部フォント、外部JavaScriptを必須依存にしない
- `file://` とローカルHTTP配信の両方で閲覧できる

ADR、設計書、レビュー結果、運用手順、学習資料など、複数文書を一覧化するプロジェクトで再利用できることを前提とする。

## 2. 用語

| 用語           | 意味                                               |
| -------------- | -------------------------------------------------- |
| ソース文書     | HTMLの入力となるMarkdown                           |
| 文書メタデータ | ID、タイトル、カテゴリ、ステータス、日付、要約など |
| カテゴリ       | サイドメニューの1階層目                            |
| 文書リンク     | サイドメニューの2階層目                            |
| インデックス   | 全体サマリー、一覧表、カテゴリ別本文を持つHTML     |
| 単体ページ     | 1つのMarkdown文書を表示するHTML                    |
| 生成物         | スクリプトによって出力されたHTML                   |

## 3. 基本原則

1. Markdownとメタデータを正本とする。
2. 生成済みHTMLを直接編集しない。
3. スタイル、ナビゲーション、変換処理は生成スクリプトで一元管理する。
4. プロジェクト固有値と共通テンプレートを分離する。
5. すべての生成ページで同じCSS、テーマ、サイドメニューを使用する。
6. 外部入力はHTMLエスケープしてから埋め込む。
7. 相対リンクを使用し、出力フォルダを移動してもリンクが壊れないようにする。
8. 生成後は静的検証とブラウザ検証の両方を行う。

## 4. 推奨ディレクトリ構成

プロジェクトごとにパスは変更できるが、ソースと生成物を分離する。

```text
docs/
├── source/
│   ├── DOC-001-example.md
│   └── DOC-002-example.md
├── html/
│   ├── index.html
│   ├── DOC-001-example.html
│   └── DOC-002-example.html
└── rule/
    └── rule.md

scripts/
└── build_document_html.py
```

生成物をソースMarkdownと同じ階層へ混在させない。旧配置のHTMLや重複インデックスを残さない。

## 5. プロジェクト設定

生成スクリプトの先頭付近に、プロジェクト固有値を設定としてまとめる。テンプレート内部へプロジェクト名やパスを直接散在させない。

```python
PROJECT = {
    "name": "Example Project",
    "short_name": "EP",
    "report_title": "Technical Document Report",
    "source_dir": "docs/source",
    "output_dir": "docs/html",
    "index_filename": "index.html",
    "source_pattern": "DOC-*.md",
    "default_category": "summary",
}

CATEGORIES = [
    {
        "id": "summary",
        "name": "サマリー",
        "icon": "📊",
        "description": "全文書の一覧と概要",
    },
    {
        "id": "architecture",
        "name": "アーキテクチャ",
        "icon": "🏛️",
        "description": "設計判断と構造",
    },
]

DOCUMENT_METADATA = {
    "DOC-001-example.md": {
        "id": "DOC-001",
        "title": "文書タイトル",
        "category": "architecture",
        "status": "Accepted",
        "date": "2026-01-01",
        "summary": "一覧に表示する短い要約",
    },
}
```

### 設定の必須条件

- カテゴリIDはURLクエリとDOM IDに利用できる英数字・ハイフン形式にする。
- 文書IDと出力ファイル名は重複させない。
- メタデータのカテゴリIDは `CATEGORIES` に存在しなければならない。
- 表示順は辞書順へ依存させず、設定の記述順で決定する。
- 入力Markdownが存在しても、メタデータに未登録なら警告またはエラーにする。
- メタデータに登録されているのに入力Markdownが存在しない場合は生成を失敗させる。

## 6. 生成コマンド

標準的な生成コマンドは次の形にする。

```bash
python3 scripts/build_document_html.py
```

生成処理は次の順序で実行する。

1. 設定値とメタデータを検証する。
2. 出力フォルダを作成する。
3. Markdownを読み込む。
4. Markdown本文を安全なHTMLへ変換する。
5. 単体ページを生成する。
6. 統合インデックスを生成する。
7. 生成件数とリンク整合性を検証する。

## 7. 出力ファイルとリンク

- すべてのHTMLを1つの出力フォルダ直下へ配置する。
- インデックスと単体ページ間は相対リンクで接続する。
- 単体ページの一覧リンクは `index.html` を参照する。
- カテゴリ指定でインデックスへ戻る場合は `index.html?category=<category-id>` を使用する。
- ページ内TOCは `#<heading-id>` を使用する。
- ファイル名、クエリ、フラグメントを結合するときは適切にエンコードする。
- 出力フォルダ外のローカル絶対パスをHTMLへ埋め込まない。

## 8. 共通ページ構造

インデックスと単体ページは、同じレイアウト構造を使用する。

```html
<!doctype html>
<html lang="ja">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title><!-- escaped title --></title>
    <style>
      /* 共通CSSを埋め込む */
    </style>
  </head>
  <body>
    <div class="app-layout">
      <aside class="sidebar" aria-label="文書ナビゲーション">
        <!-- ブランド -->
        <!-- 2階層サイドメニュー -->
        <!-- テーマ切替 -->
      </aside>

      <nav class="toc" aria-label="ページ内目次">
        <!-- 現在ページの見出し -->
      </nav>

      <main class="main-content">
        <!-- ページヘッダー -->
        <!-- 文書本文 -->
      </main>
    </div>

    <script>
      /* 共通JavaScriptを埋め込む */
    </script>
  </body>
</html>
```

## 9. 2階層サイドメニュー

### 9.1 1階層目

- プロジェクト設定のカテゴリを表示する。
- 先頭に全体サマリー用カテゴリを置くことを推奨する。
- アイコン、カテゴリ名、展開状態を表示する。
- 選択中カテゴリへ `.active` を付与する。
- `aria-expanded` を必ず設定する。

### 9.2 2階層目

- カテゴリに属する文書タイトルを表示する。
- サマリーカテゴリ配下には全タイトルを表示する。
- タイトルは対応する単体HTMLへの相対リンクにする。
- 選択中カテゴリだけを展開する。
- 単体ページでは現在文書へ `.current` と `aria-current="page"` を付与する。
- タイトルはIDだけでなく、人が内容を判別できる名称にする。

### 9.3 インデックスの動作

- 1階層目はボタンとして動作し、本文カテゴリを切り替える。
- 選択カテゴリに合わせて右上TOCを更新する。
- `?category=<category-id>` が有効なら、そのカテゴリを初期表示する。
- 不明なカテゴリIDの場合は既定カテゴリへフォールバックする。

### 9.4 単体ページの動作

- 現在文書のカテゴリを初期展開する。
- 2階層目から同一カテゴリまたは別カテゴリの文書へ直接移動できるようにする。
- 1階層目は `index.html?category=<category-id>` へのリンクにする。

## 10. Markdown変換ルール

最低限、次のMarkdown要素を変換対象とする。

| Markdown           | HTML                   |
| ------------------ | ---------------------- |
| `#` ～ `######`    | `h1` ～ `h6`           |
| 通常文             | `p`                    |
| `- item`           | `ul > li`              |
| `1. item`          | `ol > li`              |
| Markdown表         | `table`                |
| `> quote`          | callout用 `blockquote` |
| インラインコード   | `code`                 |
| フェンス付きコード | コードコンテナ         |

### 見出しID

- 見出しIDは文書IDと見出しテキストから決定論的に生成する。
- 同一ページ内で重複させない。
- ページ内TOCのリンク先と完全一致させる。
- 日本語を許可する場合も、空白と危険な記号は除去またはエンコードする。

### HTMLエスケープ

次の値は、文脈に応じて必ずエスケープする。

- Markdown本文
- 文書タイトル
- 要約
- カテゴリ名
- コード本文
- HTML属性値
- data属性値
- ページタイトル

Markdown内の生HTMLを許可する場合は、許可タグと属性を明示したサニタイズ処理を追加する。既定では生HTMLを無効化する。

## 11. コードブロックとシンタックスハイライト

### 必須仕様

- 言語名をコードヘッダーへ表示する。
- コピーボタンを配置する。
- コード本文をHTMLエスケープする。
- ハイライト用HTMLは生成時に埋め込む。
- 外部CDNへ依存しない。
- 未対応言語はプレーンテキストとして安全に表示する。
- コピー対象は装飾用タグではなく `textContent` にする。

### 推奨対応言語

- TypeScript / TSX
- JavaScript / JSX
- JSON
- CSS
- HTML
- Bash / Shell
- Java
- Go
- Python
- SQL
- YAML
- text

### トークンクラス

生成器またはハイライトライブラリの出力を、次の共通クラスへ正規化することを推奨する。

| クラス           | 対象                     |
| ---------------- | ------------------------ |
| `.tok-comment`   | コメント                 |
| `.tok-keyword`   | 言語キーワード           |
| `.tok-string`    | 文字列                   |
| `.tok-number`    | 数値                     |
| `.tok-literal`   | true、false、nullなど    |
| `.tok-variable`  | 変数、環境変数           |
| `.tok-function`  | 関数名                   |
| `.tok-type`      | 型名、クラス名           |
| `.tok-attribute` | HTML属性、アノテーション |

## 12. 基準CSS

以下を再利用可能な基準CSSとする。プロジェクト固有の色や寸法は `:root` のデザイントークンだけを変更し、構造クラスをページごとに上書きしない。

```css
:root {
  --background: 210 20% 98%;
  --foreground: 222 47% 11%;
  --card: 0 0% 100%;
  --card-foreground: 222 47% 11%;
  --primary: 175 100% 29%;
  --primary-light: 175 60% 94%;
  --primary-foreground: 0 0% 100%;
  --muted: 220 14% 96%;
  --muted-foreground: 215 16% 45%;
  --border: 220 13% 90%;
  --radius: 0.6rem;
  --sidebar-width: 290px;
  --toc-width: 240px;
  --content-max-width: 1400px;
  --shadow: 0 4px 20px -2px rgb(0 0 0 / 5%), 0 2px 6px -1px rgb(0 0 0 / 3%);
}

[data-theme='dark'] {
  --background: 224 71% 4%;
  --foreground: 213 31% 91%;
  --card: 222 47% 9%;
  --card-foreground: 213 31% 91%;
  --primary: 175 75% 42%;
  --primary-light: 175 30% 15%;
  --primary-foreground: 222 47% 11%;
  --muted: 215 28% 15%;
  --muted-foreground: 215 20% 65%;
  --border: 215 28% 18%;
  --shadow: 0 10px 30px rgb(0 0 0 / 30%);
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  background: hsl(var(--background));
  color: hsl(var(--foreground));
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    Roboto,
    'Hiragino Sans',
    'Noto Sans JP',
    sans-serif;
  font-size: 15px;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}

code,
pre,
.mono {
  font-family: ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace;
}

a,
button,
input {
  font: inherit;
}

.app-layout {
  min-height: 100vh;
}

.sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 30;
  display: flex;
  width: var(--sidebar-width);
  flex-direction: column;
  overflow-y: auto;
  border-right: 1px solid hsl(var(--border));
  background: hsl(var(--card));
  padding: 20px 16px;
}

.brand-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  border-bottom: 1px solid hsl(var(--border));
  padding-bottom: 16px;
}

.brand-icon {
  display: grid;
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  place-items: center;
  border-radius: 10px;
  background: hsl(var(--primary));
  color: hsl(var(--primary-foreground));
  font-weight: 800;
}

.brand-title {
  font-size: 1.05rem;
  font-weight: 800;
  line-height: 1.2;
}

.brand-subtitle {
  margin-top: 2px;
  color: hsl(var(--muted-foreground));
  font-size: 0.75rem;
}

.search-box {
  position: relative;
  margin-bottom: 16px;
}

.search-input {
  width: 100%;
  border: 1px solid hsl(var(--border));
  border-radius: var(--radius);
  background: hsl(var(--background));
  color: hsl(var(--foreground));
  padding: 8px 12px 8px 34px;
  outline: none;
}

.search-input:focus-visible {
  border-color: hsl(var(--primary));
  box-shadow: 0 0 0 3px hsl(var(--primary) / 15%);
}

.search-icon {
  position: absolute;
  top: 50%;
  left: 10px;
  transform: translateY(-50%);
  color: hsl(var(--muted-foreground));
  pointer-events: none;
}

.nav-section-title {
  margin: 12px 0 8px 4px;
  color: hsl(var(--muted-foreground));
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.nav-list,
.nav-sublist,
.toc-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.nav-list {
  display: grid;
  gap: 4px;
}

.nav-item-btn {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 10px;
  border: 0;
  border-radius: var(--radius);
  background: transparent;
  color: hsl(var(--muted-foreground));
  padding: 10px 12px;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
}

.nav-item-btn:hover,
.nav-item-btn:focus-visible {
  background: hsl(var(--muted));
  color: hsl(var(--foreground));
  outline: none;
}

.nav-item-btn.active {
  background: hsl(var(--primary-light));
  color: hsl(var(--primary));
  font-weight: 700;
}

.nav-item-label {
  min-width: 0;
  flex: 1;
}

.nav-caret {
  font-size: 0.7rem;
  transition: transform 150ms ease;
}

.nav-category.expanded .nav-caret {
  transform: rotate(90deg);
}

.nav-sublist {
  display: none;
  gap: 2px;
  margin: 4px 0 8px 28px;
  border-left: 1px solid hsl(var(--border));
  padding-left: 10px;
}

.nav-category.expanded .nav-sublist {
  display: grid;
}

.nav-subitem {
  display: block;
  overflow-wrap: anywhere;
  border-radius: 6px;
  color: hsl(var(--muted-foreground));
  padding: 6px 8px;
  font-size: 0.78rem;
  line-height: 1.35;
  text-decoration: none;
}

.nav-subitem:hover,
.nav-subitem:focus-visible {
  background: hsl(var(--muted));
  color: hsl(var(--primary));
  outline: none;
}

.nav-subitem.current {
  background: hsl(var(--primary-light));
  color: hsl(var(--primary));
  font-weight: 700;
}

.sidebar-footer {
  margin-top: auto;
  border-top: 1px solid hsl(var(--border));
  padding-top: 16px;
}

.theme-toggle-btn {
  border: 1px solid hsl(var(--border));
  border-radius: var(--radius);
  background: hsl(var(--background));
  color: hsl(var(--foreground));
  padding: 6px 12px;
  cursor: pointer;
}

.main-content {
  min-width: 0;
  max-width: var(--content-max-width);
  margin-right: calc(var(--toc-width) + 48px);
  margin-left: var(--sidebar-width);
  padding: 32px 36px 96px;
}

.page-header {
  margin-bottom: 28px;
  border-bottom: 1px solid hsl(var(--border));
  padding-bottom: 20px;
}

.page-title {
  margin: 0 0 6px;
  font-size: 1.75rem;
  font-weight: 800;
  line-height: 1.3;
}

.page-subtitle {
  margin: 0;
  color: hsl(var(--muted-foreground));
}

.toc {
  position: fixed;
  top: 24px;
  right: 24px;
  z-index: 20;
  width: var(--toc-width);
  max-height: calc(100vh - 48px);
  overflow-y: auto;
  border: 1px solid hsl(var(--border));
  border-radius: var(--radius);
  background: hsl(var(--card) / 95%);
  padding: 16px;
  box-shadow: var(--shadow);
  backdrop-filter: blur(12px);
}

.toc-list {
  display: grid;
  gap: 4px;
}

.toc-link {
  display: block;
  overflow: hidden;
  border-radius: 6px;
  color: hsl(var(--muted-foreground));
  padding: 5px 8px;
  font-size: 0.8rem;
  line-height: 1.35;
  text-decoration: none;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.toc-link:hover,
.toc-link.active {
  background: hsl(var(--muted));
  color: hsl(var(--primary));
}

.document-card {
  min-width: 0;
  margin-bottom: 32px;
  border: 1px solid hsl(var(--border));
  border-radius: calc(var(--radius) + 2px);
  background: hsl(var(--card));
  padding: 28px 32px;
  box-shadow: var(--shadow);
}

.document-body {
  min-width: 0;
  overflow-wrap: break-word;
  font-size: 0.95rem;
  line-height: 1.7;
}

.document-body h2 {
  margin: 24px 0 12px;
  border-bottom: 1px dashed hsl(var(--border));
  padding-bottom: 6px;
  font-size: 1.15rem;
  scroll-margin-top: 24px;
}

.callout-box {
  margin: 16px 0;
  border-left: 4px solid hsl(var(--primary));
  border-radius: 0 var(--radius) var(--radius) 0;
  background: hsl(var(--primary-light) / 50%);
  padding: 14px 18px;
}

.table-wrapper {
  max-width: 100%;
  overflow-x: auto;
  margin: 16px 0;
  border: 1px solid hsl(var(--border));
  border-radius: var(--radius);
}

.summary-table {
  width: 100%;
  min-width: 900px;
  border-collapse: collapse;
}

.summary-table th,
.summary-table td {
  border-bottom: 1px solid hsl(var(--border));
  padding: 10px 14px;
  text-align: left;
  vertical-align: top;
}

.summary-table th {
  background: hsl(var(--muted));
  font-weight: 700;
}

.code-container {
  max-width: 100%;
  overflow: hidden;
  margin: 16px 0;
  border: 1px solid hsl(var(--border));
  border-radius: var(--radius);
  background: #1e293b;
}

.code-block-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #0f172a;
  color: #94a3b8;
  padding: 6px 14px;
  font-family: monospace;
  font-size: 0.75rem;
}

.copy-btn {
  border: 1px solid #334155;
  border-radius: 4px;
  background: transparent;
  color: #cbd5e1;
  padding: 2px 8px;
  cursor: pointer;
}

.copy-btn:hover,
.copy-btn:focus-visible {
  background: #334155;
  color: #fff;
  outline: none;
}

.code-block {
  overflow-x: auto;
  margin: 0;
  color: #e2e8f0;
  padding: 16px;
  font-size: 0.85rem;
  line-height: 1.5;
}

.tok-comment {
  color: #94a3b8;
  font-style: italic;
}

.tok-keyword {
  color: #c084fc;
  font-weight: 600;
}

.tok-string {
  color: #86efac;
}

.tok-number {
  color: #fbbf24;
}

.tok-literal {
  color: #fb7185;
}

.tok-variable {
  color: #67e8f9;
}

.tok-function {
  color: #60a5fa;
}

.tok-type {
  color: #22d3ee;
}

.tok-attribute {
  color: #f9a8d4;
}

@media (max-width: 1280px) {
  .toc {
    display: none;
  }

  .main-content {
    margin-right: 0;
  }
}

@media (max-width: 850px) {
  .sidebar {
    position: static;
    width: 100%;
    border-right: 0;
    border-bottom: 1px solid hsl(var(--border));
  }

  .main-content {
    max-width: none;
    margin: 0;
    padding: 20px;
  }

  .document-card {
    padding: 20px;
  }
}
```

### CSS適用時の注意

- 実装側のクラス名が異なる場合は、基準CSSかHTMLテンプレートのどちらかへ統一する。
- ページ単位のインラインスタイルは原則禁止する。
- 色の変更はデザイントークンで行う。
- サイドバーを `position: fixed` にする場合、本文へ同じ幅の左マージンを確保する。
- 固定サイドバーとCSS Gridの列予約を同時に行わない。本文幅が二重に減少するためである。
- 固定TOCを表示する場合、その幅と余白を本文の右マージンに確保する。

## 13. 共通JavaScript

最低限、テーマ切替、コードコピー、インデックスのカテゴリ初期化を提供する。

```javascript
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  updateThemeButton();
}

function updateThemeButton() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

  document.querySelectorAll('.theme-toggle-btn').forEach((button) => {
    button.textContent = isDark ? '☀️ ライトモード' : '🌙 ダークモード';
  });
}

function copyCode(button) {
  const code = button.closest('.code-container').querySelector('code').textContent;

  navigator.clipboard.writeText(code).then(() => {
    const original = button.textContent;
    button.textContent = 'コピー完了';
    window.setTimeout(() => {
      button.textContent = original;
    }, 1500);
  });
}

(function initializeTheme() {
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  document.documentElement.setAttribute('data-theme', saved || (prefersDark ? 'dark' : 'light'));
})();
```

### JavaScriptのルール

- 初期化は複数回実行されても状態が壊れないようにする。
- クエリパラメータは許可されたカテゴリIDとの一致を確認する。
- `innerHTML` へ未加工の文書データを渡さない。
- テーマは `data-theme` と `localStorage` で管理する。
- 主要機能はJavaScript無効時でも通常リンクで移動できるようにする。
- Clipboard API失敗時に必要ならフォールバック表示を提供する。

## 14. アクセシビリティ

- 文書言語を `html[lang]` へ設定する。
- サイドバーとTOCへ識別可能な `aria-label` を付与する。
- 現在ページへ `aria-current="page"` を設定する。
- 展開状態へ `aria-expanded` を設定する。
- ボタンとリンクはキーボードで操作可能にする。
- `:focus-visible` のフォーカス表示を消さない。
- 色だけで選択状態やステータスを表現しない。
- 見出しレベルを飛ばさず、ページごとに論理的な順序を維持する。
- コントラストはWCAG 2.1 AAを目安に確認する。

## 15. セキュリティ

- 入力文字列をHTML、属性、URLの各文脈に応じてエスケープする。
- コードブロック内の `</script>` やHTMLタグを実行可能な形で出力しない。
- URLは相対パスまたは明示的に許可したスキームだけを出力する。
- `javascript:` URLを拒否する。
- 外部ライブラリを使う場合はバージョン固定とライセンス確認を行う。
- 自己完結型HTMLでは、外部CDNなしでも本文とナビゲーションを利用可能にする。
- ユーザー入力から任意のファイルパスを組み立てない。

## 16. レスポンシブ検証基準

最低限、次の幅で確認する。

| 幅     | 確認内容                                   |
| ------ | ------------------------------------------ |
| 1440px | サイドバー、本文、右上TOCが重ならない      |
| 1210px | TOC非表示後に本文が十分な幅を持つ          |
| 850px  | ブレークポイント境界で横スクロールが出ない |
| 390px  | サイドバーと本文が1カラムで読める          |

すべての幅で次を満たす。

- ページ全体に不要な横スクロールがない
- 文書タイトルが1文字幅まで圧縮されない
- サイドメニューのタイトルを判別できる
- 表は表コンテナ内で横スクロールできる
- コードはコードコンテナ内で横スクロールできる
- 固定要素が本文を覆わない

## 17. 生成後の静的検証

生成スクリプトの終了後に、少なくとも次を自動確認する。

1. 出力ファイル件数がメタデータ件数と一致する。
2. インデックスが1件だけ存在する。
3. 旧配置や重複HTMLが残っていない。
4. すべての相対リンク先が存在する。
5. すべてのページ内アンカーが存在する。
6. すべてのページに1階層目カテゴリが出力されている。
7. 単体ページに `aria-current="page"` が1件だけ存在する。
8. コードブロックに `data-highlighted="true"` が付与されている。
9. 危険な未エスケープ文字列が混入していない。
10. Pythonなど生成スクリプト自体の構文検証が成功する。

## 18. 生成後のブラウザ検証

1. インデックスの既定カテゴリが表示される。
2. 1階層目カテゴリを選ぶと、該当本文と2階層目だけが展開される。
3. 2階層目タイトルから単体ページへ移動できる。
4. 単体ページで現在カテゴリが展開される。
5. 単体ページで現在タイトルが強調される。
6. 単体ページの1階層目から、インデックスの該当カテゴリへ戻れる。
7. 検索、TOC、テーマ切替、コードコピーが動作する。
8. コードのコメント、キーワード、文字列などが異なる色で表示される。
9. PCとモバイルでページ全体の横オーバーフローがない。
10. ブラウザコンソールにJavaScriptエラーがない。

## 19. 他プロジェクトへの導入手順

1. この `rule.md` を対象プロジェクトへコピーする。
2. ソース、出力、生成スクリプトのパスを決める。
3. `PROJECT`、`CATEGORIES`、`DOCUMENT_METADATA` を定義する。
4. 基準CSSを生成スクリプトの共通CSSへ取り込む。
5. 共通HTML構造と2階層ナビゲーション生成関数を実装する。
6. Markdown変換とコードハイライトを実装する。
7. インデックスと単体ページを同一出力フォルダへ生成する。
8. 静的検証を自動化する。
9. 指定ビューポートでブラウザ検証する。
10. プロジェクト固有の追加ルールを末尾の適用設定へ記載する。

## 20. プロジェクト固有の適用設定

この章だけを各プロジェクトで変更する。1～19章は共通ルールとして維持する。

```yaml
project:
  name: Example Project
  short_name: EP
  document_type: ADR
  source_dir: docs/source
  output_dir: docs/html
  index_filename: index.html
  generator: scripts/build_document_html.py

navigation:
  default_category: summary
  summary_contains_all_documents: true

responsive:
  hide_toc_at: 1280px
  single_column_at: 850px

highlight:
  self_contained: true
  fallback_language: text
```

### このリポジトリでの適用値

```yaml
project:
  name: SmartRetail Pro
  short_name: SR
  document_type: ADR
  source_dir: _docs/adr
  output_dir: _docs/adr/html
  index_filename: adr_index.html
  generator: scripts/build_adr_html.py
```

## 21. HTML シーケンス図 (Mermaid) CSS / UI 標準仕様

HTML ドキュメント内に Mermaid.js によるシーケンス図を掲載する際は、可読性・操作性向上のため以下の CSS/UI 標準仕様を適用する：

1. **基本構造**:
   - シーケンス図は `<div class="mermaid-box">` で囲み、内部先頭に浮遊オーバーレイツールバー `<div class="mermaid-floating-toolbar" onclick="event.stopPropagation()">` を配置する。
2. **ディスプレイ画面中央配置 (Display Centering)**:
   - コンテナ (`.mermaid-box`) は `margin: 24px auto; display: flex; flex-direction: column; align-items: center; justify-content: center;` によりカード中央へ均等配置する。
   - SVG 内要素 (`.mermaid svg`) は `margin: 0 auto !important; display: block !important;` を指定し、画面表示領域の中心軸に揃える。
3. **浮遊操作ツールバー (Floating Glassmorphism Toolbar)**:
   - `position: absolute; top: 10px; right: 12px; z-index: 20;`
   - すりガラス背景: `background: rgba(255, 255, 255, 0.88); backdrop-filter: blur(10px);`（ダークモード: `rgba(24, 24, 37, 0.88)`）。
   - 内部に `➕ 拡大`, `➖ 縮小`, `🔄 100%`, `倍率表示(100%)` ボタンを配置し、`onclick="event.stopPropagation()"` でモーダル発動を防止する。
4. **左側見切れ（切れ）防止と拡大仕様**:
   - ホバー時 (`scale(1.65)`) および 100% 超過ズーム時 (`scale > 1.0`) は `transform-origin: left top;` に固定する。
   - 200% 以上へ拡大した際も左端が見切れるのを完全に防ぎ、すべて右方向・下方向へ伸ばして標準ブラウザスクロールで閲覧可能にする。
5. **クリック全画面拡大モーダル**:
   - 図面クリック時に全画面モーダル `<div class="mermaid-modal">` を展開し、`inset: 0; z-index: 10000; backdrop-filter: blur(8px);` で画面中央へ拡大表示する。
