# JM-EP01: Maintenance ticket management and lifecycle

Status (reviewed 2026-11-16): planned maintenance work only. The fourteen historical slices remain recorded below, but slice 10 (authentication/session enhancements) has been rolled back at the user's request. Separate price-fairness feedback is implemented and validated. JM-101 and JM-102 are partially implemented; JM-103–JM-106 retain audited foundations but their requested workflows are outstanding. The full epic is not implemented, deployed or QA-approved.

This plan covers JM-101 through JM-106 across jameen-api, resident-mobile-app, security-staff-mobile-app, jameen-meintence-staff-mobile-app and jameen-web-next. Requirements in the supplied stories are authoritative; PRD §7.2, §7.3, ROU-1 and additional policy details were supplied on 2026-11-15; the confirmed contracts and remaining decisions below supersede the original input list. Findings are based on inspected source, not live API verification.

## Current implementation progress

“Implemented” below means the listed code slice passed its recorded automated checks. It does not mean the whole story is complete or that production/device QA has passed. Detailed evidence and deployment limits are recorded in each slice below.

| Story | Implemented foundations and corrections | Still required for story completion |
| --- | --- | --- |
| JM-101 — Partial | Existing property/unit/type flag, request number, hierarchical company categories, SLA/pause data, cost and feedback; immutable actual reporter for new supported intake; reasoned priority history; Emergency priority; 12 non-destructive default categories; Common Area resident-charge safeguards; separate Resident price-fairness feedback | Structured location/type contract, Personal charging-policy snapshots/defaults, full source support, five photos or one video, voice description, followers/people/entry/payment/proof fields, feedback submitter identity and remaining field validation |
| JM-102 — Partial | Existing lifecycle/timeline; assigned-technician Accepted action and timestamp; explicit hold reason including approval/linked-ticket reasons; Personal-only auto-close/provenance; transactional validated/idempotent assignment; immutable per-offer acceptance-deadline snapshots; property-scoped skills/audited duty records and eligibility query; ordered pools/category routes; notification-driven ticket refresh; offer-bound decline with required reasons; acceptance-deadline timeout job; unique next-hop advance without invented equal-load tie-break | Scheduled/two-party visit agreement; equal-load tie-break decision; pool exhaustion supervisor ownership; zone/emergency on-call and duty/attendance integration; supervisor/vendor acceptance; Resident not available rescheduling; resolution outcomes/proof; closure permissions; Common Area confirmation escalation; rework dispatch |
| JM-103 — Outstanding | Existing cancellation/reopen endpoints, reopen counter and legacy accounting | On-my-way milestone, visit-charge consent/dispute, cancellation delivery/pass withdrawal, configurable 0–30-day rework and free reopening, linked new ticket outside window, same-worker return and second-reopen escalation |
| JM-104 — Outstanding | Generic resolution and actual-cost fields | All four outcome workflows, proof policy, trade routing, cause location and supervisor confirmation/rejection, conversion/linked-flat cases |
| JM-105 — Outstanding | Company categories and property scope | Shared Resident/Security structured duplicate search, three matching tickets/photos, following, follower delivery and 48-hour issue-report escalation |
| JM-106 — Outstanding | Existing category edits and history | Explicit relationships, supervisor linking/merging/splitting, participant transfer, reasoned reclassification and cause decisions |

### Immediate delivery sequence

Scope correction: finish the original P0 workflows with the simplest sufficient implementation. Do not add unrelated authentication refactors or optional product features. The earlier session infrastructure has been removed. Preserve existing behaviour and the validation/privacy/accounting safeguards required by the stories.


1. Completed foundation: per-assignment acceptance-deadline snapshots (slice 12). Automatic expiry/rerouting remains disabled until the following routing prerequisites are ready.
2. Completed foundation: property-scoped worker skills, audited duty/unavailability and a fail-closed eligibility query (slice 13). Slice 14 adds ordered category/pool configuration and separate Emergency route records, with tower overrides derived from existing flat/building data. Zone/structured Common Area routing and authorised duty-management/attendance integration remain outstanding.
3. Completed foundation: offer-bound decline and timeout processing (slice 15). Decline requires Busy / Not my skill / Off duty / Other. Acceptance is blocked after the offer deadline. Timeout job closes expired offers. Next-hop advances only when a uniquely selectable candidate exists; equal-load staff ties and exhausted pools release the ticket to Raised without inventing supervisor ownership or a tie-break. Maintenance decline UI is included in this slice.
4. Complete exhaustion handling once supervisor ownership/scope is approved; then add PM routing configuration and enable automatic selection after the pending equal-load tie-break decision.
5. Continue scheduling, resolution/closure authority and proof, cancellation/rework, outcomes and duplicate/relationship workflows in the delivery order below.

Equal-load tie-breaking and supervisor identity/ownership remain decisions; the PRD's defined routing order, duty rules and timeout defaults do not need reconfirmation. Current legacy no-property staff access is a compatibility rule, not evidence of routing eligibility.

### Baseline audit findings and their current disposition

The numbered findings below originated in the initial audit. Items corrected by later slices are explicitly identified; they are not all outstanding defects.

1. At audit time, AutoCloseJob selected every resolved ticket, including Common Area, and did not mark automatic closure. The first implementation slice corrects selection, rechecks eligibility under a lock and records provenance. The specified rule is Personal-only auto-close, with a separate Common Area supervisor escalation.
2. Corrected in slices 2/5: Emergency was appended without renumbering legacy priorities, and changed priorities require a reason with timeline history. Full routing and charging policies remain separate.
3. Partially corrected in slice 7: Accepted and accepted_at are implemented for assigned staff. Scheduled remains absent. Acknowledged is distinct from acceptance; legacy direct start/resolve paths remain for compatibility.
4. Partially corrected in slice 6: hold requires an explicit valid reason, with approval and linked-ticket reasons added. Resident not available plus resident rescheduling remains outstanding.
5. Reopen currently transitions from Resolved only. It has no configurable closed-ticket rework window or free-rework enforcement.
6. One image-only attachment (1MB) is enforced in the backend, while Resident attachment helpers accept a different set/limit. Neither contract satisfies the supplied photo/video requirement.
7. Partially corrected in slice 4: model/accounting safeguards prohibit new Common Area resident charges. Personal charging defaults/policy, visit-charge approval and historical reversals remain outstanding.
8. Security ticket creation requires a unit. Its property resolution follows the unit-type relation rather than consistently using the canonical building property.
9. Corrected for new supported intake in slice 8: immutable raised_by records the authenticated reporter independently of the affected Member. Historical rows are not guessed/backfilled; unsupported source/authentication workflows remain outstanding.
10. Resident request writes currently permit status. Lifecycle roles and proof/consent rules must be protected against generic update endpoints, not only action buttons.
11. Feedback creation can close a request directly; legacy completed/close/cancel routes and jobs must also pass through the same guarded transition services.
12. At audit time, category reseeding overwrote category attributes; the third slice now preserves existing categories. Add missing defaults without replacing a society's customisations.
13. asset_id already exists and can mark a request as Common Area. v1 intake must not introduce new asset assignments, while historical asset links must be preserved safely.
14. Maintenance API request visibility excludes Closed/Cancelled. Historical access and links need deliberate policy rather than exposing previously inaccessible records indiscriminately.

## Design and compatibility principles

- Keep Rails as the authority for allowed transitions, actor permissions, money and time windows. Return allowed actions and applicable policy requirements to clients.
- Preserve existing numeric status, source, hold and priority values. Add new values; provide legacy aliases/versioned response fields where needed. Never silently map High to Emergency.
- Store policy snapshots or versions where billing/rework decisions must remain reproducible. Existing tickets must not acquire retrospective charges or new mandatory proof silently.
- Add nullable fields/child tables first. Backfill in bounded batches; only tighten constraints after data review and all client rollout gates pass.
- Use server timestamps and property time zones. Keep deadlines in UTC and define boundary comparisons consistently.
- Lock the ticket and relevant assignment/charge/relationship rows for concurrent actions. Require idempotency keys for creation, approvals, callbacks and multi-ticket operations.
- Commit state and durable notification intent atomically; dispatch after commit with retries and event-recipient deduplication. A notification failure cannot roll back a completed financial decision or create duplicate charges.
- Return forbidden/stale-state responses explicitly; clients refetch authoritative detail rather than fabricate success.

## JM-101: proposed model changes

Use normalised associations for repeating/history-bearing data rather than one unvalidated JSON payload.

| Data | Proposed representation / rules |
| --- | --- |
| ID | Keep database identity and existing request_number; define user-visible uniqueness scope and enforce concurrent generation at database level |
| Type | Explicit Personal/Common Area contract, retaining is_common_area as a compatibility projection during rollout |
| Category | Existing hierarchical Category; validate parent/child/company consistency; distinguish tower-wide vs local matching configuration |
| Source | Append SMS link, migrated register and explicit security/supervisor sources without renumbering; technician P1 and system P2 are roadmap stages, not enabled P0 creation routes |
| Reporter | Immutable polymorphic raised_by; affected resident/flat stored separately; backfill reporter only where evidence is reliable |
| Description | Text, associated voice recording, or both; no classification service is required merely to persist valid audio |
| Media | Separate intake media and proof-of-work attachments; enforce five photos OR one short video server-side; verify MIME/signature, size, duration and tenant ownership |
| Location | Personal: authorised flat and canonical building property. Common Area: authorised property/building/floor/area with validated relationships; matching must use structured IDs |
| Preferred slot | Personal-only proposal/confirmation with start/end, proposer, resident confirmer, timezone and status; slot history retained |
| People | Assignee through existing assignments, vendor attending person, followers, escalation supervisor, and actor identities |
| Relationships | Directed duplicate/split/cause/rework relationships plus symmetric related-ticket relationships; property/company access checks and cycle protection |
| Status/timers | Existing policy/pause logs extended to new states; audit time and actor for every event |
| Outcome | Fixed, No fault found, Needs another trade, Cause outside this flat; category/cause-location and supervisor decision records |
| Charges | Decimal labour/material/visit components, currency, payer/payee, approval and rejection evidence, zero-charge reason; derived total cannot be client-authoritative |
| Payment | Mode, receipt reference, paid-at and occupant confirmation; do not confuse a recorded payment with permission to debit an invoice |
| Entry | On-my-way, arrived/entry/exit timestamps, actor, verification method and verified/self-reported provenance |
| Proof | Before/after attachments with capture source and server upload time; client camera metadata alone is not strong evidence of capture authenticity |
| Feedback | Existing rating/comment extended with independent nullable price-fairness answer and submitter |
| Asset | Existing optional association retained for history; no new v1 asset selection or inferred asset assignment |

New Personal tickets use society charging policy; Common Area resident charge is prohibited at model/service and accounting layers. Common Area costs remain available for reporting. Rework must preserve previous charges for audit while setting incremental eligible rework charge to zero.

Default categories: Electrical, Plumbing, Carpentry, Lift, Civil/Masonry, Painting, Housekeeping, Pest control, Intercom/CCTV, Gym/Clubhouse, Garden, Other. Existing combined categories need a reviewed mapping; do not silently reclassify historical tickets. Seed by stable company-scoped code and preserve existing customised names/enabled state.

## JM-102/103: lifecycle, cancellation and rework

### State and role contract

- Raised is the presentation label for existing Requested during compatibility rollout; retain Draft and legacy Acknowledged for old records.
- Assignment creates an offer; acceptance and acknowledgement remain distinct. Only the assigned eligible worker or authorised supervisor acting on their behalf can accept.
- Decline requires Busy / Not my skill / Off duty / Other. Preserve decline reason/actor/time and prevent declining superseded offers.
- Route decline/timeout via ROU-1; do not invent worker eligibility or silently select any company technician.
- Scheduled is Personal-only and requires resident confirmation. Define permitted start exceptions explicitly from the complete PRD.
- On my way is a timestamped operational milestone distinct from the listed primary statuses. Its authorisation and cancellation boundary must be atomic.
- Hold requires an explicit supported reason. Resident not available creates a rescheduling request and notification; resume/start cannot pretend an unconfirmed new slot is agreed.
- Resolve requires an outcome and policy-dependent after-photo. Default after-photo requirement is true for newly enabled workflow tickets; optional note may be text or voice.
- Personal closure: raiser or registered same-flat occupant according to the agreed membership rule. Common Area closure: authorised supervisor. Reject self-closure by the worker, including feedback and legacy routes.
- Personal auto-close: configurable 48-hour default, resolved_at-based, marked with auto_closed/auto_closed_at and system actor provenance. Common Area never auto-closes; unresolved confirmation after 24 hours creates one escalation per resolution cycle.
- Common Area follower complaints do not directly reopen: authorised supervisor decides after escalation.

### Cancellation transaction

1. Authorise resident/supervisor and lock current ticket/milestone state.
2. Calculate visit charge from society policy and on-my-way timestamp, not client-supplied amount.
3. Before On my way, cancel at no charge. After it, show exact configured visit charge and record resident acceptance as approval.
4. If resident disputes charge, record the dispute and notify supervisor; preserve the cancellation request without inventing settlement liability. Final charge/cancellation semantics must be confirmed from the PRD.
5. Apply the same service when price is declined.
6. Withdraw associated gate pass and invalidate vendor access where required; notify worker, supervisor and relevant guard using durable idempotent events.
7. Prevent duplicate financial postings or stale approval of a changed amount.

### Rework transaction

- Configure integer rework_window_days in 0..30, default 7, measured from Closed time; allow the specified pre-closure rejection from Resolved.
- Within the window, reopen the original ticket, retain earlier resolution/closure/charge history, add no eligible rework charges, and restore the same worker.
- Preserve original worker identity even if the active assignment has changed. Escalate unavailable/ineligible-worker cases rather than bypassing eligibility.
- Reissue applicable vendor link/gate pass with new bounded access validity; do not reactivate an expired credential blindly.
- Outside the window, create one new ticket with a rework relationship and normal policy evaluation, protected by idempotency.
- Second reopening creates a supervisor escalation; avoid duplicate escalation on retry.

## JM-104: resolution outcomes

- Fixed: validate required after-proof, optional note, save outcome and move to Resolved.
- No fault found: save outcome and apply only configured visit-charge policy with required approval evidence; no fabricated work charge.
- Needs another trade: require an enabled company category; retain the visit and previous assignment history; route through the approved assignment policy.
- Cause outside this flat: worker submits structured cause location and finding. Resident cannot submit or confirm it. Do not bill/reclassify based on an unconfirmed finding.
- Supervisor confirms common-area cause: reclassify, prohibit resident charges, retain original reporter as follower and notify them; financial reversal rules for already-posted charges require confirmation.
- Supervisor confirms another-flat cause: authorised linked ticket for target flat, original On hold awaiting linked ticket; protect the other flat's private records and do not infer liability.
- Supervisor rejects: mandatory reason, timeline event and worker notification; keep original ticket and category/type intact until an authorised change.

## JM-105/106: duplicates, following and supervisor operations

- One duplicate-search service for Resident and Security entry points; scope to permitted property, open Common Area tickets and selected category. Match tower-wide categories by tower; local categories by tower/floor/area.
- Define nearby using approved structured-location rules; do not introduce arbitrary distance thresholds.
- Return at most three deterministic matches with authorised photo thumbnails and safe summaries; exclude private Personal data.
- Follow is unique per resident/ticket. Notify followers on status change and closure. A follower can report Still not fixed within 48 hours from closure; deduplicate repeated reports and escalate without granting closure/reopen authority.
- Separate-ticket creation stays available after duplicate suggestions; duplicate search is advisory, not a blocking uniqueness constraint.
- Link: validate relationship type and both tickets, protect cross-property/private-flat detail access, prevent self-links and cycles where applicable.
- Merge: supervisor-only locked transaction; reject invalid terminal/in-progress combinations until policy is specified, choose canonical ticket, transfer reporters/followers without duplicates, retain histories/media/charges, record redirect and notify participants. Never duplicate invoices or automatically expose a private Personal ticket to transferred Common Area followers.
- Reclassify: mandatory reason and actor, validate destination location/type/charging policy, preserve history and re-evaluate routing/SLA under the approved policy.
- Split: create child ticket(s) and relationship atomically, with explicit allocation of issue/category/location/media/assignment/charges. Retain original visit history and idempotency on retry; do not duplicate payment liabilities.

## Repository delivery order

1. **Contract and policy:** full PRD/ROU-1, permission matrix, schemas, event definitions and compatibility rollout plan.
2. **Backend foundation / JM-101:** additive migrations, tenant/location constraints, defaults, presenters, reporter/media/charge data contracts. Backfill dry-run and reconciliation report.
3. **Backend guarded lifecycle / JM-102:** accepted/scheduled/offers, resolution proof, closure authority and type-aware scheduled jobs. Route every legacy action and generic update through guards.
4. **Backend cancellation/rework / JM-103:** on-my-way boundary, consent/dispute, gate-pass integration, same-worker rework and time-window tests.
5. **Backend outcomes / JM-104:** proof, trade rerouting, cause proposals and supervisor decisions.
6. **Backend duplicate/relationship services / JM-105/106:** matching, followers, merge/split/reclassification, escalation delivery.
7. **PM Portal:** society policies, editable category scope, assignment management, escalation inbox, cause decisions, merge/link/split/reclassify and audit/charge reporting.
8. **Maintenance app:** new statuses/allowed actions, accept/decline, visit-slot proposal, on-my-way, entry/exit provenance, new hold reasons, camera proof, four outcomes and required reason inputs.
9. **Resident app:** Personal/Common Area creation/media/slots, duplicate suggestions/follow, scheduling confirmation, cancellation-price consent/dispute, occupant closure, rework, feedback/price fairness and follower issue reports.
10. **Security app:** Common Area structured intake, same duplicate search, correct property scope, cancellation/gate-pass notifications. P0 has no technician-created or system-created intake screens.
11. **Integration/release:** deploy additive backend first, enable upgraded workflows only for compatible clients/societies, run time-bound jobs and notification checks, then release clients and monitor.

## Test and release gates

- Every story has model/service tests, request authorisation tests and client action/validation tests tied to its acceptance criteria.
- Actor matrix: raiser, other registered occupant of same flat, resident in another flat/property/company, follower, assigned/unassigned worker, vendor, authorised/unauthorised supervisor, guard and system job.
- Boundary times: cancellation exactly at On my way; 48-hour auto-close/follower window; 24-hour Common Area escalation; rework days 0/7/30 and immediately before/at/after cutoff, in property time zone and DST changes.
- Concurrency: simultaneous close/reopen, cancellation/On my way, decline/accept/timeout, merge/follow/split, duplicate feedback, repeated job delivery and upload retries. No duplicate tickets, consent, invoices, passes or notifications.
- Financial invariants: Common Area never charges resident; zero-charge rework; visit charge only under valid policy/consent; no inferred cross-flat liability.
- Privacy: generic create/update cannot set arbitrary status/assignee/charges/property; attachment, follower, linked ticket and notification APIs do not leak private Personal records.
- Media: over limits, mixed photo/video, bad signatures, duration failures, camera permission denied, upload timeout and orphan cleanup.
- Migration: old status/filter integers, old single-photo payloads, historical categories/assets/charges and old clients remain readable without silently bypassing new rules.
- End-to-end: Resident/Security create -> PM assignment -> worker accept -> confirmed schedule -> work/hold -> outcome/proof -> correct closer -> notification/status/report consistency. Include every outcome, cancellation branch and repeated rework.
- Rollback: disable new intake/actions, retain additive data and prevent older binaries from mutating unsupported states. Do not roll back schema by deleting new tickets or financial evidence.

## Confirmed PRD rules (2026-11-15)

These rules are settled and must not be requested again as open decisions.

### Routing and duty

- Category-specific ordered worker pools; tower/zone overrides.
- Staff must be on duty for the society, skilled for the category and not within an unavailable period. Fewest open jobs wins among eligible staff; equal-load tie-break remains open.
- Vendor pools use admin-configured order and active status, not staff attendance.
- Per-offer defaults: Emergency 3 minutes, Urgent 5 minutes, Normal 15 minutes. These configurable acceptance timeouts are distinct from SLA response deadlines.
- Decline/timeout advances to the next eligible worker; exhausted pools escalate to supervisor. Emergency routing tries on-call technicians and emergency vendors first.
- Security attendance is authoritative for duty. Missing attendance permits logged/reported manual duty activation by the worker or supervisor. Duty and temporary unavailability are society-specific.

### Roles and escalation ownership

- Preserve the approved Admin, Committee, Facility Manager, Supervisor and Agency Supervisor permissions; do not introduce a new identity model implicitly.
- Committee sees complete Common Area records and limited Personal information unless escalated; restricted access is logged.
- Agency supervisors are limited to their own staff tickets and owned escalations.
- Escalations hand over at shift end; fallback is on-call supervisor then facility manager. Removing a worker's society access sends open tickets to supervisor while retaining history.
- Account provisioning, multi-role identity/switching, society scope and disabled-supervisor ownership remain explicit open decisions.

### Vendor web link (P0)

- SMS -> signed, ticket-scoped link -> mobile browser; first-open phone OTP verification. No P0 vendor app. WhatsApp delivery is P1.
- Accept/decline, ticket details/photos/chat, job status, itemised quote, after-proof, invoice photo/PDF and attendee name/phone/optional photo are required.
- Access expires on ticket closure and is reissued on reopening. Assignment changes and token revocation must not leak other jobs or private flats.
- Enforce at most 5 OTP attempts and 3 sends per number within 15 minutes, backed by shared atomic rate limits rather than client counters.
- Vendor link authentication is separate from SMS ticket-creation and price/payment approval links.

### Intake and media

- SMS ticket-creation authentication/expiry/issuer is still unspecified; do not apply price-approval link rules to intake.
- Register migration is supervisor intake of already-open complaints during the first two weeks after society go-live. Mark migrated and exclude from SLA reporting; original timestamps/unknown reporter/completeness/edit policy remain open.
- Voice notes: at most 2 minutes. Up to five photos OR one short video, phone-side photo compression, India storage and short-lived access links.
- Proof uses in-app camera; supervisor gallery exception only on a worker's behalf with a recorded reason.
- Sizes, codecs, video duration, compression target and retention [X months] remain open. No arbitrary limits are approved by this plan.
- Existing VoiceIntake is resident-bound, has a 5MB audio limit and a classification callback; this is not yet a compliant general ticket voice-note store. Audit duration validation, authorisation, retention and playback before reuse.
- Existing storage configuration is region/endpoint-driven. Do not claim India residency without deployment/storage evidence; never print credentials to verify it.

### Charges, approvals and payment

- Default Personal jobs charge the flat; society policy can exempt listed rate-card jobs or amounts. Settings/rate changes apply to new tickets; preserve the quote/policy snapshot for existing tickets.
- Visit fee defaults off; configured fee applies for No fault found or cancellation after On my way.
- Approver defaults tenant for rented flats, owner for owner-occupied, with per-flat owner override. Notify the other party without granting them decision authority. First eligible decision wins where multiple approvers are authorised.
- Price decline requires a reason, places ticket On hold, alerts supervisor, then permits revision or cancellation. Increased scope/price requires fresh approval. A Personal ticket cannot resolve without approved price or allowed zero-charge reason.
- Allowed zero-charge reasons: Rework, Cause outside this flat, No fault found, Covered by the society.
- Supervisor phone/in-person approval records occupant, method, reason, amount and time; send SMS with a 24-hour dispute link and separate reporting. Dispute start/delivery-failure/adjudication/work-continuation rules remain open.
- Payee: in-house -> society; agency -> society or agency by society contract; outside vendor -> vendor.
- P0 records Cash/UPI payment and occupant confirmation; mismatch escalates. Receipts identify ticket, lines, total, payee, mode, date and receipt number. Online collection is P1; maintenance-bill posting requires Open Question 3 approval.
- Existing ChargebackPoster posts to billing; do not extend or automatically enable that integration as a new P0 payment feature. Review existing behaviour during policy rollout.
- Post-payment/receipt/posted-bill reversal on reclassification or merge/split remains undefined; do not automatically refund, duplicate, erase or reallocate money.

### Duplicate and location semantics

- Tower -> Floor -> Area, using stable tenant-scoped IDs; category-configured tower-wide matching uses tower, local uses floor+area within the tower/property.
- Maximum three matching open Common Area tickets; follow or create separately. No geographic radius/adjacent-area inference.
- Renaming/moving areas and rerunning duplicate checks after relocation remain open.

### Security integration: two separate contracts

**SEC-2 vendor expected visitor:** created after outside-vendor acceptance, identifies attendee/vendor/ticket/location/time window. Scheduled -> agreed slot; unscheduled Common Area -> four hours from acceptance (configurable); Emergency -> immediate validity. End validity at slot end or closure, whichever is first. Withdrawal on cancellation, reissue on reopen. Guard entry/exit feed ticket timeline; guard attendee correction after calling vendor is audited.

**SEC-3 Personal flat-entry log:** In progress creates/links the existing daily-help record by flat/worker/ticket. Guard/resident visibility, Leaving flat writes exit, resolution fills missing exit, and missing exit after three hours alerts guard/supervisor. Reuse an already-created matching daily-help entry without duplicating it.

General visitor invite/recurring-pass primitives are candidates, not proof of SEC-2 compliance. Existing security shifts describe guard shifts, not demonstrated technician duty/skills or supervisor rota. No technical endpoint/event ownership contract has yet been approved.

Proposed contract review must cover ticket/assignment/visit-cycle IDs, pass or entry ID, tenant, attendee, UTC validity, verified/self-reported source, event ID/sequence, actor, version, idempotency, retry/reconciliation and durable withdrawal confirmation. Names/endpoints are proposals until implemented and reviewed. Failed integration stays visible as pending/failed, never falsely confirmed.

### Offline conflicts

- Preserve ordered offline actions and both conflicting actions in the timeline, alert supervisor, never merge conflicting prices and require fresh approval.
- Do not rank lifecycle strings/enum integers to infer furthest-forward: holds/resumes, reopening and cancellation create branches. Define valid transition/episode precedence before enabling this conflict-resolution policy.

## Remaining decisions, limited to genuine PRD gaps

1. Reconcile occupant closure across §7.1/§7.3/RES-6, including current versus creation-time membership and moves out/in.
2. Equal-load routing tie-break, supervisor identity/provisioning/multi-role/society scope, account disablement and operational directory/shift ownership.
3. SMS creation-link authentication/issuer/expiry/reuse, and migrated-register mandatory/original-time/verification/notification/edit rules.
4. Media sizes/codecs/video duration/compression and retention, deployment India-region evidence, and general voice-note storage contract.
5. Dispute clock/delivery failure/reviewer/work already started; already-approved/paid/receipted financial reversals; Open Question 3 billing decision.
6. Zero-day/exact-cutoff rework semantics (pre-closure rejection remains independent), area lifecycle, merge/split state/assignment/financial/participant rules and reopening merged tickets.
7. SEC-2/SEC-3 technical ownership/API/events/authentication/idempotency/retry/reconciliation and supervisor integration-failure queue ownership.
8. Outcome note inconsistency: supplied stories make voice/text note optional, while the lifecycle excerpt says after-photo and note. Keep the explicit optional-note requirement until Product reconciles it.

## First backend implementation slice

Personal-only automatic closure uses the existing configurable feedback_window_hours setting (48-hour default). The job excludes Common Area and the service rechecks type/status/time after acquiring a row lock. Automatic provenance fields and the status timeline distinguish system closure from manual confirmation. Invalid/non-positive configured periods fail closed rather than becoming zero-hour closure. Retry does not duplicate the close event or financial posting. No Common Area supervisor identity or escalation mechanism is guessed in this slice.

The additive migration must be deployed before application code. It does not infer which historical tickets were automatically closed. Production migration, device UI, Common Area 24-hour escalation, broader closure authorisation, rework and the remaining epic are outstanding.

### Validation for the first slice

- 41 job/model/history/accounting regression examples passed.
- 17 request examples passed across Maintenance Staff, Resident, Admin and Security portals.
- RuboCop passed for all six changed/new Ruby files; whitespace checks passed.
- New migration applied to the local test database only. Production migration and deployment have not been performed.
- Common Area exclusion, exact 48-hour boundary, configured window, malformed/zero/negative settings, missing resolution time, stale state/type, retry idempotency, manual-vs-automatic provenance and financial-posting failure rollback are covered.

This verifies the automatic-closure slice, not the full epic or physical-device behaviour.

## Second backend/client slice: priority-change reasons (JM-101)

Implemented server-side reason validation for changes to an existing ticket's priority. Initial priority selection at creation and no-op/unrelated edits do not require a change reason. An actual change records old/new priority, trimmed reason, actor and timestamp through the shared ticket timeline, inside the ticket update transaction. Failure to save the event rolls back the priority. The PM update endpoint locks/reloads the ticket so concurrent priority edits audit the actual preceding value. Successful saves clear the transient reason to prevent its reuse on a later change.

The PM Portal edit form asks for a reason only when priority differs from the loaded ticket, validates before submitting, and displays server field errors. Existing numeric enum values remain unchanged; Emergency priority and the other JM-101 fields are not implemented by this slice. Timeline event text is available to the existing client timelines without a new enum or schema migration.

The slice uses existing PM authorisation; it does not invent the unresolved supervisor identity model. Resident generic updates cannot supply the new reason parameter, so changing an existing priority without the required audit is rejected by model validation.

Validation: 63 backend regression examples passed across priority/model/history, auto-close, accounting and four portal APIs. RuboCop passed on all four Ruby files changed in this slice. PM form lint has no errors, with the existing options-loading effect dependency warning remaining. Whitespace checks passed. Browser/device interaction QA remains outstanding. No new migration is required for priority audit; the earlier automatic-closure migration remains part of the outstanding deployment.

Deploy the PM reason field alongside backend enforcement: older edit clients changing a priority without priority_change_reason will receive a validation error rather than silently bypassing the audit requirement.

## Third slice: society-customisable default categories (JM-101)

The seed data now provides all twelve required root categories for new societies. Electrical, Plumbing, Lift and Housekeeping retain their existing codes; Civil/Masonry uses the existing CIVIL code for new rows. Carpentry, Painting, Pest control, Intercom/CCTV, Gym/Clubhouse, Garden and Other are added. Extra legacy categories, General fallback and preventive-schedule categories remain available; no historical tickets are moved or deleted. Existing Civil & carpentry names are preserved in existing societies rather than silently renamed.

Category seeding now only inserts missing codes, preserving existing names, descriptions, parent choices, priority, sort order and enabled state (including customised subcategories). Newly inserted children under a disabled parent are disabled too. Seeding is serialised on the company row to avoid concurrent seed runs duplicating rows. Existing category administration remains usable; parent validation rejects cross-company category relationships.

Existing societies use the category-only backfill task, which does not reseed SLA policies, escalation matrices, charging settings or canned responses:

```bash
# Replace 123 with the intended company ID; run from jameen-api in the chosen environment.
COMPANY_ID=123 bundle exec rake maintenance:seed_categories
# Omit COMPANY_ID only when deliberately backfilling every company.
```

No new migration is required for this slice. No development/production society backfill has been run; tests use isolated test records. Root categories are keyed by company-scoped codes, so administrators should customise labels rather than rename system codes when preserving the seed identity is intended. The full older seed command still reseeds its non-category defaults; use the category-only task for category rollout.

This slice does not implement category routing pools, tower-wide duplicate configuration or the remaining ticket fields.

Validation for category slice: 25 examples passed across default seeding, category models, PM request authorisation, assignment and SLA policies. RuboCop passed all five changed Ruby files. The Rake task is registered, JSON parses correctly and whitespace checks pass. Coverage includes all twelve defaults, repeat backfill, customised/disabled categories and subcategories, historical ticket links, unchanged society policies and cross-company protection. Browser/device category-picker QA and deployment/backfill remain outstanding.

## Fourth slice: Common Area resident-charge invariant (JM-101)

The request model now forces is_chargeable_to_resident=false whenever a Common Area ticket is saved, including an explicit contrary client flag. Actual cost remains stored for reporting. The accounting poster independently checks the persisted ticket type, so legacy Common Area rows with an incorrect charge flag cannot create a new resident debit.

Accounting posting now locks/reloads the ticket and commits the created expense/debit with its ticket reference atomically. This prevents stale classification, repeat posting and orphan expenses after a reference-save failure. Personal-ticket charge handling retains its existing behaviour; it does not enable any new maintenance-bill integration or change the unresolved P0 billing decision.

The PM resolution dialog disables and unchecks resident charging for Common Area, submits false for that type and explains that costs are retained for society reporting. Backend enforcement remains authoritative for all clients.

Historical payments, invoices and receipts are not deleted, refunded or reposted when a ticket is reclassified. The existing reference prevents additional posting; approved reversal/credit policy is still required for already-posted financial records. No production cleanup/backfill or new migration is included in this slice.

Personal default charging/policy snapshots, line-item quotations, approvals, visit-charge consent, payment confirmation and formal supervisor reclassification remain outstanding.

Validation for Common Area charging slice: 54 examples passed across accounting, PM resolution/category/priority APIs, automatic closure, priority auditing and ticket models. RuboCop passed all four changed Ruby files; PM RequestActions lint and whitespace checks passed. Coverage includes persisted and legacy flags, stale classification, retry idempotency, atomic rollback and preserving an existing posted invoice after reclassification. Browser/device QA remains outstanding.

## Fifth slice: Emergency priority foundation (JM-101)

Emergency is appended as integer 4 to request, category and SLA priorities. Legacy Low=0, Normal=1, High=2 and Urgent=3 retain their meaning; no stored data is renumbered. PM ticket/category/SLA selectors expose Emergency through their shared options. The Maintenance app recognises Emergency, renders its danger badge and includes it in the high-priority dashboard query alongside High/Urgent. English label is added; other locales use the configured English fallback.

New Emergency tickets, or priority changes to Emergency, require an active applicable Emergency or explicitly all-priority SLA policy. No Emergency SLA timings are invented: the ROU-1 three-minute default is an assignment acceptance timeout, not a response/resolution SLA. A category-linked Normal-only policy is not an Emergency fallback; linked foreign-company policies are ignored. Missing policy at calculation time raises validation failure rather than silently using Normal fallback durations. The PM Portal can configure an Emergency SLA using its existing settings API/UI.

Existing ticket SLA snapshots remain unchanged by ordinary priority edits, consistent with current behaviour and the new-ticket-only settings rule; already-issued deadlines are not silently recalculated. Disabling a policy does not block unrelated edits to existing Emergency tickets. Emergency pushes use the existing critical transport priority when ticket notifications are otherwise emitted; this slice does not add new event triggers or override OS permission/delivery behaviour.

Emergency routing pools, on-call selection, three-minute acceptance offers and timeout handoff remain outstanding. Resident intake still has its existing urgency choices; no unsupported emergency-specific routing promise is introduced there or in Security intake. Source API clients can only create Emergency tickets after policy configuration, with model enforcement shared across portals. Device/browser QA and coordinated deployment remain outstanding. No schema migration or production SLA configuration is performed for this slice.

Validation for Emergency foundation: 35 backend examples passed across SLA resolution, category enums/defaults, priority audit and PM configuration/filter APIs. All 45 Maintenance app tests passed, as did TypeScript and lint. PM shared-options lint, Ruby lint on all seven changed files, and whitespace checks passed. Tests verify stable enum integers, missing-policy rejection, configured timings, no Normal-only/foreign-company linked-policy fallback, explicit all-priority policy support, existing deadline preservation and integer priority filtering. Production policy configuration and browser/device QA remain outstanding.

## Sixth slice: explicit hold reasons through existing app flow (JM-102)

Before implementation, reviewed the current Maintenance folder and pending edits: RequestStatus/HoldReason types, shared HoldReasonSheet, request detail run/error handling, transitionRequest payloads, TanStack mutations/cache invalidation, status helpers, translations and existing tests. The change uses that existing structure, without new navigation or a parallel hold UI.

Backend hold actions require an explicit supported reason on every attempt. Missing/blank/unknown reasons return validation failure without a new status or pause log, and stale prior choices are not reused. A ticket row lock guards the hold transition against repeat/concurrent hold requests. The model also rejects newly entering/storing a reasonless hold via generic writes; unrelated edits of historical reasonless on-hold records remain possible rather than unexpectedly breaking legacy records.

Awaiting approval=3 and Awaiting linked ticket=4 are appended to both request and pause-log reason enums, preserving the existing 0/1/2 values. Hold timeline metadata retains the selected reason; resume closes the applicable pause log and clears the current reason. SLA pause behaviour still depends on the society's configured pause_hold_reasons: adding a reason does not automatically change that policy or reset deadlines.

The existing Maintenance sheet displays both new options through the shared list and English translation fallback. Its existing required-choice and reset-on-reopen behaviour is tested with rendered controls, and API payload tests cover both new reasons. The PM dialog shares the options and now starts with an empty reason selection rather than silently reusing/defaulting a reason. Backend enforcement covers older clients too; deploy backend support before exposing new enum values in clients.

Resident not available and the mandatory resident rescheduling request remain outstanding together; the old Awaiting resident response reason is not relabelled as that workflow. Approval records, linked-ticket creation and their workflows are also separate pending work, not implied by selecting a hold reason. No schema migration or society-policy backfill is required in this slice.

Validation for hold-reason slice: 52 backend examples passed across Maintenance/PM APIs, ticket models and automatic closure. All 48 Maintenance app tests (14 suites), TypeScript and app lint passed. RuboCop passed all five changed Ruby files; PM options/action lint and whitespace checks passed. Rendered sheet tests cover no-choice submission, both new choices, and selection reset; backend tests cover invalid reasons, duplicate hold rejection, pause-policy inclusion/exclusion, fresh selection after resume and legacy edit compatibility. Physical-device and browser QA remain outstanding.

## Seventh slice: assigned-technician acceptance foundation (JM-102)

Reviewed current Maintenance types, status helpers, request detail action rendering/icons, API transition helper, hooks, filters, translations and tests before adding the feature. Accepted is appended as status 10, preserving the existing 0–9 values. accepted_at is an additive nullable field; existing tickets are not inferred as accepted.

The Maintenance portal exposes PUT /v1/maintenance_staff/maintenance/requests/:id/accept. Only the currently assigned technician in the ticket's company can accept an Assigned ticket. The service reloads under a row lock, records acceptance time and an attributed status timeline event, and returns the same Accepted result on retry without duplicate events. Generic status writes cannot fabricate acceptance. Reassignment clears acceptance, returns the ticket to Assigned and prevents a stale worker response from accepting the replacement assignment. Generic assignee edits cannot transfer an existing acceptance to another worker.

The existing app request detail uses Accept assignment as Assigned's primary action, with no secondary shortcuts in the new client. Accepted's primary action is Start; its acceptance time is displayed. Existing hooks update detail and invalidate list/count/timeline caches after success. Accepted stays in open/to-do scopes and has its own filter; PM labels/filters/actions and Resident in-progress grouping understand it. The server retains legacy start/hold/resolve transitions during client rollout; this is an additive acceptance foundation, not yet strict enforcement of the entire new lifecycle.

Four materialized open-work reporting views previously hard-coded statuses 0/1/4/7/8/9. A transactional migration adds 10 to those filters, recreates the derived views with populated data and restores indexes, ownership, grants and view comments. DROP has no CASCADE, so unexpected dependencies abort the transaction. This report migration is intentionally forward-only; production rollout needs a migration window and must retain Accepted-compatible readers rather than remove accepted records on rollback. The general stats helper and SLA report status label also include Accepted.

The existing SLA report controller has no route in config/routes/admin.rb. Report service and materialized-view behaviour are tested directly; exposing that pre-existing report endpoint remains separate work. Acceptance does not silently change the existing acknowledgement/response-SLA rules; assignment acceptance timeouts remain a separate pending routing feature.

Vendor web-link acceptance, decline reasons and next-hop routing, supervisor acceptance on behalf, scheduled visits and strict removal of legacy transition shortcuts remain outstanding. There are no new supervisor permissions or implied vendor access. Deploy the acceptance timestamp and report migrations before backend/client updates. Both migrations were run only in the local test database; production deployment and physical-device/browser QA remain outstanding.

Validation: the broader backend regression suite passed 54 examples across acceptance/lifecycle, reassignment, Resident APIs, reports and stats; final integrity/report-label changes passed the 14-example focused acceptance/report suite. All 50 Maintenance app tests passed, plus TypeScript and lint. Resident complaint filter tests passed (4 examples) and changed-file lint passed; PM options lint passed. RuboCop passed all 14 acceptance/report Ruby files; whitespace checks passed. Coverage includes assigned-worker-only access, idempotent acceptance/time/actor, start-after-accept, stale reassignment rejection, generic-write protection, open-work visibility and all four report views.

## Eighth slice: actual reporter identity (JM-101)

Reviewed the existing Maintenance app detail/types/presentation helpers and pending changes before adding reporter display. Decline is not exposed as an isolated button: it still needs a verified next-worker or supervisor handoff through the pending routing engine.

A nullable polymorphic raised_by reference now records the authenticated person separately from the legacy created_by resident association. Resident and PM create paths set it server-side; the shared TicketCreator records its explicit actor for Security and PM ingest; existing Resident voice-intake conversion records the verified intake member. Client-supplied reporter IDs/types are ignored. Reporter-company validation prevents cross-company assignment and model validation prevents later reporter replacement through normal updates.

API list/detail payloads include reporter {id, type, name} only, without contact details. The recorded reference remains represented when the account is unavailable. Maintenance and PM detail views prefer this identity; they do not substitute a flat resident for a missing account when an actual reporter reference is recorded. Legacy rows with no reporter retain their existing display fallback. No guessed reporter backfill or inferred supervisor role is introduced.

Resident edits now preserve the original raised_via source rather than always rewriting it to resident_app, and do not invent a reporter for a legacy row. Historical resident ownership/notifications, existing source enum values and system-generated legacy flows remain otherwise unchanged. SMS creation/authentication, migrated-register rules, P1 technician intake and P2 system intake are not enabled by this identity slice.

The additive migration has run only in the local test database; deploy it before backend code. Production backfill/deployment, browser and physical-device QA remain outstanding.

Validation: 29 backend examples passed for reporter model/immutability/tenant/privacy, Resident/Security/PM create APIs, source-preserving edits and voice conversion. All 51 Maintenance tests, TypeScript and app lint passed. RuboCop passed all 12 changed Ruby files and whitespace checks passed. PM RequestDetailsPanel lint remains blocked by its baseline 16 errors and one warning; comparison with HEAD found no added diagnostics. This is not a claim that the entire epic or the pre-existing PM file is lint-clean.

## Ninth slice: notification-driven ticket refresh (lifecycle consistency)

Reviewed current Maintenance notification registration/navigation, StaffLayout lifecycle, request query keys/hooks, route parser, query/reconnect defaults and tests. This is an app-only integration using the existing flow; no backend endpoints, permissions, notification delivery triggers or dependencies change.

Receipt of a recognised maintenance-ticket push invalidates the existing requests query group. Active list/detail/summary/activity queries refetch, while inactive ticket caches become stale for their next use. Notification taps and cold-start responses trigger the same refresh before existing navigation/ack handling. Foreground receipt does not navigate or mark a notification read.

Refreshes fetch authoritative server data instead of assigning status from the payload. Tests specifically verify that a delayed push saying Requested cannot overwrite a backend Accepted status. Unrelated notification payloads do not invalidate ticket data, and refresh failures do not escape the handler. Listener cleanup removes receipt/response subscriptions and ignores deferred cold-start responses or queued callbacks after cleanup.

This reacts to supported delivered notifications; it is not a push-delivery guarantee, polling service, durable offline queue or new notification inbox. Existing Expo Go/permission/OS restrictions and reconnect handling remain. Comprehensive account-cache isolation, inaccessible stale-record presentation and physical-device delivery QA remain separate work. Decline/timeout routing, scheduling and the remaining epic workflows are unchanged.

Validation: all 55 Maintenance app tests (16 suites), TypeScript, lint and whitespace checks passed. New tests cover active-query refetch, inactive cache invalidation, unrelated-cache preservation, stale payload safety, contained refresh failure, foreground receipt versus tap semantics, cold start and listener cleanup. No backend migration is required. Android/iOS physical-device push testing remains outstanding.

## Tenth slice: Maintenance session and query isolation — rolled back

**Superseded:** all source/helper/test changes introduced solely by this slice were removed during the scope correction below. The following paragraphs record historical work only; session generation, per-session providers and token-write serialization are no longer part of the current implementation.

Reviewed QueryProvider, auth hydration/login/refresh/logout, secure token storage, API retries, profile query/mutation callbacks and company switching before editing. Read the required Expo SDK 58 reference. This slice changes only the Maintenance app and follows the existing Zustand/React Query structure.

Each authenticated session has an in-memory generation. New login, restoration and local session clearing establish a new boundary; routine refresh retains it. Query clients are scoped to this generation, authentication state and company, and old caches are cleared. The keyed provider remounts consumers so existing observers and screen state cannot keep using the previous client's data. Normal access-token rotation retains the cache.

Late API successes and unauthorized responses are rejected when their originating session/company has changed, before consuming data or retrying with current credentials. Profile hydration and profile query/update callbacks check the same boundary before writing the auth store. New login payloads without a staff profile no longer retain the previous worker. Refresh responses cannot change an existing worker identity or clear a newer session. Late logout and startup hydration are guarded. Temporary refresh failures preserve authentication; actual refresh authorization rejection still clears it.

Secure token saves and deletions are serialized, including waiting for all writes to settle after an error, so an earlier token write cannot finish after a later deletion/new-login write. This is not a new durable offline queue, multi-company identity model, server authorization policy or proof of complete cross-property isolation. The existing company-selection flow still clears the session before switching. Physical-device account-switch, background/resume and company-switch QA remains required.

Automated coverage includes query cache replacement/clearing versus token-refresh reuse, mounted query isolation with a late response, stale profile hydration, old refresh rejection, missing-profile login, stale successful/unauthorized API responses, temporary refresh failure and ordered secure token persistence. No backend migration is required. Decline/timeout routing, scheduling and remaining JM-101–106 workflows are still outstanding.

Validation: all 66 tests in 19 suites passed, including a final run with Jest open-handle detection; TypeScript, app lint and whitespace checks passed. The mounted-query regression uses immediate test-cache cleanup to avoid retaining a query garbage-collection timer after unmount. Device QA and the remaining epic scope are not completed by these checks.

## Eleventh slice: shared assignment integrity before decline/timeout routing

Reviewed the Maintenance app's action helpers, transition client, detail screen and current backend manual assignment, acceptance, lifecycle, escalation and preventive-schedule paths. Read the required Expo SDK 58 reference. The backend currently has no ordered worker pools, per-category skills, society duty/unavailability model or per-hop timeout configuration. Automatic next-worker selection is therefore not yet implementable safely from existing data. This step strengthens the operation that future routing will reuse; it does not enable decline or timeout routing.

TicketAssigner now locks and reloads the ticket before validating or replacing assignment history. It rejects unsupported, inactive and cross-company assignees, and staff explicitly scoped to different properties. Staff with no explicit property assignment retain the backend's existing company-wide fallback. Existing admin-user escalation targets remain supported; this is not a new supervisor identity or worker eligibility policy.

Assignments require the existing lifecycle's assign transition. Terminal and otherwise unsupported statuses no longer receive changed assignment history while keeping their previous status. Repeating the current staff/vendor assignment in Assigned or Accepted is a no-op, preserving acceptance time and timeline. Genuine reassignment clears acceptance and updates history transactionally. Both PM assignment endpoints expose invalid assignments as 422 responses. No migration, mobile UI or production data changes are required.

Regression coverage checks invalid assignees/property access, repeated accepted assignments, stale ticket instances, transaction rollback and both PM assignment endpoints, alongside existing Maintenance acceptance, vendor charge posting and preventive scheduling. The existing Emergency SLA regression now captures the persisted deadline before comparing it, avoiding in-memory nanosecond versus database microsecond precision mismatches.

Still outstanding: configurable ordered pools and scope, skills, society-specific duty/unavailability, emergency eligibility/order, per-hop timeout snapshots, decline reasons/actions, next-hop/exhaustion handling and approved supervisor ownership. This slice does not claim the JM-102 decline acceptance criterion or ROU-1 is complete.

Validation: 38 focused backend examples passed; RuboCop passed all four files changed by this slice and whitespace checks passed in both repositories. No Maintenance app source changed in this slice, so the previous 66-test app validation remains the latest app run. Concurrent load testing, browser/device QA and the outstanding routing work are not covered by these results.


## Twelfth slice: per-assignment acceptance-deadline snapshots

Checked and updated this plan against the current implementation entries and assignment code. Replaced the stale first-slice-only summary and initial gap table with current per-story status, explicit baseline dispositions and the immediate routing sequence. None of JM-101–JM-106 is marked fully complete, deployed or device-QA-approved.

An additive migration adds nullable acceptance_timeout_minutes and acceptance_due_at to assignment history. New staff and vendor assignment records calculate their deadline server-side from assigned_at and their society's selected-priority policy, including the legacy create-with-assignee callback. Assignment responses expose both fields. Historical assignments remain null, without a guessed backfill. Admin-user escalation ownership is not treated as a worker offer.

Defaults are Emergency 3, Urgent 5 and Normal 15 minutes. Society overrides use maintenance_settings.assignment_acceptance_timeout_minutes as a priority-to-positive-integer-minutes map, for example {"normal": 20, "urgent": 6, "emergency": 3}. These settings are backend configuration only in this slice; no new PM settings editor or public settings endpoint is introduced. Legacy Low/High receive no invented default, but may use an explicit society value. Values must fit the integer storage field; that technical bound is not a Product timeout recommendation. Malformed policy rejects a new assignment transactionally, preserving the prior current assignment.

Each assignment retains its original duration and deadline when settings or ticket priority change, the assignment is accepted/ended, or a duplicate assignment action is retried. Ordinary updates cannot modify the snapshot or move its timestamp. Genuine reassignment creates a fresh snapshot using the then-current policy. A database check requires either both snapshot fields absent or a positive duration plus deadline.

This is a persisted timing contract, not enforcement: no timeout job, automatic expiry, acceptance cutoff, next-worker selection or supervisor escalation is enabled. It is separate from response/resolution SLA deadlines and must not be displayed as a guaranteed response time. Worker eligibility, ordered pools, decline and timeout concurrency/exhaustion handling remain the next delivery work.

Migration 20261116110000 was applied only to the local test database. Deploy the additive migration before backend code; production deployment/backfill has not been performed. No mobile source or SDK dependency changed in this slice.

Validation: 48 backend examples passed across policy/assignment, Maintenance Staff and PM APIs, preventive scheduling and charge posting. After final snapshot guards/test refinement, all 17 targeted policy/assignment examples passed again. Coverage includes approved defaults, society isolation/overrides, legacy priorities, malformed settings, immutable/retry-preserved deadlines, new-policy reassignment, API presentation, create-with-assignee and rollback. RuboCop passed all six changed/new Ruby files; whitespace checks passed in both repositories. Physical-device/browser and concurrent-load QA remain outstanding. The latest Maintenance app run remains the 66-test validation from slice 10; no mobile source changed in slices 11–12.


## Thirteenth slice: property-scoped staff eligibility foundation

Reviewed the existing app action/client structure and backend staff, ActorProperty, category, assignment and deadline foundations. The legacy no-property staff access fallback is intentionally not used for automatic-routing eligibility. Read the required Expo SDK 58 reference; no mobile source, SDK or dependency change is needed.

Additive tables store exact category skills per worker/property, current per-property duty/unavailability, and retained duty-change audit events. Unique indexes prevent duplicate skill mappings and duplicate worker/property duty state. Foreign keys protect references. Models reject cross-company mappings and require explicit current property membership. Skill activation is independent from staff account activity.

The internal EligibleStaff query requires an enabled exact ticket category in the same company, active staff, current explicit property access, an active exact-category skill, on-duty status with an observed timestamp no later than the evaluation time, and no active unavailable period. The worker becomes available at unavailable_until exactly. Missing skill, missing duty, default/unknown duty and future observations do not make a worker eligible. Property access revocation and account/skill/category deactivation remove workers from the result without an inferred fallback.

Duty records begin off duty with no invented attendance observation. A change requires a same-company Actor audit identity, source (security_attendance or manual), an observed timestamp, and a reason for manual changes. State and audit insert commit together; audit insertion failure rolls the state back. Saved events are read-only through ordinary model operations. Audit context clears after save, and duty identity cannot be moved to another worker/property. Observations cannot move backwards relative to the saved state. This does not yet implement event sequencing/idempotency or resolve concurrent/out-of-order guard events.

These are internal data/query foundations, not public authorisation surfaces. No new endpoint, self-service duty toggle, supervisor permission, guard attendance hook or automatic assignment job is enabled. A same-company audit identity is not permission to perform the action: future controllers/services must enforce approved actor/property/action permissions and verify the missing-attendance condition for manual activation. Security attendance mapping, a locked/idempotent observation service, authorised management UI and manual activation reporting remain outstanding.

The eligibility query does not rank workloads, choose a worker, inherit parent-category skills, assign vendors or implement emergency on-call lists. Ordered pools, staff-pool membership/agency types, tower/zone overrides, fewest-open-jobs selection with approved tie-break, vendor ordering, decline/timeouts and exhaustion remain subsequent routing work. Existing TicketAssigner and manual workflows are unchanged.

Migration 20261116120000 was applied to the local test database only. Deploy the additive migration before using this foundation. No historical skill or duty records were inferred or backfilled; production rollout and device/browser QA remain outstanding.


Validation: 31 backend examples passed across the new eligibility/audit tests, existing staff model, assignment integrity and acceptance-timeout policy. Coverage includes absent/off-duty/unavailable/inactive states, exact availability boundary, property revocation/isolation, disabled/foreign categories, duplicate/foreign skill mappings, required audit context/manual reason, immutable identity/history, stale observation rejection and audit-failure rollback. RuboCop passed all six new Ruby files; whitespace checks passed in both repositories. No mobile source changed, so the last Maintenance app validation remains 66 tests from slice 10. Concurrent attendance processing, end-to-end Security integration and production/device QA are still outstanding.


## Fourteenth slice: ordered worker pools and category routing configuration

Reviewed the current Maintenance app context, staff eligibility/deadline services, category/vendor models and canonical flat/building/property relationships. Read the required Expo SDK 58 reference. This slice adds internal configuration/resolution only and does not change any mobile screen, manual assignment endpoint or SDK dependency.

Property-scoped pools are explicitly labelled in-house staff, agency staff or vendor. Membership validates company and member type; staff require explicit current property membership and have no fixed order (fewest-open-jobs selection comes later). Vendor membership requires a unique positive configured position. Pool kind/property cannot be changed after creation to invalidate existing membership. No agency identity, agency billing rule or supervisor role is inferred from the pool label.

Category routes are scoped to property, exact category, optional tower and ordinary-versus-Emergency path. Ordered steps reference pools in the same property and enforce unique positions and unique pool references. The schema includes foreign keys, unique default/tower route indexes, positive order checks and exactly-one-member shape constraints. Saved route identity cannot be moved to another scope; active state can be changed. No default routing list or membership is automatically seeded/backfilled.

The internal resolver requires an enabled same-company category, selects a matching flat's canonical building override before the property default, and rejects a flat/building from another property. Scope correction: disabled tower overrides are ignored, so routing uses an active matching override or the property default. The earlier extra routing-stop behaviour has been removed. Missing Emergency routes never use ordinary routes. The ordered-pools helper returns active pools in configured route order; this is not an assignment or eligibility decision.

Tower resolution currently uses existing Premises::Unit -> Building relationships. Structured Common Area tower/floor/area intake and a zone taxonomy are still missing; no free-text zone keys or location matching rules were invented. Separate Emergency route records do not implement on-call staff rosters or guarantee emergency eligibility/order. That validation remains part of the next routing/roster integration.

No PM editor/API, role grant, automatic candidate selection, decline action, timeout job or exhaustion handler is enabled. Future management endpoints must enforce approved permissions and provide transactional configuration edits/auditing. Future routing must intersect staff membership with current eligibility, filter active same-company vendors, rank staff by open workload under an approved tie-break, and lock/recheck eligibility when assigning. Offer episodes must retain sufficient route/attempt history for configuration changes and retries; this slice does not snapshot an executing route.

Migration 20261116130000 was applied only to the local test database. Production migration/configuration, browser/device QA, concurrent configuration/assignment testing and automatic routing remain outstanding.


Validation: 37 backend examples passed across route configuration/resolution, eligibility/audit, assignment integrity and acceptance policy. New coverage checks missing routes, Emergency separation, tower override/disabled override behaviour, foreign tower/category/property rejection, ordered active pools, duplicate steps/routes/members, explicit staff access and vendor ordering/type/company rules. RuboCop passed all seven new Ruby files; whitespace checks passed in both repositories. No mobile source changed; the last Maintenance app validation remains 66 tests from slice 10. Migration and testing used the local test database only.


## Scope correction and next original-plan workflow

The user requested completion of original-plan workflows only and rollback of extra enhancements. Removed slice 10's Maintenance authentication/session infrastructure: session-generation fields, per-session query providers/remounting, delayed profile/API/session guards, serialized token writes and altered token-refresh failure behaviour. Restored the six affected files to their pre-slice implementation and removed the four helper/test files introduced solely for that work. A reference copy is retained outside the repositories at /tmp/maintenance-auth-rollback; it is not deployed or part of the app.

Removed the extra disabled-tower routing-stop policy: only active overrides participate, with property-default fallback. Kept notification-driven ticket refresh, report/filter compatibility, non-destructive category support and routing/assignment safeguards because they support the planned lifecycle, defaults, privacy and routing requirements. Existing unrelated environment/lockfile changes were not reverted.

No new routing foundation was added in this correction. Pool-based worker selection is still pending; the original plan explicitly leaves equal-load tie-breaking undecided. A decision request is pending for least-recently-assigned versus lowest-ID tie-breaking. No routing tie-break or supervisor identity was silently invented.

Implemented the original JM-101/PRD feedback item: a separate nullable price_fair boolean on maintenance feedback. The Resident's existing resolved-ticket feedback form offers Yes/No independently of its satisfaction rating. It does not preselect an answer and does not ask the question for Common Area tickets. Legacy clients and historical feedback may omit the answer. The existing feedback endpoint persists it and the existing feedback/CSAT responses return it; the Resident detail screen displays a saved answer after reload.

Both existing Resident and PM feedback endpoints accept the field, and reject malformed non-boolean answers using the existing 422 error response helper. No new price policy, payment collection, rating system, supervisor permission or closure policy was introduced. This completes the price-fairness field/form/persistence path, not the remaining closure-authority, payment or ticket-lifecycle workflows. The nullable migration 20261116140000 was applied only to the local test database and must precede backend deployment.

Validation so far: after rollback, all 55 Maintenance tests, TypeScript and lint passed. All 35 focused backend feedback/PM/routing regression tests passed. Resident screen tests verify that No survives submission independently of a five-star rating, the saved answer is displayed after refetch, and Common Area feedback does not ask a price question. Final Resident suite and Ruby lint results follow.


Final checks: all 160 Resident tests in 32 suites passed, including the two new feedback screen tests. Resident TypeScript passed; lint on changed source has zero errors and the existing unrelated array-type warning in api.ts. RuboCop passed all eight changed/new Ruby files, and whitespace checks passed across the affected repositories. The Maintenance post-rollback run remains 55 passing tests with TypeScript/lint passing. No production migration/deployment or physical-device QA was performed. Full closure authorisation, routing, cancellation/rework and the other plan workflows remain pending; this correction does not mark the epic complete.

## Fifteenth slice: offer-bound decline and timeout processing (JM-102)

Reviewed the existing Maintenance accept/hold action flow, assignment snapshots, eligibility/routing foundations and Expo SDK 58 constraints before editing. This slice adds the technician decline path and offer timeout processing without inventing the open equal-load tie-break or supervisor exhaustion owner.

Additive migration `20261116150000` stores offer response, decline reason, responded_at and responded_by on assignment history, with a check constraint that accepts only pending, accepted, declined-with-reason or timed-out shapes. Declined offers require one of Busy / Not my skill / Off duty / Other. Offer responses are immutable after the first answer.

`AssignmentOfferResponder` locks the ticket, validates the current offer, records the decline/timeout event, ends the offer and either advances to the next uniquely selectable route candidate or releases the ticket to Raised (`requested`) via `release_assignment`. `NextAssigneeCandidate` walks configured pools, intersects staff pools with current eligibility, ranks by open workload and stops without choosing when equal-load winners remain tied. Vendor pools continue to use configured position order. No supervisor inbox, agency ownership model or silent lowest-ID tie-break is introduced.

Acceptance now marks the current offer accepted under the same lock and rejects expired or already-answered offers. `AssignmentOfferTimeoutJob` (recurring every minute) times out due offers through the same responder path. Maintenance Staff exposes `PUT .../decline` with required `decline_reason`. The Maintenance app adds Decline as the Assigned secondary action, a reason sheet matching the hold pattern, API/status helpers and navigation away after a successful decline.

Validation: focused backend examples passed across decline/timeout/next-hop, assignment integrity and Maintenance Staff API (including a regression that a later reassignment to the same worker remains declineable); RuboCop passed the changed Ruby files. All 57 Maintenance app tests passed with TypeScript clean. Migration applied to the local test database only; production migration/deployment and physical-device QA remain outstanding. Equal-load tie-break, exhaustion-to-supervisor ownership, PM route editors and the remaining JM-102–106 workflows are still pending.
