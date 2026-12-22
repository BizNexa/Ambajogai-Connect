# Operations budget • 18 December 2026
Example monthly workload across environments, before taxes. One million dynamic calls at 5 ms average CPU, 100 million rows read, one million rows written including indexes, 1 GB SQL, 8 GB R2 Standard, 100k writes and 1M reads, 10k small queue messages with three operations each. Static files are separate. Assume ordinary free DNS, Turnstile and included Workers metrics. No paid image transformations.
 
| Service | Monthly estimate and scaling unit |
|---|---|
| [Workers Paid](https://developers.cloudflare.com/workers/platform/pricing/) | $5 minimum including 10M requests and 30M CPU ms. Then $0.30 per million and $0.02 per million ms |
| [D1](https://developers.cloudflare.com/d1/platform/pricing/) | $0 incremental at example volume. Includes 25B reads, 50M writes, 5 GB. Excess $0.001/M reads, $1/M writes, $0.75/GB month |
| [R2](https://developers.cloudflare.com/r2/pricing/) | $0 incremental within 10 GB, 1M Class A and 10M Class B. Budget $0.0185/GB month beyond allowance for 2027, confirm transition date for existing subscriptions |
| [Queues](https://developers.cloudflare.com/queues/platform/pricing/) | $0 incremental within 1M operations then $0.40/M, retries count |
| [MSG91](https://msg91.com/in/pricing/otp) | 5,000 sends at ₹0.25 cost ₹1,250 plus applicable tax, ₹1,475 at 18%. Count resends and prepaid pack terms |
| [Alternative PostgreSQL](https://neon.com/pricing) | Launch example 100 CU-hours and 1 GB cost $10.95 additional before history and network. Hyperdrive is included in Workers Paid |
 
Example total $5 plus ₹1,475 per month assuming included GitHub Actions minutes and no paid DNS extras. Add actual domain renewal/12, sender registration fees, backup storage, CI overages and operator time separately. These depend on existing contracts. Track billed SMS attempts, Worker CPU, database growth, R2 operations and error rates weekly. Set provider spend alerts and SMS caps before opening registration.
