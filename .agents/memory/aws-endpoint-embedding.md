---
name: AWS endpoint tool embedding
description: A verified mismatch between documented boolean parameters and the hosted AWS utility's behavior.
---

Omit `autoRun` entirely when embedding the AWS Endpoint Test Utility without automatic execution.

**Why:** On 2026-11-17, the hosted utility treated URL parameters as strings and started tests whenever `autoRun` was nonempty—even `autoRun=false`. Its documentation lists false as an accepted value, but browser observation and the hosted script confirmed string-truthiness behavior. Removing the parameter left the tool idle.

**How to apply:** Do not assume a documented false query value disables execution in this external tool. Recheck the current hosted behavior before adding parameter controls. An iframe loading successfully also does not prove microphone permissions or endpoint tests pass; retain the direct AWS option for device and network diagnosis.
