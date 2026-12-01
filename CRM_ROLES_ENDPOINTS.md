# CRM Roles & Endpoints Specification

This document defines the CRM role separation and the exact HTTP endpoints and WebSocket events each role requires.

---

## Roles Overview

| Role | Allowed CRM Pages |
| :--- | :--- |
| **crm finance management** | `crm/packages`, `crm/payments`, `crm/discounts`, `crm/costs` |
| **crm ad management** | `crm/advertises`, `crm/advertises/:id`, `crm/property-requests` |
| **crm support** | `crm/requests`, `crm/reports`, `crm/support` |
| **crm admin** | Full access (all CRM pages, including `crm/users`, `crm/consultants`, `crm/agencies`, `crm/categories`, `crm/locations`, `crm/locations/map`, `crm/forms`, `crm/feedback`) |

---

## 1. CRM Finance Management

**Pages:** `crm/packages`, `crm/payments`, `crm/discounts`, `crm/costs`

### Packages (`crm/packages`)
- `GET panel/packages` — List all credit/panel packages
- `GET panel/packages/:id` — Get package details
- `POST panel/packages` — Create a new package
- `PATCH panel/packages/:id` — Update an existing package
- `DELETE panel/packages/:id` — Delete a package

### Payments (`crm/payments`)
- `GET panel/payments` — List payments (supports `page`, `per_page`, `search`, `status`, `method`, `type`)

### Discounts (`crm/discounts`)
- `GET panel/discount-codes` — List discount codes
- `POST panel/discount-codes` — Create a discount code
- `PATCH panel/discount-codes/:id` — Update a discount code
- `PATCH panel/discount-codes/:id/status` — Toggle discount code status
- `DELETE panel/discount-codes/:id` — Delete a discount code
- `POST public/discount-codes/validate` — Validate a discount code

### Costs (`crm/costs`)
- `GET panel/advertise-checkout-products` — List ad checkout products/costs
- `PATCH panel/advertise-checkout-products/:slug` — Update product cost
- `PATCH panel/advertise-checkout-products/:slug/status` — Toggle product status

---

## 2. CRM Ad Management

**Pages:** `crm/advertises`, `crm/advertises/:id`, `crm/property-requests`

### Advertises (`crm/advertises`, `crm/advertises/:id`)
- `POST panel/advertise/list` — List/filter advertisements
- `GET panel/advertise/show/:id` — Get advertisement details
- `POST panel/advertise/create` — Create an advertisement
- `POST panel/advertise/update/:id` — Update an advertisement
- `POST panel/advertise/status/:id` — Update advertisement status
- `POST panel/agency/:agencyId/advertise/create` — Create an ad for an agency
- `POST panel/personal/:userId/advertise/create` — Create an ad for a personal user
- `POST me/img/upload/advertise` — Upload main ad image
- `POST me/img/upload/advertiseImg` — Upload gallery ad image
- `GET public/advertise-form` — Get ad form schema/fields

---

## 3. CRM Support

**Pages:** `crm/requests`, `crm/reports`, `crm/support`

### Support Requests & Chats (`crm/requests`, `crm/support`)
- `GET panel/support/requests` — List support requests
- `GET panel/support/chats` — List support chats
- `PATCH panel/support/requests/:requestId/assign` — Assign a support request
- `PATCH panel/support/requests/:requestId/status` — Update support request status
- `POST panel/support/requests/:requestId/messages` — Send a message in a support request

### Reports (`crm/reports`)
- `GET panel/advertise/report/list` *(fallback `POST panel/advertise/report/list` on 405)* — List advertisement reports
- `GET panel/chat/report/list` *(fallback `POST panel/chat/report/list` on 405)* — List chat reports

### WebSockets (`crm/requests`, `crm/support`)
- **Join thread:** `joinChatThread({ category: "support", threadId })`
- **Events:**
  - `chat:message:new` — New message received in the support thread
  - `chat:typing` — Typing indicator
  - `chat:error` — Socket error

---

## 4. CRM Admin (Super Admin)

Has access to all endpoints above, plus:

### Users (`crm/users`)
- `GET panel/user/list` — List users
- `POST panel/user/create` — Create user
- `POST panel/user/update/:id` — Update user
- `GET panel/user/status/:id` — Get user status
- `POST panel/user/authorize/:id` — Authorize/verify user
- `POST panel/user/charge-balance/:id` — Charge user wallet balance

### Consultants (`crm/consultants`)
- `GET panel/consultant/list` — List consultants
- `POST panel/consultant` — Create consultant
- `PATCH panel/consultant/:id` — Update consultant

### Agencies (`crm/agencies`)
- `GET panel/agency/list` — List agencies
- `POST panel/agency/create` — Create agency
- `POST panel/agency/update/:id` — Update agency
- `POST panel/agency/trusted/:id` — Toggle/set agency trusted status

### Categories & Locations (`crm/categories`, `crm/locations`, `crm/locations/map`)
- `GET panel/category/list` — List categories
- `POST panel/category/create` / `POST panel/category/update/:id` — Create/update category
- `GET panel/city/list` — List cities
- `POST panel/city/create` / `POST panel/city/update/:id` — Create/update city
- `DELETE panel/city/delete/:id` — Delete city
- `GET panel/neighborhood/list` — List neighborhoods
- `POST panel/neighborhood/create` / `POST panel/neighborhood/update/:id` — Create/update neighborhood
- `DELETE panel/neighborhood/delete/:id` — Delete neighborhood
- `GET panel/neighborhood/sub-neighborhood/list` — List sub-neighborhoods
- `POST panel/neighborhood/sub-neighborhood/create` — Create sub-neighborhood
- `POST panel/neighborhood/sub-neighborhood/update/:id` — Update sub-neighborhood
- `DELETE panel/neighborhood/sub-neighborhood/delete/:id` — Delete sub-neighborhood
