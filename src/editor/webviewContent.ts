import type * as vscode from "vscode";
import {
  type WebviewMode,
  webviewBodyClass,
  webviewBodyHtml,
} from "../shared/webviewBody.ts";

export type { WebviewMode } from "../shared/webviewBody.ts";

function getNonce(): string {
  let text = "";
  const possible =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
}

export function getWebviewContent(
  webview: vscode.Webview,
  scriptUri: vscode.Uri,
  styleUri: vscode.Uri,
  mode: WebviewMode = "editor",
): string {
  const nonce = getNonce();

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}'; img-src ${webview.cspSource} https: data:;">
    <link href="${String(styleUri)}" rel="stylesheet">
    <title>Markdown Editor</title>
</head>
<body class="${webviewBodyClass(mode)}">
${webviewBodyHtml(mode)}
    <script nonce="${nonce}" src="${String(scriptUri)}"></script>
</body>
</html>`;
}
