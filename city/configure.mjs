import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const mode=process.argv[2]
assert(['production','development'].includes(mode))
const prod=mode==='production'
const config=JSON.parse(readFileSync('wrangler.json','utf8'))
const env=process.env
const name='ambajogai-'+mode
const uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i
assert(uuid.test(env.D1_ID)&&uuid.test(env.OTHER_D1_ID)&&env.D1_ID!==env.OTHER_D1_ID,'Set distinct D1_ID and OTHER_D1_ID')
assert(env.TURNSTILE_SITE&&env.PUBLIC_CONTACT&&/^[-+.\w]+@[-.\w]+$/.test(env.PUBLIC_CONTACT),'Public widget and contact required')
config.name=name
config.workers_dev=!prod
config.vars={MODE:mode,SMS_PROVIDER:'msg91',SMS_DAILY_LIMIT:prod?'500':'25',TURNSTILE_SITE:env.TURNSTILE_SITE,PUBLIC_CONTACT:env.PUBLIC_CONTACT,SEARCH_CONSOLE:env.SEARCH_CONSOLE||''}
config.d1_databases=[{binding:'DB',database_id:env.D1_ID,database_name:name}]
config.r2_buckets=[{binding:'MEDIA',bucket_name:name+'-media'}]
config.queues={producers:[{binding:'MAINTENANCE',queue:name+'-maintenance'}],consumers:[{queue:name+'-maintenance',max_batch_size:5,max_retries:3,dead_letter_queue:name+'-failed'}]}
config.triggers={crons:['13 * * * *']}
if(prod)config.routes=['ambajogai.com','www.ambajogai.com'].map(pattern=>({pattern,custom_domain:true}))
writeFileSync('runtime.json',JSON.stringify(config,null,2))
