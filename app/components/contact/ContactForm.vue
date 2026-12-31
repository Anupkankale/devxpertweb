<script setup lang="ts">
const props = defineProps<{ industries: string[], topics: string[], email: string }>()

const form = reactive({ name: '', email: '', industry: props.industries[0] ?? '', topic: props.topics[0] ?? '', message: '', botcheck: false })
const status = ref<'idle' | 'sending' | 'sent' | 'error'>('idle')
const errorMessage = ref('')
const touched = ref(false)

const errors = computed(() => ({
  name: !form.name.trim() ? 'Please tell us your name.' : '',
  email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) ? 'Please enter a valid email address.' : '',
  message: form.message.trim().length < 10 ? 'A sentence or two about the project helps (10+ characters).' : '',
}))
const valid = computed(() => !Object.values(errors.value).some(Boolean))

async function submit() {
  touched.value = true
  if (!valid.value || status.value === 'sending') return

  status.value = 'sending'
  try {
    await $fetch('/api/enquiry', { method: 'POST', body: form })
    status.value = 'sent'
  }
  catch (e) {
    status.value = 'error'
    errorMessage.value = (e as { data?: { statusMessage?: string } }).data?.statusMessage || 'Something went wrong.'
  }
}

const field = 'min-h-[46px] w-full rounded-[10px] border bg-panel px-3.5 py-2.5 font-body text-base font-normal tracking-normal text-text placeholder:text-muted/80'
const label = 'grid content-start gap-1.5 font-mono text-[13px] font-medium tracking-[.04em] text-muted'
</script>

<template>
  <div data-reveal="card">
    <div v-if="status === 'sent'" class="rounded-2xl border border-line bg-panel px-6 py-12 text-center" role="status">
      <div class="mx-auto grid size-14 place-items-center rounded-2xl bg-active/15 text-active">
        <UiAppIcon name="check" class="size-6" />
      </div>
      <p class="m-0 mt-5 font-display text-[1.5rem] font-semibold">Enquiry received.</p>
      <p class="mx-auto mt-2 max-w-[40ch] text-muted">
        Thanks, {{ form.name.trim().split(' ')[0] }}. You'll get a reply at {{ form.email }}.
      </p>
    </div>

    <form v-else novalidate class="grid grid-cols-2 gap-3.5 max-[560px]:grid-cols-1" aria-label="Project enquiry" @submit.prevent="submit">
      <label :class="label">Name
        <input
          v-model="form.name"
          name="name"
          autocomplete="name"
          required
          :class="[field, touched && errors.name ? 'border-danger' : 'border-line']"
          :aria-invalid="touched && !!errors.name"
          aria-describedby="cf-name-err"
        >
        <span id="cf-name-err" class="font-body text-[13px] tracking-normal text-danger empty:hidden">{{ touched ? errors.name : '' }}</span>
      </label>
      <label :class="label">Work email
        <input
          v-model="form.email"
          name="email"
          type="email"
          autocomplete="email"
          required
          :class="[field, touched && errors.email ? 'border-danger' : 'border-line']"
          :aria-invalid="touched && !!errors.email"
          aria-describedby="cf-email-err"
        >
        <span id="cf-email-err" class="font-body text-[13px] tracking-normal text-danger empty:hidden">{{ touched ? errors.email : '' }}</span>
      </label>
      <label :class="label">Your business
        <select v-model="form.industry" name="industry" :class="field" class="border-line">
          <option v-for="o in industries" :key="o">{{ o }}</option>
        </select>
      </label>
      <label :class="label">What do you need?
        <select v-model="form.topic" name="topic" :class="field" class="border-line">
          <option v-for="o in topics" :key="o">{{ o }}</option>
        </select>
      </label>
      <label :class="label" class="col-span-full">Tell us about the project
        <textarea
          v-model="form.message"
          name="message"
          rows="4"
          required
          :class="[field, 'resize-y', touched && errors.message ? 'border-danger' : 'border-line']"
          :aria-invalid="touched && !!errors.message"
          aria-describedby="cf-message-err"
        />
        <span id="cf-message-err" class="font-body text-[13px] tracking-normal text-danger empty:hidden">{{ touched ? errors.message : '' }}</span>
      </label>

      <!-- Honeypot: hidden from people, tempting for bots -->
      <input v-model="form.botcheck" type="checkbox" name="botcheck" class="hidden" tabindex="-1" autocomplete="off" aria-hidden="true">

      <button
        type="submit"
        class="btn-glow col-span-full inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-[10px] border px-5 font-display text-base font-semibold transition-colors disabled:cursor-wait disabled:opacity-60"
        :disabled="status === 'sending'"
      >{{ status === 'sending' ? 'Sending…' : 'Send enquiry →' }}</button>
      <p v-if="status === 'error'" class="col-span-full m-0 text-center text-sm text-danger" role="alert">
        Couldn't send: {{ errorMessage }} Please email {{ email }} directly.
      </p>
      <p class="col-span-full m-0 mt-1 text-center text-[13px] text-muted">
        Or write to <a :href="`mailto:${email}`" class="text-wp-soft underline underline-offset-4">{{ email }}</a>
      </p>
    </form>
  </div>
</template>
