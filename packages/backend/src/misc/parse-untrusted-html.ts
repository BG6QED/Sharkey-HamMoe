/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { load as cheerioLoad } from 'cheerio/slim';
import type { CheerioAPI } from 'cheerio/slim';
import type { AnyNode, ParentNode } from 'domhandler';

/**
 * 外部 (リモートサーバー・第三者のWebページ等) から取得した信頼できない HTML を扱うための制限値。
 * 上流 Misskey の `parse-untrusted-html` と同じ値を使う。
 */

/** パースを受け付ける HTML の最大長 (UTF-16 code unit 数) */
export const UNTRUSTED_HTML_MAX_LENGTH = 1024 * 1024;

/** パース結果として受け付ける要素の最大ネスト深さ */
export const UNTRUSTED_HTML_MAX_DEPTH = 512;

export class UntrustedHtmlLimitError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'UntrustedHtmlLimitError';
	}
}

export function assertUntrustedHtmlLength(html: string, maxLength = UNTRUSTED_HTML_MAX_LENGTH): void {
	if (html.length > maxLength) {
		throw new UntrustedHtmlLimitError(`HTML is too large: ${html.length} > ${maxLength}`);
	}
}

/**
 * 再帰を使わずに深さを検査する。
 * 深すぎる HTML は、その後の再帰的な DOM 走査でスタックを破壊しうるため拒否する。
 */
export function assertUntrustedHtmlDepth(root: AnyNode, maxDepth = UNTRUSTED_HTML_MAX_DEPTH): void {
	const stack: [AnyNode, number][] = [[root, 0]];
	for (let item = stack.pop(); item != null; item = stack.pop()) {
		const [element, depth] = item;
		if (depth > maxDepth) {
			throw new UntrustedHtmlLimitError(`HTML is nested too deeply: > ${maxDepth}`);
		}
		const children = (element as Partial<ParentNode>).childNodes;
		if (children == null) continue;
		for (const child of children) {
			stack.push([child, depth + 1]);
		}
	}
}

/**
 * 外部から取得した信頼できない HTML をパースする。
 * 長さと深さの上限を超えた場合は UntrustedHtmlLimitError を投げる。
 */
export function parseUntrustedHtml(
	html: string,
	options: {
		maxLength?: number;
		maxDepth?: number;
	} = {},
): CheerioAPI {
	const maxLength = options.maxLength ?? UNTRUSTED_HTML_MAX_LENGTH;
	const maxDepth = options.maxDepth ?? UNTRUSTED_HTML_MAX_DEPTH;

	assertUntrustedHtmlLength(html, maxLength);

	const $ = cheerioLoad(html);

	assertUntrustedHtmlDepth($.root()[0], maxDepth);

	return $;
}
