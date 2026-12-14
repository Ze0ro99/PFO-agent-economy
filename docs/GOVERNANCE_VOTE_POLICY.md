# Governance vote status

The vote status helper reports the current vote trend and fails closed when quorum policy is missing, malformed or not met. Even an approved ballot is only marked `approved_for_owner_review`; execution remains explicitly disabled.

This repository does not apply production Supabase migrations for quorum or governance in this branch. Any future policy change requires an explicit owner-approved governance design, user-facing disclosure, RLS and multi-tenant tests, replay/duplicate handling, and a separately reviewed migration plan.
