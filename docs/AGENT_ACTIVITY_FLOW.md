# Agent activity flow

This helper normalizes only persisted agent run records supplied by an authorized caller. It drops malformed IDs and timestamps, bounds history to 12 rows, sorts newest-first, limits text, and accepts numeric risk scores only in the 0–100 range. Missing or invalid risk scores remain null. The model does not create activity, imply a running agent, bill a user, award reputation, or execute any agent.
