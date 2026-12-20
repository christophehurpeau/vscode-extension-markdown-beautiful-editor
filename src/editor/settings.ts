import * as vscode from "vscode";
import {
  type EditorFontFamily,
  parseEditorFontFamily,
} from "../shared/fontFamily.ts";

export const fontFamilySettingSection = "markdown.beautifulEditor.fontFamily";

export function getConfiguredFontFamily(
  resource: vscode.Uri,
): EditorFontFamily {
  return parseEditorFontFamily(
    vscode.workspace
      .getConfiguration(undefined, resource)
      .get(fontFamilySettingSection),
  );
}
