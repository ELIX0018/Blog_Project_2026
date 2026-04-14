<template>
  <n-a
      :href="processedLink"
      target="_blank"
  >
  <n-card  hoverable>
    <n-thing>
      <template #avatar>
        <n-avatar  size="medium" :src="link.linkIcon"
                   fallback-src="https://img.zhangpingguo.com/AppleBlog/logo/logo.jpg"
        >
        </n-avatar>
      </template>
      <template #header>
        {{link.linkName}}
      </template>
      <n-ellipsis expand-trigger="click" line-clamp="2" style="min-height: 40px" :tooltip="false">
    {{link.linkDescribe}}
      </n-ellipsis>
    </n-thing>
  </n-card>
  </n-a>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const {link}=defineProps({link:{type:Object}})

const ensureUrlProtocol = (url: string): string => {
  if (!url) return url;
  const trimmedUrl = url.trim();
  if (!trimmedUrl) return trimmedUrl;
  if (trimmedUrl.startsWith('http://') || trimmedUrl.startsWith('https://')) {
    return trimmedUrl;
  }
  return 'https://' + trimmedUrl;
};

const processedLink = computed(() => {
  return ensureUrlProtocol(link.linkLink);
});
</script>

<style scoped>

</style>
