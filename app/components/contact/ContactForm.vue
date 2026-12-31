<script setup lang="ts">
const props = defineProps<{ industries: string[], topics: string[], email: string, phone: string }>()

// Off: the form writes the message and opens WhatsApp or the visitor's email app.
// On: it posts to server/api/enquiry.post.ts, which emails the lead.
const { leadBackend } = useRuntimeConfig().public

const form = reactive({ name: '', email: '', industry: props.industries[0] ?? '', topic: props.topics[0] ?? '', message: '', phone: '', callTime: '', botcheck: false })
const callTimes = ['Any time', 'Morning', 'Afternoon', 'Evening']
const isCall = computed(() => form.topic === CALL_TOPIC)

// "Book a discovery call" buttons link here with ?topic=call. Read after mount: the page is prerendered.
const route = useRoute()
onMounted(() => {
  if (route.query.topic === 'call' && props.topics.includes(CALL_TOPIC)) form.topic = CALL_TOPIC
})

const status = ref<'idle' | 'sending' | 'sent' | 'error'>('idle')
const errorMessage = ref('')
const touched = ref(false)

const errors = computed(() => ({
  name: !form.name.trim() ? 'Please tell us your name.' : '',
  email: leadBackend && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) ? 'Please enter a valid email address.' : '',
  phone: leadBackend && isCall.value && form.phone.replace(/\D/g, '').length < 7 ? 'Please add a number we can call.' : '',
  message: form.message.trim().length < 10 ? 'A sentence or two helps us prepare (10+ characters).' : '',
}))
const valid = computed(() => !Object.values(errors.value).some(Boolean))

const summary = computed(() => [
  isCall.value ? 'Hi DevXpert Labs, I\'d like to book a discovery call.' : 'Hi DevXpert Labs, I have an enquiry.',
  '',
  `Name: ${form.name.trim()}`,
  `Business: ${form.industry}`,
  isCall.value ? `Best time to call: ${form.callTime || callTimes[0]}` : `Needs: ${form.topic}`,
  '',
  form.message.trim(),
].join('\n'))
const whatsappHref = computed(() => `https://wa.me/${props.phone.replace(/\D/g, '')}?text=${encodeURIComponent(summary.value)}`)
const emailHref = computed(() => `mailto:${props.email}?subject=${encodeURIComponent(`${isCall.value ? 'Discovery call' : 'Enquiry'}: ${form.name.trim()}`)}&body=${encodeURIComponent(summary.value.replace(/\n/g, '\r\n'))}`)

function openApp(via: 'whatsapp' | 'email') {
  touched.value = true
  if (!valid.value) return
  if (via === 'whatsapp') window.open(whatsappHref.value, '_blank', 'noopener')
  else window.location.href = emailHref.value
  status.value = 'sent'
}

async function submit() {
  if (!leadBackend) return openApp('whatsapp')
  touched.value = true
  if (!valid.value || status.value === 'sending') return

  status.value = 'sending'
  try {
    await $fetch('/api/enquiry', { method: 'POST', body: { ...form, phone: isCall.value ? form.phone : '', callTime: isCall.value ? form.callTime || callTimes[0] : '' } })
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
    <div v-if="status === 'sent' && !leadBackend" class="rounded-2xl border border-line bg-panel px-6 py-12 text-center" role="status">
      <p class="m-0 font-display text-[1.5rem] font-semibold">One last step: press send.</p>
      <p class="mx-auto mt-2 max-w-[44ch] text-muted">Your message is written and ready in the app that just opened. We only get it once you send it there.</p>
      <p class="m-0 mt-6 text-[15px] text-muted">Nothing opened? Try again:</p>
      <div class="mt-3 flex flex-wrap justify-center gap-3">
        <UiBaseButton :href="whatsappHref" variant="ghost"><UiAppIcon name="whatsapp" class="size-4 text-active" /> WhatsApp</UiBaseButton>
        <UiBaseButton :href="emailHref" variant="ghost"><UiAppIcon name="mail" class="size-4 text-wp-soft" /> Email</UiBaseButton>
      </div>
      <button type="button" class="mt-5 cursor-pointer text-sm text-wp-soft underline underline-offset-4" @click="status = 'idle'">Edit my message</button>
    </div>

    <div v-else-if="status === 'sent'" class="rounded-2xl border border-line bg-panel px-6 py-12 text-center" role="status">
      <div class="mx-auto grid size-14 place-items-center rounded-2xl bg-active/15 text-active">
        <UiAppIcon name="check" class="size-6" />
      </div>
      <p class="m-0 mt-5 font-display text-[1.5rem] font-semibold">{{ isCall ? 'Call request received.' : 'Enquiry received.' }}</p>
      <p class="mx-auto mt-2 max-w-[40ch] text-muted">
        Thanks, {{ form.name.trim().split(' ')[0] }}. {{ isCall ? `We'll contact you at ${form.phone} or ${form.email} to confirm a time.` : `You'll get a reply at ${form.email}.` }}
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
      <label v-if="leadBackend" :class="label">Work email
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
      <label :class="[label, { 'col-span-full': !leadBackend && !isCall }]">What do you need?
        <select v-model="form.topic" name="topic" :class="field" class="border-line">
          <option v-for="o in topics" :key="o">{{ o }}</option>
        </select>
      </label>
      <template v-if="isCall">
        <label v-if="leadBackend" :class="label">Phone or WhatsApp
          <input
            v-model="form.phone"
            name="phone"
            type="tel"
            autocomplete="tel"
            maxlength="30"
            required
            :class="[field, touched && errors.phone ? 'border-danger' : 'border-line']"
            :aria-invalid="touched && !!errors.phone"
            aria-describedby="cf-phone-err"
          >
          <span id="cf-phone-err" class="font-body text-[13px] tracking-normal text-danger empty:hidden">{{ touched ? errors.phone : '' }}</span>
        </label>
        <label :class="label">Best time to call
          <select v-model="form.callTime" name="callTime" :class="field" class="border-line">
            <option v-for="(o, i) in callTimes" :key="o" :value="i ? o : ''">{{ o }}</option>
          </select>
        </label>
      </template>
      <label :class="label" class="col-span-full">{{ isCall ? 'What problem should we look at?' : 'Tell us about the project' }}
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
      >{{ status === 'sending' ? 'Sending…' : !leadBackend ? 'Send on WhatsApp →' : isCall ? 'Request my call →' : 'Send enquiry →' }}</button>
      <p v-if="status === 'error'" class="col-span-full m-0 text-center text-sm text-danger" role="alert">
        Couldn't send: {{ errorMessage }} Please email {{ email }} directly.
      </p>
      <p class="col-span-full m-0 mt-1 text-center text-[13px] text-muted">
        <template v-if="!leadBackend">
          Don't use WhatsApp? <button type="button" class="cursor-pointer text-wp-soft underline underline-offset-4" @click="openApp('email')">Send by email instead</button>
        </template>
        <template v-else>Or write to <a :href="`mailto:${email}`" class="text-wp-soft underline underline-offset-4">{{ email }}</a></template>
      </p>
    </form>
  </div>
</template>
