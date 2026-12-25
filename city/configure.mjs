import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const mode=process.argv[2]
assert(['production','development'].includes(mode),'Mode must be production or development')
const prod=mode==='production'
const config=JSON.parse(readFileSync('wrangler.json','utf8'))
const env=process.env
const name='ambajogai-'+mode
const uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i
assert(uuid.test(env.D1_ID)&&uuid.test(env.OTHER_D1_ID)&&env.D1_ID!==env.OTHER_D1_ID,'Set distinct D1_ID and OTHER_D1_ID')
assert(env.PUBLIC_CONTACT&&/^[-+.\w]+@[-.\w]+$/.test(env.PUBLIC_CONTACT),'Valid PUBLIC_CONTACT email required')
if(prod)assert(env.TURNSTILE_SITE,'TURNSTILE_SITE is required in production')

const emailProvider=(env.EMAIL_PROVIDER||'').trim().toLowerCase()
assert(['','resend','brevo'].includes(emailProvider),'EMAIL_PROVIDER must be empty, resend, or brevo')
if(emailProvider)assert(env.EMAIL_FROM,'EMAIL_FROM is required when EMAIL_PROVIDER is set')

const smsProvider=(env.SMS_PROVIDER||'').trim().toLowerCase()
assert(['','msg91','none'].includes(smsProvider),'SMS_PROVIDER must be empty, none, or msg91')

const fbKey=(env.FIREBASE_API_KEY||'').trim()
const fbDomain=(env.FIREBASE_AUTH_DOMAIN||'').trim()
const fbProject=(env.FIREBASE_PROJECT_ID||'').trim()
const hasAnyFb=Boolean(fbKey||fbDomain||fbProject)
const hasAllFb=Boolean(fbKey&&fbDomain&&fbProject)
assert(!hasAnyFb||hasAllFb,'Set all three FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN and FIREBASE_PROJECT_ID together')
assert(hasAllFb||emailProvider||smsProvider==='msg91','Configure at least one sign-in provider (Firebase Google, Email OTP, or MSG91 SMS)')

config.name=name
config.workers_dev=!prod
config.vars={
 MODE:mode,
 SMS_PROVIDER:smsProvider==='msg91'?'msg91':'',
 SMS_DAILY_LIMIT:prod?'500':'25',
 EMAIL_PROVIDER:emailProvider,
 EMAIL_FROM:(env.EMAIL_FROM||'').trim(),
 EMAIL_DAILY_LIMIT:env.EMAIL_DAILY_LIMIT||'250',
 FIREBASE_API_KEY:fbKey,
 FIREBASE_AUTH_DOMAIN:fbDomain,
 FIREBASE_PROJECT_ID:fbProject,
 TURNSTILE_SITE:(env.TURNSTILE_SITE||'').trim(),
 PUBLIC_CONTACT:env.PUBLIC_CONTACT.trim(),
 SEARCH_CONSOLE:(env.SEARCH_CONSOLE||'').trim()
}
config.d1_databases=[{binding:'DB',database_id:env.D1_ID,database_name:name}]
config.r2_buckets=[{binding:'MEDIA',bucket_name:name+'-media'}]
// Queues require Workers Paid or explicit opt-in; default to hourly cron cleanup on Cloudflare Free plan.
if(env.ENABLE_QUEUES==='true'){
 config.queues={producers:[{binding:'MAINTENANCE',queue:name+'-maintenance'}],consumers:[{queue:name+'-maintenance',max_batch_size:5,max_retries:3,dead_letter_queue:name+'-failed'}]}
}else{
 delete config.queues
}
config.triggers={crons:['13 * * * *']}
if(prod)config.routes=['ambajogai.com','www.ambajogai.com'].map(pattern=>({pattern,custom_domain:true}))
writeFileSync(env.RUNTIME_OUT||'runtime.json',JSON.stringify(config,null,2))
