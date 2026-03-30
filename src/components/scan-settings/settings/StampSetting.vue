<template>
  <n-form-item :show-feedback="false">
    <template #label>
      <span>{{ t('settings.stamp.label') }}</span>
    </template>
    <n-space vertical style="width: 100%">
      <!-- Enable toggle -->
      <n-form-item :label="t('settings.stamp.enable')" :show-feedback="false">
        <n-switch v-model:value="stamp.enabled" />
      </n-form-item>

      <template v-if="stamp.enabled">
        <!-- Image upload -->
        <n-form-item :label="t('settings.stamp.upload')" :show-feedback="false">
          <div class="upload-area">
            <input
              id="stamp-upload"
              ref="fileInput"
              type="file"
              accept="image/*"
              style="display: none"
              @change="onFileChange"
            />
            <n-button size="small" @click="triggerUpload">
              <template #icon><n-icon><ArrowUpload20Regular /></n-icon></template>
              {{ t('settings.stamp.upload') }}
            </n-button>
            <div v-if="stamp.image" class="preview-wrap">
              <img :src="stamp.image" class="stamp-preview" alt="stamp preview" />
              <n-button size="tiny" type="error" quaternary @click="clearImage">✕</n-button>
            </div>
          </div>
        </n-form-item>

        <!-- Opacity -->
        <n-form-item :label="t('settings.stamp.opacity')" :show-feedback="false">
          <n-slider v-model:value="stamp.opacity" :min="0" :max="1" :step="0.01" />
        </n-form-item>

        <!-- Position X -->
        <n-form-item :label="t('settings.stamp.positionX')" :show-feedback="false">
          <n-slider v-model:value="stamp.x" :min="0" :max="100" :step="1" />
        </n-form-item>

        <!-- Position Y -->
        <n-form-item :label="t('settings.stamp.positionY')" :show-feedback="false">
          <n-slider v-model:value="stamp.y" :min="0" :max="100" :step="1" />
        </n-form-item>

        <!-- Scale -->
        <n-form-item :label="t('settings.stamp.scale')" :show-feedback="false">
          <n-slider v-model:value="stamp.scale" :min="0.05" :max="1" :step="0.01" />
        </n-form-item>
      </template>
    </n-space>
  </n-form-item>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { NFormItem, NSpace, NSwitch, NSlider, NButton, NIcon } from 'naive-ui'
import { ArrowUpload20Regular } from '@vicons/fluent'
import { useI18n } from 'vue-i18n'
import { useVModel } from '@vueuse/core'
import type { StampConfig } from '@/utils/scan-renderer/canvas-scan/types'

const { t } = useI18n()

const props = defineProps<{
  stamp: StampConfig
}>()

const emit = defineEmits<{
  (e: 'update:stamp', value: StampConfig): void
}>()

const stamp = useVModel(props, 'stamp', emit)

const fileInput = ref<HTMLInputElement | null>(null)

function triggerUpload() {
  fileInput.value?.click()
}

function onFileChange(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (e) => {
    stamp.value = { ...stamp.value, image: e.target?.result as string }
  }
  reader.readAsDataURL(file)
}

function clearImage() {
  stamp.value = { ...stamp.value, image: null }
  if (fileInput.value) fileInput.value.value = ''
}
</script>

<style scoped>
.upload-area {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.preview-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
}

.stamp-preview {
  height: 48px;
  max-width: 120px;
  object-fit: contain;
  border: 1px solid var(--n-border-color);
  border-radius: 4px;
  padding: 2px;
}
</style>
