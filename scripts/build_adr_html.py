import os
import re
import glob
import html

# Metadata definition for all ADRs
ADR_METADATA = {
    "ADR-000-adr-governance.md": {
        "id": "ADR-000",
        "title": "ADRライフサイクル運用",
        "category": "governance",
        "category_name": "ガバナンス・全体設計",
        "category_icon": "🏛️",
        "status": "Accepted",
        "date": "2026-07-10",
        "summary": "ADRのステータス定義（Proposed, Accepted, Superseded, Deprecated）と改訂履歴・同期ルールの策定"
    },
    "ADR-001-app-router-directory.md": {
        "id": "ADR-001",
        "title": "App Router ディレクトリ構造とルートグループ設計",
        "category": "governance",
        "category_name": "ガバナンス・全体設計",
        "category_icon": "🏛️",
        "status": "Accepted",
        "date": "2026-07-10",
        "summary": "[locale] セグメント配下の (auth) と (dashboard) ルートグループによる認証分離と関心事分離"
    },
    "ADR-002-jwt-authentication.md": {
        "id": "ADR-002",
        "title": "JWT + Cookie 認証フローおよびセッション管理",
        "category": "security",
        "category_name": "認証・セキュリティ",
        "category_icon": "🔒",
        "status": "Accepted",
        "date": "2026-07-10",
        "summary": "httpOnly Cookie によるトークン保持、Server/Client 連携での自動リフレッシュおよびセキュリティ強化"
    },
    "ADR-003-server-client-boundary.md": {
        "id": "ADR-003",
        "title": "Server Component と Client Component の境界設計",
        "category": "components",
        "category_name": "コンポーネント・状態管理",
        "category_icon": "🧩",
        "status": "Accepted",
        "date": "2026-07-10",
        "summary": "ページ（page.tsx）を原則 Server Component とし、インタラクティブ部分のみ Client Component へ分離"
    },
    "ADR-004-ui-library.md": {
        "id": "ADR-004",
        "title": "UIコンポーネントライブラリの選定方針",
        "category": "components",
        "category_name": "コンポーネント・状態管理",
        "category_icon": "🧩",
        "status": "Accepted",
        "date": "2026-07-10",
        "summary": "shadcn/ui (Radix UI + Lucide) + Tailwind CSS v4 の採用とデザインシステムの構築"
    },
    "ADR-005-stomp-realtime.md": {
        "id": "ADR-005",
        "title": "STOMP over WebSocket リアルタイム通信",
        "category": "realtime",
        "category_name": "通信・多言語・契約",
        "category_icon": "⚡",
        "status": "Accepted",
        "date": "2026-07-10",
        "summary": "短寿命チケット方式による認証付き WebSocket (STOMP) 通信とリアルタイムアラート通知"
    },
    "ADR-006-app-folder-structure.md": {
        "id": "ADR-006",
        "title": "Feature-based Horizontal Slice / Vertical Slice 構成",
        "category": "governance",
        "category_name": "ガバナンス・全体設計",
        "category_icon": "🏛️",
        "status": "Accepted",
        "date": "2026-07-10",
        "summary": "機能単位（features/）のモジュールカプセル化とドメイン毎のコロケーション設計"
    },
    "ADR-007-state-management.md": {
        "id": "ADR-007",
        "title": "クライアント状態管理とサーバー状態管理の分離方針",
        "category": "components",
        "category_name": "コンポーネント・状態管理",
        "category_icon": "🧩",
        "status": "Accepted",
        "date": "2026-07-10",
        "summary": "サーバー状態は TanStack Query v5、UIグローバル状態は Zustand v5 に明確分離"
    },
    "ADR-008-e2e-testing.md": {
        "id": "ADR-008",
        "title": "Playwright + Standalone Mock Server による E2E テスト戦略",
        "category": "testing",
        "category_name": "テスト・インフラ",
        "category_icon": "🧪",
        "status": "Accepted",
        "date": "2026-07-10",
        "summary": "MSW Standalone Mock Server と Playwright による全機能の決定論的 E2E 検証・VRT・a11y"
    },
    "ADR-009-i18n-routing.md": {
        "id": "ADR-009",
        "title": "next-intl による多言語対応ルーティング",
        "category": "realtime",
        "category_name": "通信・多言語・契約",
        "category_icon": "⚡",
        "status": "Accepted",
        "date": "2026-07-10",
        "summary": "next-intl による ja/en 対応、localePrefix: 'as-needed' とミドルウェア自動振り分け"
    },
    "ADR-010-authenticated-fetch-cache.md": {
        "id": "ADR-010",
        "title": "バックエンド認証付き fetch のキャッシュ方針",
        "category": "security",
        "category_name": "認証・セキュリティ",
        "category_icon": "🔒",
        "status": "Accepted",
        "date": "2026-07-10",
        "summary": "fetchFromBackend() のデフォルト cache: 'no-store' によるユーザーデータ鮮度保証と安全なキャッシュ"
    },
    "ADR-011-frontend-authorization.md": {
        "id": "ADR-011",
        "title": "フロントエンド認可境界",
        "category": "security",
        "category_name": "認証・セキュリティ",
        "category_icon": "🔒",
        "status": "Accepted",
        "date": "2026-07-14",
        "summary": "canManageSystem() による Server Guard (/system) と UI導線制御による権限露出抑制"
    },
    "ADR-012-container-deployment.md": {
        "id": "ADR-012",
        "title": "コンテナデプロイとスケール方針",
        "category": "testing",
        "category_name": "テスト・インフラ",
        "category_icon": "🧪",
        "status": "Accepted",
        "date": "2026-07-19",
        "summary": "Next.js standalone ビルド、liveness/readiness 分離Probe、REDIS 水平スケール制御"
    },
    "ADR-013-api-contract-validation.md": {
        "id": "ADR-013",
        "title": "API契約の正本とランタイム検証",
        "category": "realtime",
        "category_name": "通信・多言語・契約",
        "category_icon": "⚡",
        "status": "Accepted",
        "date": "2026-07-19",
        "summary": "Zod スキーマを正本とする API 境界でのランタイム検証と Sentry エラー監視連携"
    }
}

CATEGORIES = [
    {
        "id": "summary",
        "name": "サマリー & マトリクス",
        "icon": "📊",
        "description": "全ADRの決定要約・ステータス・一覧マトリクス"
    },
    {
        "id": "governance",
        "name": "ガバナンス・全体設計",
        "icon": "🏛️",
        "description": "ADRルール・App Router構造・Vertical Slice設計"
    },
    {
        "id": "security",
        "name": "認証・セキュリティ",
        "icon": "🔒",
        "description": "JWT/Cookie認証・fetchキャッシュ制御・フロントエンド認可"
    },
    {
        "id": "components",
        "name": "コンポーネント・状態管理",
        "icon": "🧩",
        "description": "Server/Client境界・shadcn UI選定・TanStack/Zustand状態管理"
    },
    {
        "id": "realtime",
        "name": "通信・多言語・契約",
        "icon": "⚡",
        "description": "STOMP over WebSocket・next-intl i18n・Zod API契約検証"
    },
    {
        "id": "testing",
        "name": "テスト・インフラ",
        "icon": "🧪",
        "description": "Playwright/MSW E2Eテスト・Docker standaloneデプロイ"
    }
]

SCRIPT_KEYWORDS = {
    'as', 'async', 'await', 'break', 'case', 'catch', 'class', 'const',
    'continue', 'default', 'delete', 'do', 'else', 'enum', 'export',
    'extends', 'finally', 'for', 'from', 'function', 'get', 'if', 'implements',
    'import', 'in', 'instanceof', 'interface', 'keyof', 'let', 'new', 'of',
    'private', 'protected', 'public', 'readonly', 'return', 'set', 'static',
    'switch', 'throw', 'try', 'type', 'typeof', 'var', 'void', 'while', 'with',
    'yield'
}

BASH_KEYWORDS = {
    'case', 'do', 'done', 'elif', 'else', 'esac', 'export', 'fi', 'for',
    'function', 'if', 'in', 'local', 'readonly', 'then', 'until', 'while'
}

LITERALS = {'false', 'null', 'true', 'undefined'}


def highlight_code(code, language):
    """Return self-contained syntax-highlighted HTML without external assets."""
    normalized = language.lower()
    if normalized in {'text', 'txt', 'plain', 'plaintext'}:
        return html.escape(code)

    is_bash = normalized in {'bash', 'sh', 'shell', 'zsh'}
    keywords = BASH_KEYWORDS if is_bash else SCRIPT_KEYWORDS
    comment_pattern = r'#[^\n]*' if is_bash else r'/\*.*?\*/|//[^\n]*'
    token_pattern = re.compile(
        rf'(?P<comment>{comment_pattern})'
        r'|(?P<string>`(?:\\.|[^`])*`|"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\')'
        r'|(?P<number>\b(?:0x[\da-fA-F]+|\d+(?:\.\d+)?)\b)'
        r'|(?P<variable>\$[A-Za-z_][A-Za-z0-9_]*)'
        r'|(?P<word>\b[A-Za-z_$][A-Za-z0-9_$]*\b)',
        flags=re.DOTALL
    )

    highlighted = []
    cursor = 0
    for match in token_pattern.finditer(code):
        highlighted.append(html.escape(code[cursor:match.start()]))
        value = match.group(0)
        token_type = match.lastgroup
        if token_type == 'word':
            if value in keywords:
                token_type = 'keyword'
            elif value in LITERALS:
                token_type = 'literal'
            else:
                highlighted.append(html.escape(value))
                cursor = match.end()
                continue
        highlighted.append(f'<span class="tok-{token_type}">{html.escape(value)}</span>')
        cursor = match.end()

    highlighted.append(html.escape(code[cursor:]))
    return ''.join(highlighted)

def markdown_to_html(text, adr_id=""):
    # Preserve code blocks
    code_blocks = []
    def replace_code_block(m):
        lang = m.group(1).strip() if m.group(1) else 'text'
        code = m.group(2)
        idx = len(code_blocks)
        code_blocks.append((lang, code))
        return f"___CODE_BLOCK_{idx}___"

    text = re.sub(r'```(\w*)\n(.*?)```', replace_code_block, text, flags=re.DOTALL)

    lines = text.split('\n')
    out = []
    in_table = False
    table_headers = []
    table_rows = []
    in_list = False
    list_type = None

    def close_table():
        nonlocal in_table, table_headers, table_rows
        if not in_table: return ''
        h_html = ''.join([f'<th>{h}</th>' for h in table_headers])
        r_html = ''
        for row in table_rows:
            r_html += '<tr>' + ''.join([f'<td>{c}</td>' for c in row]) + '</tr>'
        in_table = False
        table_headers = []
        table_rows = []
        return f'<div class="table-wrapper"><table class="summary-table"><thead><tr>{h_html}</tr></thead><tbody>{r_html}</tbody></table></div>'

    def close_list():
        nonlocal in_list, list_type
        if not in_list: return ''
        tag = list_type
        in_list = False
        list_type = None
        return f'</{tag}>'

    def inline_fmt(s):
        s = html.escape(s)
        # bold
        s = re.sub(r'\*\*(.*?)\*\*', r'<strong>\1</strong>', s)
        # inline code
        s = re.sub(r'`(.*?)`', r'<code>\1</code>', s)
        return s

    for line in lines:
        sline = line.strip()

        # Markdown Table
        if sline.startswith('|') and sline.endswith('|'):
            cells = [c.strip() for c in sline[1:-1].split('|')]
            if all(set(c).issubset({'-', ':', ' '}) for c in cells):
                continue  # separator
            if not in_table:
                if in_list: out.append(close_list())
                in_table = True
                table_headers = [inline_fmt(c) for c in cells]
                table_rows = []
            else:
                table_rows.append([inline_fmt(c) for c in cells])
            continue
        else:
            if in_table:
                out.append(close_table())

        if not sline:
            if in_list: out.append(close_list())
            continue

        # Headers
        if sline.startswith('#'):
            if in_list: out.append(close_list())
            level = len(sline.split()[0])
            htext = sline[level:].strip()
            # Clean ID
            clean_id = f"{adr_id}-{re.sub(r'[^a-zA-Z0-9\u3040-\u30ff\u4e00-\u9faf\-]', '', htext).lower()}"
            
            # Special styling for Decision (決定) / Status (ステータス) / Context (背景)
            extra_class = ""
            if "決定" in htext:
                extra_class = " section-decision-title"
            elif "ステータス" in htext:
                extra_class = " section-status-title"
            
            out.append(f'<h{level} id="{clean_id}" class="adr-heading{extra_class}">{inline_fmt(htext)}</h{level}>')
            continue

        # Blockquote / Callouts
        if sline.startswith('> '):
            if in_list: out.append(close_list())
            content = inline_fmt(sline[2:])
            out.append(f'<blockquote class="callout-box"><p>{content}</p></blockquote>')
            continue

        # Lists
        if sline.startswith('- ') or sline.startswith('* '):
            if not in_list or list_type != 'ul':
                if in_list: out.append(close_list())
                in_list = True
                list_type = 'ul'
                out.append('<ul class="adr-list">')
            out.append(f'<li>{inline_fmt(sline[2:])}</li>')
            continue
        elif re.match(r'^\d+\.\s', sline):
            if not in_list or list_type != 'ol':
                if in_list: out.append(close_list())
                in_list = True
                list_type = 'ol'
                out.append('<ol class="adr-list">')
            content = re.sub(r'^\d+\.\s', '', sline)
            out.append(f'<li>{inline_fmt(content)}</li>')
            continue
        else:
            if in_list: out.append(close_list())

        # Normal Paragraph
        out.append(f'<p>{inline_fmt(sline)}</p>')

    if in_table: out.append(close_table())
    if in_list: out.append(close_list())

    res = '\n'.join(out)

    # Restore code blocks with syntax block styling
    for idx, (lang, code) in enumerate(code_blocks):
        highlighted_code = highlight_code(code, lang)
        lang_display = lang if lang else "text"
        block_html = f'''<div class="code-container">
<div class="code-block-header">
  <span class="code-lang-tag">{lang_display}</span>
  <button class="copy-btn" onclick="copyCode(this)">コピー</button>
</div>
<pre class="code-block language-{lang_display}"><code data-highlighted="true">{highlighted_code}</code></pre>
</div>'''
        res = res.replace(f"___CODE_BLOCK_{idx}___", block_html)

    return res

COMMON_CSS = '''
:root {
  --background: 210 20% 98%;
  --foreground: 222 47% 11%;
  --card: 0 0% 100%;
  --card-foreground: 222 47% 11%;
  --primary: 175 100% 29%; /* Teal #00897b */
  --primary-light: 175 60% 94%;
  --primary-foreground: 0 0% 100%;
  --secondary: 220 14% 96%;
  --secondary-foreground: 222 47% 11%;
  --muted: 220 14% 96%;
  --muted-foreground: 215 16% 45%;
  --accent: 175 80% 40%;
  --border: 220 13% 90%;
  --ring: 175 100% 29%;
  --radius: 0.6rem;
  --sidebar-width: 290px;
  --toc-width: 240px;
  --shadow: 0 4px 20px -2px rgba(0,0,0,0.05), 0 2px 6px -1px rgba(0,0,0,0.03);
}

[data-theme='dark'] {
  --background: 224 71% 4%;
  --foreground: 213 31% 91%;
  --card: 222 47% 9%;
  --card-foreground: 213 31% 91%;
  --primary: 175 75% 42%;
  --primary-light: 175 30% 15%;
  --primary-foreground: 222 47% 11%;
  --secondary: 215 28% 15%;
  --secondary-foreground: 213 31% 91%;
  --muted: 215 28% 15%;
  --muted-foreground: 215 20% 65%;
  --border: 215 28% 18%;
  --ring: 175 75% 42%;
  --shadow: 0 10px 30px rgba(0,0,0,0.3);
}

*, *::before, *::after {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  background: hsl(var(--background));
  color: hsl(var(--foreground));
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Hiragino Sans", "Noto Sans JP", sans-serif;
  font-size: 15px;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}

code, pre, .mono {
  font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
}

/* Header & Layout */
.app-layout {
  min-height: 100vh;
}

/* Sidebar (Left Menu - 1 Level Categories) */
.sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 30;
  width: var(--sidebar-width);
  border-right: 1px solid hsl(var(--border));
  background: hsl(var(--card));
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.brand-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid hsl(var(--border));
  margin-bottom: 16px;
}

.brand-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, hsl(var(--primary)), #005b52);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 1.1rem;
  box-shadow: 0 2px 8px rgba(0,137,123,0.3);
}

.brand-title {
  font-weight: 800;
  font-size: 1.05rem;
  line-height: 1.2;
  letter-spacing: -0.01em;
}

.brand-subtitle {
  font-size: 0.75rem;
  color: hsl(var(--muted-foreground));
  margin-top: 2px;
}

.search-box {
  margin-bottom: 16px;
  position: relative;
}

.search-input {
  width: 100%;
  padding: 8px 12px 8px 34px;
  border-radius: var(--radius);
  border: 1px solid hsl(var(--border));
  background: hsl(var(--background));
  color: hsl(var(--foreground));
  font-size: 0.85rem;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.search-input:focus {
  border-color: hsl(var(--primary));
  box-shadow: 0 0 0 3px hsl(var(--primary) / 0.15);
}

.search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: hsl(var(--muted-foreground));
  font-size: 0.9rem;
  pointer-events: none;
}

.nav-section-title {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: hsl(var(--muted-foreground));
  margin: 12px 0 8px 4px;
}

.nav-list {
  display: grid;
  gap: 4px;
  padding: 0;
  margin: 0;
  list-style: none;
}

.nav-item-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border-radius: var(--radius);
  border: none;
  background: transparent;
  color: hsl(var(--muted-foreground));
  font-size: 0.875rem;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: all 0.15s ease;
  text-decoration: none;
}

.nav-item-label {
  flex: 1;
  min-width: 0;
}

.nav-caret {
  font-size: 0.7rem;
  transition: transform 0.15s ease;
}

.nav-category.expanded .nav-caret {
  transform: rotate(90deg);
}

.nav-item-btn:hover {
  background: hsl(var(--muted));
  color: hsl(var(--foreground));
}

.nav-item-btn.active {
  background: hsl(var(--primary-light));
  color: hsl(var(--primary));
  font-weight: 700;
}

[data-theme='dark'] .nav-item-btn.active {
  background: hsl(var(--primary-light));
  color: hsl(var(--primary));
}

.nav-item-icon {
  font-size: 1.1rem;
  line-height: 1;
}

.nav-sublist {
  display: none;
  gap: 2px;
  margin: 4px 0 8px 28px;
  padding: 0 0 0 10px;
  border-left: 1px solid hsl(var(--border));
  list-style: none;
}

.nav-category.expanded .nav-sublist {
  display: grid;
}

.nav-subitem {
  display: block;
  padding: 6px 8px;
  border-radius: 6px;
  color: hsl(var(--muted-foreground));
  font-size: 0.78rem;
  line-height: 1.35;
  text-decoration: none;
  overflow-wrap: anywhere;
  transition: background 0.15s ease, color 0.15s ease;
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
  padding-top: 16px;
  border-top: 1px solid hsl(var(--border));
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.theme-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: var(--radius);
  border: 1px solid hsl(var(--border));
  background: hsl(var(--background));
  color: hsl(var(--foreground));
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.theme-toggle-btn:hover {
  background: hsl(var(--muted));
}

/* Main Content Area */
.main-content {
  margin-left: var(--sidebar-width);
  margin-right: calc(var(--toc-width) + 48px);
  padding: 32px 36px 96px;
  min-width: 0;
}

.page-header {
  margin-bottom: 28px;
  padding-bottom: 20px;
  border-bottom: 1px solid hsl(var(--border));
}

.page-title {
  font-size: 1.75rem;
  font-weight: 800;
  margin: 0 0 6px 0;
  letter-spacing: -0.02em;
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-subtitle {
  color: hsl(var(--muted-foreground));
  font-size: 0.95rem;
  margin: 0;
}

/* Top Right Fixed TOC */
.toc {
  position: fixed;
  top: 24px;
  right: 24px;
  z-index: 20;
  width: var(--toc-width);
  max-height: calc(100vh - 48px);
  border: 1px solid hsl(var(--border));
  border-radius: var(--radius);
  background: hsl(var(--card) / 0.95);
  padding: 16px;
  overflow-y: auto;
  backdrop-filter: blur(12px);
  box-shadow: var(--shadow);
}

.toc-title {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: hsl(var(--muted-foreground));
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.toc-list {
  display: grid;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.toc-link {
  display: block;
  padding: 5px 8px;
  border-radius: 6px;
  color: hsl(var(--muted-foreground));
  font-size: 0.8rem;
  line-height: 1.35;
  text-decoration: none;
  transition: all 0.15s;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.toc-link:hover, .toc-link.active {
  background: hsl(var(--muted));
  color: hsl(var(--primary));
  font-weight: 600;
}

/* ADR Cards */
.adr-card {
  background: hsl(var(--card));
  border: 1px solid hsl(var(--border));
  border-radius: calc(var(--radius) + 2px);
  box-shadow: var(--shadow);
  padding: 28px 32px;
  margin-bottom: 32px;
  scroll-margin-top: 24px;
  transition: border-color 0.2s;
}

.adr-card:hover {
  border-color: hsl(var(--primary) / 0.4);
}

.adr-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 18px;
  border-bottom: 1px solid hsl(var(--border));
  margin-bottom: 20px;
}

.adr-id-title {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.adr-id-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: monospace;
  font-size: 0.8rem;
  font-weight: 700;
  color: hsl(var(--primary));
  background: hsl(var(--primary-light));
  padding: 3px 10px;
  border-radius: 999px;
  width: fit-content;
}

.adr-title {
  font-size: 1.35rem;
  font-weight: 800;
  margin: 0;
  line-height: 1.3;
}

.adr-status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 700;
  line-height: 1;
}

.adr-status-badge.accepted {
  background: #e5f6ed;
  color: #087443;
  border: 1px solid #b7ebcf;
}

[data-theme='dark'] .adr-status-badge.accepted {
  background: rgba(8, 116, 67, 0.25);
  color: #5cdb95;
  border-color: rgba(8, 116, 67, 0.4);
}

.adr-body {
  font-size: 0.95rem;
  line-height: 1.7;
  min-width: 0;
  overflow-wrap: break-word;
}

.adr-body h2 {
  font-size: 1.15rem;
  font-weight: 700;
  margin: 24px 0 12px 0;
  padding-bottom: 6px;
  border-bottom: 1px dashed hsl(var(--border));
  color: hsl(var(--foreground));

  scroll-margin-top: 24px;
}

.adr-body h2.section-decision-title {
  color: hsl(var(--primary));
  border-bottom: 2px solid hsl(var(--primary));
}

.adr-body h3 {
  font-size: 1rem;
  font-weight: 700;
  margin: 18px 0 8px 0;
}

.callout-box {
  margin: 16px 0;
  padding: 14px 18px;
  background: hsl(var(--primary-light) / 0.5);
  border-left: 4px solid hsl(var(--primary));
  border-radius: 0 var(--radius) var(--radius) 0;
  font-size: 0.93rem;
}

.callout-box p {
  margin: 0;
}

/* Tables */
.table-wrapper {
  overflow-x: auto;
  margin: 16px 0;
  border-radius: var(--radius);
  border: 1px solid hsl(var(--border));
}

.summary-table {
  width: 100%;
  min-width: 900px;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.summary-table th, .summary-table td {
  padding: 10px 14px;
  text-align: left;
  border-bottom: 1px solid hsl(var(--border));
}

.summary-table th {
  background: hsl(var(--muted));
  font-weight: 700;
  color: hsl(var(--foreground));
}

.summary-table tr:last-child td {
  border-bottom: 0;
}

/* Code Blocks */
.code-container {
  margin: 16px 0;
  border-radius: var(--radius);
  overflow: hidden;
  border: 1px solid hsl(var(--border));
  background: #1e293b;
}

.code-block-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 14px;
  background: #0f172a;
  color: #94a3b8;
  font-size: 0.75rem;
  font-family: monospace;
}

.copy-btn {
  background: transparent;
  border: 1px solid #334155;
  color: #cbd5e1;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.7rem;
  cursor: pointer;
  transition: all 0.2s;
}

.copy-btn:hover {
  background: #334155;
  color: #fff;
}

.code-block {
  margin: 0;
  padding: 16px;
  overflow-x: auto;
  color: #e2e8f0;
  font-size: 0.85rem;
  line-height: 1.5;
}

.tok-comment { color: #94a3b8; font-style: italic; }
.tok-keyword { color: #c084fc; font-weight: 600; }
.tok-string { color: #86efac; }
.tok-number { color: #fbbf24; }
.tok-literal { color: #fb7185; }
.tok-variable { color: #67e8f9; }

/* Summary Grid Cards */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-bottom: 28px;
}

.metric-card {
  background: hsl(var(--card));
  border: 1px solid hsl(var(--border));
  border-radius: var(--radius);
  padding: 18px 20px;
  box-shadow: var(--shadow);
  display: flex;
  align-items: center;
  gap: 16px;
}

.metric-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: hsl(var(--primary-light));
  color: hsl(var(--primary));
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
}

.metric-val {
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1.1;
}

.metric-label {
  font-size: 0.8rem;
  color: hsl(var(--muted-foreground));
  margin-top: 2px;
}

.standalone-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: hsl(var(--primary));
  text-decoration: none;
  font-size: 0.83rem;
  font-weight: 600;
  margin-top: 12px;
}

.standalone-link:hover {
  text-decoration: underline;
}

/* Responsive */
@media (max-width: 1280px) {
  .toc { display: none; }
  .main-content { margin-right: 0; }
}

@media (max-width: 850px) {
  .sidebar {
    position: static;
    width: 100%;
    border-right: none;
    border-bottom: 1px solid hsl(var(--border));
  }
  .main-content { margin: 0; padding: 20px; }
  .adr-header { flex-direction: column; }
  .adr-header > :last-child { text-align: left !important; }
}
'''

COMMON_JS = '''
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  updateThemeBtnText();
}

function updateThemeBtnText() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const btns = document.querySelectorAll('.theme-toggle-btn');
  btns.forEach(btn => {
    btn.innerHTML = isDark ? '☀️ ライトモード' : '🌙 ダークモード';
  });
}

function copyCode(btn) {
  const pre = btn.parentElement.nextElementSibling;
  const code = pre.textContent;
  navigator.clipboard.writeText(code).then(() => {
    const orig = btn.innerText;
    btn.innerText = 'コピー完了!';
    setTimeout(() => { btn.innerText = orig; }, 1500);
  });
}

// Initial theme setup
(function() {
  const saved = localStorage.getItem('theme');
  if (saved) {
    document.documentElement.setAttribute('data-theme', saved);
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
'''


def build_category_navigation_html(active_category, current_html=None, interactive=False):
    """Build the shared two-level category and ADR-title sidebar navigation."""
    navigation_html = ""
    for cat in CATEGORIES:
        is_active = cat["id"] == active_category
        active_cls = "active" if is_active else ""
        expanded_cls = "expanded" if is_active else ""
        expanded = "true" if is_active else "false"

        if cat["id"] == "summary":
            category_adrs = ADR_METADATA.items()
        else:
            category_adrs = (
                (fname, meta)
                for fname, meta in ADR_METADATA.items()
                if meta["category"] == cat["id"]
            )

        adr_links_html = ""
        for fname, meta in category_adrs:
            html_fname = fname.replace('.md', '.html')
            is_current = is_active and html_fname == current_html
            current_cls = " current" if is_current else ""
            aria_current = ' aria-current="page"' if is_current else ""
            escaped_title = html.escape(meta['title'])
            adr_links_html += f'''
            <li>
              <a href="{html_fname}" class="nav-subitem{current_cls}" title="{escaped_title}"{aria_current}>
                {escaped_title}
              </a>
            </li>'''

        if interactive:
            first_level_control = f'''
          <button class="nav-item-btn {active_cls}" data-category="{cat['id']}" aria-expanded="{expanded}" onclick="selectCategory('{cat['id']}')">
            <span class="nav-item-icon">{cat['icon']}</span>
            <span class="nav-item-label">{cat['name']}</span>
            <span class="nav-caret" aria-hidden="true">▶</span>
          </button>'''
        else:
            first_level_control = f'''
          <a href="adr_index.html?category={cat['id']}" class="nav-item-btn {active_cls}" aria-expanded="{expanded}">
            <span class="nav-item-icon">{cat['icon']}</span>
            <span class="nav-item-label">{cat['name']}</span>
            <span class="nav-caret" aria-hidden="true">▶</span>
          </a>'''

        navigation_html += f'''
        <li class="nav-category {expanded_cls}">
          {first_level_control}
          <ul class="nav-sublist">
            {adr_links_html}
          </ul>
        </li>'''

    return navigation_html

def build_standalone_adr_html(adr_filename, adr_meta, parsed_body):
    adr_id = adr_meta["id"]
    title = adr_meta["title"]
    status = adr_meta["status"]
    date = adr_meta["date"]
    category_name = adr_meta["category_name"]
    category_icon = adr_meta["category_icon"]
    category_navigation_html = build_category_navigation_html(
        adr_meta["category"],
        current_html=adr_filename.replace('.md', '.html')
    )

    # Extract headings for TOC
    headings = re.findall(r'<h2 id="([^"]+)" class="[^"]*">(.*?)</h2>', parsed_body)

    toc_items_html = ""
    for hid, htitle in headings:
        toc_items_html += f'<li><a href="#{hid}" class="toc-link">{htitle}</a></li>'

    html_content = f'''<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{adr_id}: {title} | SmartRetail Pro ADR</title>
  <style>
    {COMMON_CSS}
  </style>
</head>
<body>
  <div class="app-layout">
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="brand-header">
        <div class="brand-icon">SR</div>
        <div>
          <div class="brand-title">SmartRetail Pro</div>
          <div class="brand-subtitle">ADR Architecture Spec</div>
        </div>
      </div>
      
      <div class="nav-section-title">カテゴリー (2階層)</div>
      <ul class="nav-list" id="categoryNav">
        {category_navigation_html}
      </ul>

      <div class="sidebar-footer">
        <button class="theme-toggle-btn" onclick="toggleTheme()">🌙 ダークモード</button>
      </div>
    </aside>

    <!-- Top Right TOC -->
    <nav class="toc">
      <div class="toc-title">
        <span>目次 (TOC)</span>
      </div>
      <ul class="toc-list">
        {toc_items_html}
      </ul>
    </nav>

    <!-- Main Content -->
    <main class="main-content">
      <div class="page-header">
        <a href="adr_index.html" class="standalone-link" style="margin-bottom:12px; display:inline-flex;">← ADR 一覧に戻る</a>
        <div class="adr-id-tag">{adr_id}</div>
        <h1 class="page-title" style="margin-top:8px;">{title}</h1>
        <p class="page-subtitle">分類: {category_icon} {category_name} | 承認日: {date}</p>
      </div>

      <article class="adr-card">
        <div class="adr-body">
          {parsed_body}
        </div>
      </article>
    </main>
  </div>

  <script>
    {COMMON_JS}
    document.addEventListener('DOMContentLoaded', updateThemeBtnText);
  </script>
</body>
</html>'''

    return html_content


def build_adr_index_html(adrs_parsed):
    # Calculate statistics
    total_count = len(ADR_METADATA)
    accepted_count = sum(1 for m in ADR_METADATA.values() if m["status"] == "Accepted")

    category_buttons_html = build_category_navigation_html('summary', interactive=True)

    # Summary Matrix Rows
    summary_rows_html = ""
    for fname, meta in ADR_METADATA.items():
        html_fname = fname.replace('.md', '.html')
        summary_rows_html += f'''
        <tr class="adr-row" data-category="{meta['category']}" data-search="{meta['id']} {meta['title']} {meta['summary']}">
          <td class="mono font-bold" style="white-space:nowrap;"><a href="{html_fname}" class="standalone-link">{meta['id']}</a></td>
          <td><strong><a href="{html_fname}" style="color:inherit; text-decoration:none;">{meta['title']}</a></strong></td>
          <td><span class="adr-status-badge accepted">{meta['status']}</span></td>
          <td style="white-space:nowrap;">{meta['category_icon']} {meta['category_name']}</td>
          <td style="font-size:0.85rem; color:hsl(var(--muted-foreground));">{meta['summary']}</td>
          <td style="white-space:nowrap; font-size:0.8rem; font-family:monospace;">{meta['date']}</td>
        </tr>'''

    # Category Content Sections
    category_sections_html = ""
    for cat in CATEGORIES:
        if cat["id"] == "summary":
            continue

        cat_adrs = [fname for fname, meta in ADR_METADATA.items() if meta['category'] == cat['id']]
        adrs_html = ""
        cat_toc_items = ""

        for fname in cat_adrs:
            meta = ADR_METADATA[fname]
            parsed_content = adrs_parsed[fname]
            html_fname = fname.replace('.md', '.html')

            cat_toc_items += f'<li><a href="#{meta["id"]}" class="toc-link">{meta["id"]}: {meta["title"]}</a></li>'

            adrs_html += f'''
            <article class="adr-card" id="{meta['id']}" data-search="{meta['id']} {meta['title']} {meta['summary']}">
              <div class="adr-header">
                <div class="adr-id-title">
                  <div class="adr-id-tag">{meta['id']}</div>
                  <h2 class="adr-title" style="margin:0; border:none; padding:0;">{meta['title']}</h2>
                </div>
                <div style="text-align:right;">
                  <span class="adr-status-badge accepted">{meta['status']} ({meta['date']})</span>
                  <br/>
                  <a href="{html_fname}" class="standalone-link" target="_blank">単体HTMLで開く ↗</a>
                </div>
              </div>
              <div class="adr-body">
                {parsed_content}
              </div>
            </article>'''

        category_sections_html += f'''
        <section id="cat-section-{cat['id']}" class="category-page" style="display:none;">
          <div class="page-header">
            <h1 class="page-title">{cat['icon']} {cat['name']}</h1>
            <p class="page-subtitle">{cat['description']}</p>
          </div>
          {adrs_html}
        </section>'''

    index_html = f'''<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SmartRetail Pro | Architecture Decision Records (ADR)</title>
  <style>
    {COMMON_CSS}
  </style>
</head>
<body>
  <div class="app-layout">
    <!-- Sidebar Navigation (Category → ADR title) -->
    <aside class="sidebar">
      <div class="brand-header">
        <div class="brand-icon">SR</div>
        <div>
          <div class="brand-title">SmartRetail Pro</div>
          <div class="brand-subtitle">ADR Architecture Report</div>
        </div>
      </div>

      <div class="search-box">
        <span class="search-icon">🔍</span>
        <input type="text" id="searchInput" class="search-input" placeholder="ADRを検索..." oninput="handleSearch()" />
      </div>

      <div class="nav-section-title">カテゴリー (2階層)</div>
      <ul class="nav-list" id="categoryNav">
        {category_buttons_html}
      </ul>

      <div class="sidebar-footer">
        <button class="theme-toggle-btn" onclick="toggleTheme()">🌙 ダークモード</button>
      </div>
    </aside>

    <!-- Dynamic TOC -->
    <nav class="toc" id="dynamicToc">
      <div class="toc-title">
        <span>ページ内目次</span>
        <span id="tocCountBadge" style="font-size:0.7rem; background:hsl(var(--muted)); padding:1px 6px; border-radius:999px;">14 ADRs</span>
      </div>
      <ul class="toc-list" id="tocList">
        <!-- Dynamically populated via JS -->
      </ul>
    </nav>

    <!-- Main Content Area -->
    <main class="main-content">
      <!-- Section: Summary Matrix -->
      <section id="cat-section-summary" class="category-page">
        <div class="page-header">
          <h1 class="page-title">📊 ADR サマリー & マトリクス</h1>
          <p class="page-subtitle">SmartRetail Pro アーキテクチャ意思決定記録の全体概要および最新ステータス一覧</p>
        </div>

        <div class="metrics-grid">
          <div class="metric-card">
            <div class="metric-icon">📑</div>
            <div>
              <div class="metric-val">{total_count}</div>
              <div class="metric-label">総ADR件数</div>
            </div>
          </div>
          <div class="metric-card">
            <div class="metric-icon">✅</div>
            <div>
              <div class="metric-val">{accepted_count}</div>
              <div class="metric-label">Accepted (採用済み)</div>
            </div>
          </div>
          <div class="metric-card">
            <div class="metric-icon">🚀</div>
            <div>
              <div class="metric-val">Next.js 15</div>
              <div class="metric-label">App Router 移行</div>
            </div>
          </div>
        </div>

        <div class="adr-card">
          <h2 style="margin-top:0;">ADR 意思決定マトリクス</h2>
          <div class="table-wrapper">
            <table class="summary-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>タイトル</th>
                  <th>ステータス</th>
                  <th>カテゴリー</th>
                  <th>意思決定サマリー</th>
                  <th>更新日</th>
                </tr>
              </thead>
              <tbody id="summaryTableBody">
                {summary_rows_html}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- Category Detailed Sections -->
      {category_sections_html}
    </main>
  </div>

  <script>
    {COMMON_JS}

    const categories = {CATEGORIES};
    let currentCategory = 'summary';

    function selectCategory(catId) {{
      currentCategory = catId;
      
      // Update sidebar nav items
      document.querySelectorAll('#categoryNav .nav-item-btn').forEach(btn => {{
        const isSelected = btn.getAttribute('data-category') === catId;
        const categoryItem = btn.closest('.nav-category');
        btn.setAttribute('aria-expanded', String(isSelected));
        categoryItem?.classList.toggle('expanded', isSelected);

        if (isSelected) {{
          btn.classList.add('active');
        }} else {{
          btn.classList.remove('active');
        }}
      }});

      // Show/Hide category sections
      document.querySelectorAll('.category-page').forEach(sec => {{
        if (sec.id === `cat-section-${{catId}}`) {{
          sec.style.display = 'block';
        }} else {{
          sec.style.display = 'none';
        }}
      }});

      // Update Dynamic TOC
      updateToc(catId);
      window.scrollTo({{ top: 0, behavior: 'smooth' }});
    }}

    function updateToc(catId) {{
      const tocList = document.getElementById('tocList');
      const tocBadge = document.getElementById('tocCountBadge');
      tocList.innerHTML = '';

      if (catId === 'summary') {{
        tocBadge.innerText = '14 ADRs';
        const rows = document.querySelectorAll('#summaryTableBody tr');
        rows.forEach(r => {{
          const adrId = r.children[0].innerText.trim();
          const adrTitle = r.children[1].innerText.trim();
          const li = document.createElement('li');
          li.innerHTML = `<a href="#adr-row-${{adrId}}" class="toc-link" onclick="highlightRow('${{adrId}}')">${{adrId}}: ${{adrTitle}}</a>`;
          tocList.appendChild(li);
        }});
      }} else {{
        const section = document.getElementById(`cat-section-${{catId}}`);
        const cards = section.querySelectorAll('.adr-card');
        tocBadge.innerText = `${{cards.length}} ADRs`;
        cards.forEach(card => {{
          const adrId = card.id;
          const titleEl = card.querySelector('.adr-title');
          const title = titleEl ? titleEl.innerText : adrId;
          const li = document.createElement('li');
          li.innerHTML = `<a href="#${{adrId}}" class="toc-link">${{adrId}}: ${{title}}</a>`;
          tocList.appendChild(li);
        }});
      }}
    }}

    function highlightRow(adrId) {{
      // Smooth highlight
    }}

    function handleSearch() {{
      const query = document.getElementById('searchInput').value.toLowerCase().trim();
      
      if (currentCategory === 'summary') {{
        document.querySelectorAll('#summaryTableBody tr').forEach(row => {{
          const text = row.getAttribute('data-search').toLowerCase();
          row.style.display = text.includes(query) ? '' : 'none';
        }});
      }} else {{
        const section = document.getElementById(`cat-section-${{currentCategory}}`);
        section.querySelectorAll('.adr-card').forEach(card => {{
          const text = card.getAttribute('data-search').toLowerCase();
          card.style.display = text.includes(query) ? '' : 'none';
        }});
      }}
    }}

    document.addEventListener('DOMContentLoaded', () => {{
      updateThemeBtnText();
      const requestedCategory = new URLSearchParams(window.location.search).get('category');
      const initialCategory = categories.some(cat => cat.id === requestedCategory)
        ? requestedCategory
        : 'summary';
      selectCategory(initialCategory);
    }});
  </script>
</body>
</html>'''

    return index_html

def main():
    adr_dir = '_docs/adr'
    output_dir = os.path.join(adr_dir, 'html')
    os.makedirs(output_dir, exist_ok=True)
    adrs_parsed = {}

    for fname in sorted(glob.glob(os.path.join(adr_dir, 'ADR-*.md'))):
        basename = os.path.basename(fname)
        if basename not in ADR_METADATA:
            continue

        with open(fname, 'r', encoding='utf-8') as f:
            content = f.read()

        meta = ADR_METADATA[basename]
        parsed_body = markdown_to_html(content, meta["id"])
        adrs_parsed[basename] = parsed_body

        # Write individual HTML file
        html_basename = basename.replace('.md', '.html')
        html_filepath = os.path.join(output_dir, html_basename)
        standalone_html = build_standalone_adr_html(basename, meta, parsed_body)
        with open(html_filepath, 'w', encoding='utf-8') as f:
            f.write(standalone_html)
        print(f"Generated standalone: {html_filepath}")

    # Generate the index alongside the standalone ADR pages.
    index_html = build_adr_index_html(adrs_parsed)
    index_filepath = os.path.join(output_dir, 'adr_index.html')
    with open(index_filepath, 'w', encoding='utf-8') as f:
        f.write(index_html)
    print(f"Generated index: {index_filepath}")

if __name__ == '__main__':
    main()
