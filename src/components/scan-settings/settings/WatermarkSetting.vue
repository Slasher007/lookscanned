<template>
  <n-form-item :show-feedback="false">
    <template #label>
      <span>{{ t('settings.watermark.label') }}</span>
    </template>
    <n-space vertical style="width: 100%">
      <!-- Enable toggle -->
      <n-form-item :label="t('settings.watermark.enable')" :show-feedback="false">
        <n-switch v-model:value="watermark.enabled" />
      </n-form-item>

      <template v-if="watermark.enabled">
        <!-- Type selector -->
        <n-form-item :label="t('settings.watermark.typeLabel')" :show-feedback="false">
          <n-radio-group v-model:value="watermark.type">
            <n-radio value="text">{{ t('settings.watermark.typeText') }}</n-radio>
            <n-radio value="image">{{ t('settings.watermark.typeImage') }}</n-radio>
          </n-radio-group>
        </n-form-item>

        <!-- Text mode -->
        <template v-if="watermark.type === 'text'">
          <n-form-item :label="t('settings.watermark.text')" :show-feedback="false">
            <n-input v-model:value="watermark.text" :placeholder="t('settings.watermark.text')" />
          </n-form-item>

          <n-form-item :label="t('settings.watermark.fontSize')" :show-feedback="false">
            <n-slider v-model:value="watermark.fontSize" :min="10" :max="150" :step="1" />
          </n-form-item>

          <n-form-item :label="t('settings.watermark.rotation')" :show-feedback="false">
            <n-slider v-model:value="watermark.rotation" :min="-90" :max="90" :step="1" />
          </n-form-item>
        </template>

        <!-- Image mode -->
        <template v-if="watermark.type === 'image'">
          <n-form-item :label="t('settings.watermark.upload')" :show-feedback="false">
            <div class="upload-area">
              <input
                id="watermark-upload"
                ref="fileInput"
                type="file"
                accept="image/*"
                style="display: none"
                @change="onFileChange"
              />
              <n-button size="small" @click="triggerUpload">
                <template #icon><n-icon><ArrowUpload20Regular /></n-icon></template>
                {{ t('settings.watermark.upload') }}
              </n-button>
              <div v-if="watermark.image" class="preview-wrap">
                <img :src="watermark.image" class="wm-preview" alt="watermark preview" />
                <n-button size="tiny" type="error" quaternary @click="clearImage">✕</n-button>
              </div>
            </div>
          </n-form-item>
        </template>

        <!-- Opacity (shared) -->
        <n-form-item :label="t('settings.watermark.opacity')" :show-feedback="false">
          <n-slider v-model:value="watermark.opacity" :min="0" :max="1" :step="0.01" />
        </n-form-item>
      </template>
    </n-space>
  </n-form-item>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { NFormItem, NSpace, NSwitch, NSlider, NButton, NIcon, NInput, NRadioGroup, NRadio } from 'naive-ui'
import { ArrowUpload20Regular } from '@vicons/fluent'
import { useI18n } from 'vue-i18n'
import { useVModel } from '@vueuse/core'
import type { WatermarkConfig } from '@/utils/scan-renderer/canvas-scan/types'

const { t } = useI18n()

const props = defineProps<{
  watermark: WatermarkConfig
}>()

const emit = defineEmits<{
  (e: 'update:watermark', value: WatermarkConfig): void
}>()

const watermark = useVModel(props, 'watermark', emit)

const fileInput = ref<HTMLInputElement | null>(null)

function triggerUpload() {
  fileInput.value?.click()
}

function onFileChange(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (e) => {
    watermark.value = { ...watermark.value, image: e.target?.result as string }
  }
  reader.readAsDataURL(file)
}

function clearImage() {
  watermark.value = { ...watermark.value, image: null }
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

.wm-preview {
  height: 48px;
  max-width: 120px;
  object-fit: contain;
  border: 1px solid var(--n-border-color);
  border-radius: 4px;
  padding: 2px;
}
</style>
