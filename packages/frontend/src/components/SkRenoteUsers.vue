<!--
SPDX-FileCopyrightText: syuilo and misskey-project
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div v-if="renotes.length > 0" :class="[$style.root, { [$style.threaded]: threaded }]" role="group" :aria-label="i18n.tsx._notification.renotedBySomeUsers({ n: renotes.length })">
	<div :class="$style.icon"><i class="ti ti-repeat" aria-hidden="true"></i></div>
	<div :class="$style.body">
		<div :class="$style.label">{{ i18n.tsx._notification.renotedBySomeUsers({ n: renotes.length }) }}</div>
		<div :class="$style.avatars">
			<MkAvatar
				v-for="renote in renotes"
				:key="renote.userId"
				:class="$style.avatar"
				:user="renote.user"
				:aria-label="renote.user.name ?? renote.user.username"
				link
				preview
			/>
		</div>
	</div>
</div>
</template>

<script lang="ts" setup>
import type * as Misskey from 'misskey-js';
import { i18n } from '@/i18n.js';

defineProps<{
	renotes: Misskey.entities.Note[];
	// 在线程式列表（SkNote）里，本块处在「上方帖子 → 本块 → 下方帖子」之间，
	// 需要画出贯穿的线程线并让出线位；平铺式列表（MkNote）不加线，保持原排版。
	threaded?: boolean;
}>();
</script>

<style lang="scss" module>
.root {
	position: relative;
	display: flex;
	align-items: flex-start;
	gap: 8px;
	box-sizing: border-box;
	min-width: 0;
	max-width: 100%;
	padding: 16px 32px 8px;
}

// 线程连线：与 SkNote 的 .renote::before 同一位置，从上方头像贯通到下方帖子的头像。
// 图标与文字整体让到线的右侧，避免线压在绿色徽章上；本块是首个元素时上方没有帖子，不画也不让位。
.root.threaded:not(:first-child) {
	padding-left: calc(32px + .5 * var(--MI-avatar) + 8px);

	&::before {
		content: '';
		position: absolute;
		top: 0;
		bottom: -8px;
		left: calc(32px + .5 * var(--MI-avatar));
		border-left: var(--MI-thread-width) solid var(--MI_THEME-thread);
		pointer-events: none;
	}
}

.icon {
	display: grid;
	place-items: center;
	flex: 0 0 32px;
	height: 32px;
	border-radius: var(--MI-radius-full);
	background: #36d298;
	color: #fff;
	font-size: 15px;
}

.body {
	flex: 1;
	min-width: 0;
}

.label {
	font-size: 0.9em;
	overflow-wrap: anywhere;
}

.avatars {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	margin-top: 8px;
}

.avatar {
	flex: 0 0 38px;
	width: 38px;
	height: 38px;
}

@container (max-width: 580px) {
	.root {
		padding: 12px 26px 8px;
	}

	.root.threaded:not(:first-child) {
		padding-left: calc(26px + .5 * var(--MI-avatar) + 8px);

		&::before { left: calc(26px + .5 * var(--MI-avatar)); }
	}
}

@container (max-width: 500px) {
	.root {
		padding: 10px 22px 8px;
	}

	.root.threaded:not(:first-child) {
		padding-left: calc(25px + .5 * var(--MI-avatar) + 8px);

		&::before { left: calc(25px + .5 * var(--MI-avatar)); }
	}
}

@container (max-width: 480px) {
	.root {
		padding: 8px 16px;
	}

	.root.threaded:not(:first-child) {
		padding-left: calc(24px + .5 * var(--MI-avatar) + 8px);

		&::before { left: calc(24px + .5 * var(--MI-avatar)); }
	}
}
</style>
