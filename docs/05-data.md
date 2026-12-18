# Relational design
```mermaid
erDiagram
  USERS ||--o{ USER_ROLES : holds
  ROLES ||--o{ USER_ROLES : grants
  ROLES ||--o{ ROLE_PERMISSIONS : maps
  USERS ||--o{ SESSIONS : owns
  USERS ||--o{ SUBMISSIONS : creates
  LOCATIONS ||--o{ SUBMISSIONS : places
  CATEGORIES ||--o{ SUBMISSIONS : classifies
  SUBMISSIONS ||--o{ HISTORY : versions
  SUBMISSIONS ||--o{ MEDIA : owns
  SUBMISSIONS ||--o{ REPORTS : receives
  USERS ||--o{ SAVED : saves
  SUBMISSIONS ||--o{ SAVED : referenced
  USERS ||--o{ NOTIFICATIONS : receives
  USERS ||--o{ AUDIT : acts
```
Use UUIDs for externally supplied keys and UTC epoch seconds. Unique mobile and slug. One account profile per user. Store small type-specific attributes as a validated JSON object, common sortable fields in columns. A listing is its own submission. Link offers to approved business parents. Reuse the category tree for job, news and business subtypes. Locations have a parent covering country, state, district, city, locality and village. Language variants travel with revisions. Separate home configuration, aggregate activity and authorization data from publishable text. Approval history is immutable. Never store raw OTPs or session tokens. Avoid cascading deletion of audit evidence. Expunge expired challenges and sessions regularly. Keep private object keys out of the public index.
