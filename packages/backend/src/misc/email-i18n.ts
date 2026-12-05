/*
 * SPDX-FileCopyrightText: HamMoe
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/**
 * 邮件文案本地化。
 *
 * 上游 Sharkey/Misskey 把邮件正文直接硬编码成英文（`_email` 段落只有两三个标题，
 * 而且对应的发送代码还是注释掉的），所以本站此前是靠挂载手工改过的 built JS
 * 来把邮件变成中文的。这里把文案收进正式代码，按收件人的语言选择中/英文，
 * 不再需要任何运行时补丁。
 */

import { escapeHtml } from '@/misc/escape-html.js';

export type EmailLanguage = 'zh-CN' | 'en-US';

export type EmailTemplateParams = {
	link?: string;
	url?: string;
	username?: string;
	reason?: string;
	hours?: number;
	days?: number;
	limitDays?: number;
	body?: string;
};

export type EmailContent = {
	subject: string;
	html: string;
	text: string;
};

type Template = (params: EmailTemplateParams) => EmailContent;

/**
 * 本站面向中文用户，用户从未设置过语言时按中文发送；
 * 明确开启了其它语言的用户仍然收英文邮件（目前只提供 zh-CN / en-US 两套文案）。
 */
const DEFAULT_LANGUAGE: EmailLanguage = 'zh-CN';

export function resolveEmailLanguage(lang: string | null | undefined): EmailLanguage {
	if (lang == null || lang === '') return DEFAULT_LANGUAGE;
	const normalized = lang.trim().toLowerCase();
	if (normalized === 'zh' || normalized.startsWith('zh-') || normalized.startsWith('zh_')) return 'zh-CN';
	return 'en-US';
}

/**
 * 注册等「账号还没建好」的场景拿不到 UserProfile.lang，退而使用请求头。
 * 只做粗粒度匹配：能识别中文就发中文，否则英文。
 */
export function resolveEmailLanguageFromHeader(acceptLanguage: string | null | undefined): EmailLanguage {
	if (acceptLanguage == null || acceptLanguage === '') return DEFAULT_LANGUAGE;
	const first = acceptLanguage.split(',')[0]?.trim().toLowerCase() ?? '';
	return first.startsWith('zh') ? 'zh-CN' : 'en-US';
}

/** 邮件页脚「邮件设置」链接的文字 */
export function emailSettingsLinkLabel(lang: EmailLanguage): string {
	return lang === 'zh-CN' ? '邮件设置' : 'Email settings';
}

function duration(params: EmailTemplateParams): { zh: string; en: string } {
	const days = params.days ?? 0;
	const hours = params.hours ?? 0;
	if (days === 0) {
		return { zh: `${hours} 小时`, en: `${hours} hours` };
	}
	return { zh: `${days} 天`, en: `${days} days` };
}

const templates = {
	signin: {
		'zh-CN': () => ({
			subject: '新登录提醒',
			html: '你的账号刚刚有一次新的登录。如果这不是你本人的操作，请立即修改密码，并检查账号的安全设置。',
			text: '你的账号刚刚有一次新的登录。如果这不是你本人的操作，请立即修改密码，并检查账号的安全设置。',
		}),
		'en-US': () => ({
			subject: 'New login',
			html: 'There is a new login. If you do not recognize this login, update the security status of your account, including changing your password.',
			text: 'There is a new login. If you do not recognize this login, update the security status of your account, including changing your password.',
		}),
	},
	signupConfirm: {
		'zh-CN': ({ link }) => ({
			subject: '注册确认',
			html: `请点击下面的链接完成注册：<br><a href="${escapeHtml(link ?? '')}">${escapeHtml(link ?? '')}</a>`,
			text: `请点击下面的链接完成注册：${link ?? ''}`,
		}),
		'en-US': ({ link }) => ({
			subject: 'Signup',
			html: `To complete signup, please click this link:<br><a href="${escapeHtml(link ?? '')}">${escapeHtml(link ?? '')}</a>`,
			text: `To complete signup, please click this link: ${link ?? ''}`,
		}),
	},
	approvalPending: {
		'zh-CN': () => ({
			subject: '注册申请已提交',
			html: '感谢注册！你的账号正在等待管理员审核，审核通过后会再发一封邮件通知你。',
			text: '感谢注册！你的账号正在等待管理员审核，审核通过后会再发一封邮件通知你。',
		}),
		'en-US': () => ({
			subject: 'Approval pending',
			html: 'Congratulations! Your account is now pending approval. You will get notified when you have been accepted.',
			text: 'Congratulations! Your account is now pending approval. You will get notified when you have been accepted.',
		}),
	},
	moderatorNewUserAwaitingApproval: {
		'zh-CN': ({ username, reason }) => ({
			subject: '有新用户等待审核',
			html: `用户 @${escapeHtml(username ?? '')} 正在等待审核。<br>申请理由：${escapeHtml(reason ?? '')}`,
			text: `用户 @${username ?? ''} 正在等待审核。\n\n申请理由：${reason ?? ''}`,
		}),
		'en-US': ({ username, reason }) => ({
			subject: 'New user awaiting approval',
			html: `A new user called ${escapeHtml(username ?? '')} is awaiting approval with the following reason: "${escapeHtml(reason ?? '')}"`,
			text: `A new user called ${username ?? ''} is awaiting approval with the following reason: "${reason ?? ''}"`,
		}),
	},
	accountApproved: {
		'zh-CN': () => ({
			subject: '账号已通过审核',
			html: '你的账号已通过审核，现在可以登录使用了。',
			text: '你的账号已通过审核，现在可以登录使用了。',
		}),
		'en-US': () => ({
			subject: 'Account approved',
			html: 'Your account has been approved. Have fun socializing!',
			text: 'Your account has been approved. Have fun socializing!',
		}),
	},
	accountDeclined: {
		'zh-CN': () => ({
			subject: '账号未通过审核',
			html: '很抱歉，你的注册申请未通过审核。',
			text: '很抱歉，你的注册申请未通过审核。',
		}),
		'en-US': () => ({
			subject: 'Account declined',
			html: 'Your account has been declined.',
			text: 'Your account has been declined.',
		}),
	},
	passwordReset: {
		'zh-CN': ({ link }) => ({
			subject: '重置密码',
			html: `请点击下面的链接重置密码：<br><a href="${escapeHtml(link ?? '')}">${escapeHtml(link ?? '')}</a><br><br>如果这不是你本人的操作，请忽略这封邮件。`,
			text: `请点击下面的链接重置密码：${link ?? ''}\n\n如果这不是你本人的操作，请忽略这封邮件。`,
		}),
		'en-US': ({ link }) => ({
			subject: 'Password reset requested',
			html: `To reset password, please click this link:<br><a href="${escapeHtml(link ?? '')}">${escapeHtml(link ?? '')}</a><br><br>If you did not request this, you can ignore this email.`,
			text: `To reset password, please click this link: ${link ?? ''}\n\nIf you did not request this, you can ignore this email.`,
		}),
	},
	emailVerification: {
		'zh-CN': ({ link }) => ({
			subject: '邮箱验证',
			html: `请点击下面的链接完成邮箱验证：<br><a href="${escapeHtml(link ?? '')}">${escapeHtml(link ?? '')}</a>`,
			text: `请点击下面的链接完成邮箱验证：${link ?? ''}`,
		}),
		'en-US': ({ link }) => ({
			subject: 'Email verification',
			html: `To verify email, please click this link:<br><a href="${escapeHtml(link ?? '')}">${escapeHtml(link ?? '')}</a>`,
			text: `To verify email, please click this link: ${link ?? ''}`,
		}),
	},
	accountDeleted: {
		'zh-CN': () => ({
			subject: '账号已删除',
			html: '你的账号及其数据已被删除。',
			text: '你的账号及其数据已被删除。',
		}),
		'en-US': () => ({
			subject: 'Account deleted',
			html: 'Your account has been deleted.',
			text: 'Your account has been deleted.',
		}),
	},
	exportReady: {
		'zh-CN': ({ url }) => ({
			subject: '数据导出完成',
			html: `你的数据存档已经生成，点击下面的链接下载：<br><a href="${escapeHtml(url ?? '')}">${escapeHtml(url ?? '')}</a><br><br>你也可以在网盘里找到这个文件。`,
			text: `你的数据存档已经生成，点击下面的链接下载：${url ?? ''}\n\n你也可以在网盘里找到这个文件。`,
		}),
		'en-US': ({ url }) => ({
			subject: 'Your data archive is ready',
			html: `Click the following link to download the archive: <a href="${escapeHtml(url ?? '')}">${escapeHtml(url ?? '')}</a><br/>It is also available in your drive.`,
			text: `Click the following link to download the archive: ${url ?? ''}\r\n\r\nIt is also available in your drive.`,
		}),
	},
	moderatorInactivityWarning: {
		'zh-CN': (params) => ({
			subject: '版主长期未活动提醒',
			html: `各位版主：<br><br>已经有一段时间没有版主活动了。如果继续无人活动 ${duration(params).zh}，本站将切换为仅邀请注册。<br>如果你不希望发生这种情况，请登录站点以更新最后活动时间。`,
			text: `各位版主：\n\n已经有一段时间没有版主活动了。如果继续无人活动 ${duration(params).zh}，本站将切换为仅邀请注册。\n如果你不希望发生这种情况，请登录站点以更新最后活动时间。`,
		}),
		'en-US': (params) => ({
			subject: 'Moderator inactivity warning',
			html: `To Moderators,<br><br>No moderator has been active for a period of time. After further ${duration(params).en} of inactivity, the instance will switch to invitation only.<br>If you do not wish that to happen, please log into Sharkey to update your last active date and time.`,
			text: `To Moderators,\n\nNo moderator has been active for a period of time. After further ${duration(params).en} of inactivity, the instance will switch to invitation only.\nIf you do not wish that to happen, please log into Sharkey to update your last active date and time.`,
		}),
	},
	invitationOnlyChanged: {
		'zh-CN': ({ limitDays }) => ({
			subject: '已切换为仅邀请注册',
			html: `各位版主：<br><br>已经连续 ${limitDays ?? 0} 天没有检测到版主活动，本站已切换为仅邀请注册。<br>如需恢复，请登录并进入控制面板调整。`,
			text: `各位版主：\n\n已经连续 ${limitDays ?? 0} 天没有检测到版主活动，本站已切换为仅邀请注册。\n如需恢复，请登录并进入控制面板调整。`,
		}),
		'en-US': ({ limitDays }) => ({
			subject: 'Switch to invitation only',
			html: `To Moderators,<br><br>The instance has been switched to invitation only, because no moderator activity was detected for ${limitDays ?? 0} days.<br>To change this, please log in and use the control panel.`,
			text: `To Moderators,\n\nThe instance has been switched to invitation only, because no moderator activity was detected for ${limitDays ?? 0} days.\nTo change this, please log in and use the control panel.`,
		}),
	},
	newAbuseReport: {
		'zh-CN': ({ body }) => ({
			subject: '收到新的举报',
			html: body ?? '',
			text: body ?? '',
		}),
		'en-US': ({ body }) => ({
			subject: 'New abuse report',
			html: body ?? '',
			text: body ?? '',
		}),
	},
} satisfies Record<string, Record<EmailLanguage, Template>>;

export type EmailTemplateId = keyof typeof templates;

export function renderEmail(id: EmailTemplateId, lang: EmailLanguage, params: EmailTemplateParams = {}): EmailContent {
	return templates[id][lang](params);
}
