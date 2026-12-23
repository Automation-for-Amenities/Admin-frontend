# Approved additions to API Catalogue v1.0 (backend still to be built)
All use the standard envelope. 401 unauthenticated, 403 wrong role, 422 validation.
| Method and path | Role | Request | Response data | Other errors | Audit |
|---|---|---|---|---|---|
| GET /admin/printers | administrator | - | {printers:[Printer]} | - | - |
| POST /admin/printers | administrator | Printer without id | {printer} | 409 duplicate | admin_action |
| PATCH /admin/printers/{id} | administrator | Printer fields | {printer} | 404, 409 | admin_action |
| GET /admin/feedback?page&page_size | administrator | - | {entries:[{feedback_id,message,rating?,created_at}]} | - | - |
| POST /auth/change-password | any signed in | {current_password,new_password} | {access_token,refresh_token}; revokes other sessions | wrong current password is 422, not 401 | password_changed |

Printer bodies follow the backend DTOs: create {printer_id,name,queue_name,status,capabilities}; update {name,queue_name,status,enabled,capabilities}.
status is online, offline or disabled. The portal disables a printer through status.
Login and /auth/me return must_change_password. While true, the API rejects other actions with 403.
GET /admin/config adds pricing.rules and pricing.finishing_fees.
