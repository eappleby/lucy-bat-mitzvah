<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { supabase } from '../lib/supabase.js'
import { SITE_URL } from '../../shared/public-config.js'
import { store, toast, failed, loadHouseholds, loadEmailLog, addressStatus, hasAddress, statusLabel, formatWhen, formatDay, plural } from './store.js'
import { buildContactEmail, buildSaveTheDateEmail, hasInfo } from './emailTemplate.js'
import { copy } from '../content.js'

const props = defineProps({ userEmail: { type: String, default: '' } })

const status = ref(null) // { configured, from } once the server answers
const statusError = ref('')
// first: the contact info email. followup: a reminder for households that got it and have not answered.
// savedate: the save the date.
const kind = ref('first')
const followUp = computed(() => kind.value === 'followup')
const saveDate = computed(() => kind.value === 'savedate')
const audience = ref('unsent')
const picked = ref(new Set())
const previewId = ref(null)
const sending = ref(false)
const confirmSend = ref(false)
const results = ref(null)
// For each email, one subject for households we have info for and another for those we don't.
const subjects = reactive({
  first: { check: copy.contact.subjectCheck, fresh: copy.contact.subjectNew },
  followup: { check: copy.contact.followUp.subjectCheck, fresh: copy.contact.followUp.subjectNew },
  savedate: { check: copy.saveTheDate.subject, fresh: copy.saveTheDate.subject },
})
const subjectFor = (h) => (hasInfo(h) ? subjects[kind.value].check : subjects[kind.value].fresh)
const build = (household) =>
  saveDate.value
    ? buildSaveTheDateEmail({ household, origin, subject: subjectFor(household) })
    : buildContactEmail({ household, origin, subject: subjectFor(household), followUp: followUp.value })

const origin = SITE_URL

const audiences = {
  first: [
    ['unsent', 'Not emailed yet'],
    ['unanswered', 'Has not confirmed their info'],
    ['all', 'Everyone with an email'],
  ],
  followup: [
    ['noanswer', 'No answer yet'],
    ['needed', 'Needs address'],
    ['unconfirmed', 'Has address, not confirmed'],
  ],
  savedate: [
    ['stdunsent', 'No save the date yet'],
    ['stdnoaddress', 'No save the date yet, no mailing address'],
    ['stdall', 'Everyone with an email'],
  ],
}

function inAudience(h, a) {
  if (!h.email) return false
  const s = addressStatus(h)
  if (a === 'unsent') return !h.address_request_sent_at
  if (a === 'unanswered') return s !== 'confirmed'
  if (a === 'all' || a === 'stdall') return true
  if (a === 'stdunsent') return !h.save_the_date_sent_at
  if (a === 'stdnoaddress') return !h.save_the_date_sent_at && !hasAddress(h)
  // Follow ups go only to households that already got the first email and have not answered.
  if (!h.address_request_sent_at || s === 'confirmed') return false
  return a === 'noanswer' || s === a
}
const countFor = (a) => store.households.filter((h) => inAudience(h, a)).length
const candidates = computed(() => store.households.filter((h) => inAudience(h, audience.value)))
// Answers from the shared /address form that are not matched to a household yet.
const unmatched = computed(() => store.submissions.filter((s) => s.status === 'new').length)

// Follow ups already sent, by household id: { count, last }.
const followUps = ref({})
async function loadFollowUps() {
  const { data, error } = await supabase
    .from('email_log')
    .select('household_id, created_at')
    .eq('kind', 'contact-followup')
    .is('error', null)
  if (failed(error, 'load the follow ups')) return
  const out = {}
  for (const r of data) {
    if (!r.household_id) continue
    const o = (out[r.household_id] ||= { count: 0, last: null })
    o.count++
    if (!o.last || r.created_at > o.last) o.last = r.created_at
  }
  followUps.value = out
}
const recipients = computed(() => candidates.value.filter((h) => picked.value.has(h.id)))
const noEmail = computed(() => store.households.filter((h) => !h.email && addressStatus(h) !== 'confirmed').length)
const noEmailNoSaveDate = computed(() => store.households.filter((h) => !h.email && !h.save_the_date_sent_at).length)
const previewHousehold = computed(
  () => store.households.find((h) => h.id === previewId.value) || candidates.value[0] || store.households.find((h) => h.email) || null,
)
const preview = computed(() => (previewHousehold.value ? build(previewHousehold.value) : null))

watch(kind, (k) => (audience.value = audiences[k][0][0]))
watch(audience, () => {
  picked.value = new Set()
  confirmSend.value = false
})

function pickAll(on) {
  picked.value = new Set(on ? candidates.value.map((h) => h.id) : [])
  confirmSend.value = false
}
function toggle(id) {
  const next = new Set(picked.value)
  next.has(id) ? next.delete(id) : next.add(id)
  picked.value = next
  confirmSend.value = false
}

async function api(method, body) {
  const { data } = await supabase.auth.getSession()
  const res = await fetch('/api/send-email', {
    method,
    headers: { Authorization: `Bearer ${data.session?.access_token}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  const type = res.headers.get('content-type') || ''
  if (!type.includes('json')) throw new Error('The email service is not running here. It works on the deployed site, or locally with "npm run preview:cf".')
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'The email service returned an error.')
  return json
}

onMounted(async () => {
  loadFollowUps()
  try {
    status.value = await api('GET')
  } catch (e) {
    statusError.value = e.message
  }
})

async function sendTest() {
  if (!preview.value) return
  sending.value = true
  try {
    const msg = { ...preview.value, to: props.userEmail, subject: `Test: ${preview.value.subject}` }
    const out = await api('POST', { messages: [msg] })
    out.results[0].ok ? toast(`Test sent to ${props.userEmail}`) : toast(`CloudMailin said: ${out.results[0].error}`, 'error')
  } catch (e) {
    toast(e.message, 'error')
  }
  sending.value = false
}

async function sendAll() {
  if (!confirmSend.value) return (confirmSend.value = true)
  confirmSend.value = false
  sending.value = true
  // Build every message before sending so the subjects and kind can't change partway.
  const list = recipients.value.map((h) => ({ h, msg: build(h) }))
  const sentKind = list[0]?.msg.tag
  const all = []
  try {
    for (let i = 0; i < list.length; i += 25) {
      const chunk = list.slice(i, i + 25)
      const out = await api('POST', { messages: chunk.map((c) => c.msg) })
      out.results.forEach((r, j) => all.push({ household: chunk[j].h, msg: chunk[j].msg, ...r }))
    }
  } catch (e) {
    toast(e.message, 'error')
  }
  if (all.length) {
    const log = all.map((r) => ({
      household_id: r.household.id, kind: r.msg.tag, to_email: r.household.email,
      subject: r.msg.subject, postmark_id: r.id || null, error: r.ok ? null : r.error,
    }))
    failed((await supabase.from('email_log').insert(log)).error, 'write the email log')
    const okIds = all.filter((r) => r.ok).map((r) => r.household.id)
    if (okIds.length) {
      const now = new Date().toISOString()
      // The save the date keeps the first date it went out (by mail or email); the email log has every send.
      const { error } = sentKind === 'save-the-date'
        ? await supabase.from('households').update({ save_the_date_sent_at: now }).in('id', okIds).is('save_the_date_sent_at', null)
        : await supabase.from('households').update({ address_request_sent_at: now }).in('id', okIds)
      failed(error, 'save when they were emailed')
    }
    await Promise.all([loadHouseholds(), loadFollowUps(), loadEmailLog()])
    results.value = all
    picked.value = new Set()
    toast(`Sent ${okIds.length} of ${all.length}`)
  }
  sending.value = false
}
</script>

<template>
  <section>
    <div class="atools"><h2>Email</h2></div>
    <p v-if="saveDate" class="ahint">The save the date shows the card, greets the main contact by first name, and links to the animated save the date. If we don't have their mailing address, it asks them to add it so they get the invitation. Sending it marks the date on the Guest list, where you can also mark cards you mailed.</p>
    <p v-else class="ahint">Each household gets its own email showing what we have for them (address, phone, email, family). If everything is there, it asks "Still correct?" with Confirm info and Update info buttons. If something is missing, it marks it and asks them to add it. Every answer is saved to the guest list.</p>
    <p v-if="followUp" class="ahint">The follow up is a short personal note in plain text (no HTML, which helps with spam filters). It greets the main contact by first name and shows only the address and phone. If both are there it asks them to confirm or update; if either is missing it asks them to reply with it or fill out the form. Replies come to your inbox, so add those to the guest list by hand. It only goes to households that already got the first email and have not confirmed or sent their info.</p>

    <p v-if="status?.configured" class="anote anote--ok">CloudMailin is connected. Emails go out from {{ status.from }}.</p>
    <div v-else-if="status" class="anote anote--warn">
      CloudMailin is not connected yet. In Cloudflare Pages, open Settings, then Variables and Secrets, and add
      <code>CLOUDMAILIN_SMTP_URL</code> (as a secret) and <code>EMAIL_FROM</code>, then redeploy.
    </div>
    <p v-else-if="statusError" class="anote anote--warn">{{ statusError }}</p>
    <p v-if="status?.testMode" class="anote anote--warn">CloudMailin test mode is on. Messages are checked but not delivered.</p>

    <div class="aemail">
      <div class="aemail__side">
        <form class="apanel" @submit.prevent>
          <label class="afield"><span>Which email</span>
            <select v-model="kind" :disabled="sending">
              <option value="first">First email</option>
              <option value="followup">Follow up for no answer ({{ countFor('noanswer') }})</option>
              <option value="savedate">Save the date ({{ countFor('stdunsent') }} not sent)</option>
            </select>
          </label>
          <label class="afield"><span>Subject when we have their {{ saveDate ? 'address' : 'info' }}</span><input v-model="subjects[kind].check" /></label>
          <label class="afield"><span>Subject when we don't</span><input v-model="subjects[kind].fresh" /></label>
          <div class="atools">
            <span class="atools__gap"></span>
            <button type="button" class="abtn abtn--small" :disabled="sending || !status?.configured || !preview" @click="sendTest">Send this preview to {{ userEmail }}</button>
          </div>
        </form>

        <div class="atools">
          <h3>Who gets it</h3>
          <select v-model="audience" aria-label="Which households" :disabled="sending">
            <option v-for="[value, label] in audiences[kind]" :key="value" :value="value">{{ label }} ({{ countFor(value) }})</option>
          </select>
        </div>
        <div class="atools">
          <button class="abtn abtn--small" :disabled="!candidates.length" @click="pickAll(true)">Select all {{ candidates.length }}</button>
          <button class="abtn abtn--small abtn--quiet" @click="pickAll(false)">Clear</button>
          <span class="atools__gap"></span>
          <button class="abtn abtn--primary" :disabled="sending || !recipients.length || !status?.configured" @click="sendAll">
            {{ sending ? 'Sending' : confirmSend ? `Yes, email ${plural(recipients.length, 'household')} now` : `Send to ${plural(recipients.length, 'household')}` }}
          </button>
        </div>
        <p v-if="saveDate && noEmailNoSaveDate" class="ahint">{{ plural(noEmailNoSaveDate, 'household') }} without a save the date {{ noEmailNoSaveDate === 1 ? 'has' : 'have' }} no email on file. Mark them on the Guest list once you mail or text it.</p>
        <p v-else-if="!saveDate && noEmail" class="ahint">{{ plural(noEmail, 'household') }} that {{ noEmail === 1 ? 'has' : 'have' }} not confirmed {{ noEmail === 1 ? 'has' : 'have' }} no email on file. Text them their personal link from the Guest list tab.</p>
        <p v-if="followUp && unmatched" class="anote anote--warn">{{ plural(unmatched, 'answer') }} from the shared form {{ unmatched === 1 ? 'is' : 'are' }} waiting in the Inbox. Save {{ unmatched === 1 ? 'it' : 'them' }} to a household first so no one who already answered gets a reminder.</p>
        <p v-if="saveDate && unmatched" class="anote anote--warn">{{ plural(unmatched, 'answer') }} from the shared form {{ unmatched === 1 ? 'is' : 'are' }} waiting in the Inbox. Save {{ unmatched === 1 ? 'it' : 'them' }} to a household first so no one who already sent an address is asked for it again.</p>

        <div v-if="!candidates.length" class="aempty">
          <h2>No one to email in this group</h2>
          <p v-if="followUp">Everyone in this group who got the first email has answered.</p>
          <p v-else-if="saveDate && audience !== 'stdall'">Everyone in this group with an email has a save the date.</p>
          <p v-else>Households need an email address on the Guest list tab to appear here.</p>
        </div>
        <div v-else class="atable-wrap">
          <table class="atable">
            <thead><tr><th></th><th>Household</th><th>Info</th><th>{{ saveDate ? 'Save the date' : 'Last emailed' }}</th><th v-if="followUp">Follow ups sent</th></tr></thead>
            <tbody>
              <tr v-for="h in candidates" :key="h.id" :class="{ 'is-previewed': previewHousehold?.id === h.id }" @click="previewId = h.id">
                <td><input type="checkbox" :checked="picked.has(h.id)" :aria-label="'Email ' + h.name" @click.stop="toggle(h.id)" /></td>
                <td><strong>{{ h.name }}</strong><small>{{ h.email }}</small></td>
                <td><span class="achip" :class="'achip--' + addressStatus(h)">{{ statusLabel[addressStatus(h)] }}</span></td>
                <td v-if="saveDate">
                  {{ h.save_the_date_sent_at ? formatDay(h.save_the_date_sent_at) : 'Not sent' }}
                  <small v-if="store.emailed[h.id]?.['save-the-date']">Emailed {{ formatWhen(store.emailed[h.id]['save-the-date']) }}</small>
                </td>
                <td v-else>{{ h.address_request_sent_at ? formatWhen(h.address_request_sent_at) : 'Never' }}</td>
                <td v-if="followUp">{{ followUps[h.id]?.count || 'None' }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="results" class="apanel">
          <h3>Last send</h3>
          <p v-for="r in results" :key="r.household.id" class="acard__meta">
            {{ r.household.name }} ({{ r.household.email }}): {{ r.ok ? 'sent' : 'failed, ' + r.error }}
          </p>
        </div>
      </div>

      <div class="aemail__preview">
        <h3>Preview{{ previewHousehold ? ': ' + previewHousehold.name : '' }}</h3>
        <p class="ahint">Click a row to preview that household's email.</p>
        <iframe v-if="preview?.html" class="aemail__frame" :srcdoc="preview.html" title="Email preview"></iframe>
        <pre v-else-if="preview" class="aemail__frame aemail__text">{{ preview.text }}</pre>
        <div v-else class="aempty"><p>Add a household with an email to see a preview.</p></div>
      </div>
    </div>
  </section>
</template>
