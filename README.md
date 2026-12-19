# Riftwatch recovery backups

This branch stores backup archives only. It is not a release, deployment, or accepted playtest build.

| Archive | Provenance | SHA-256 |
|---|---|---|
| Riftwatch-QA13-original-recovery-baseline.zip | Preserved QA13 recovery baseline; embedded build metadata is historical | `10e173da27fdd540434bcdf2d57dbf32360bc4348efa0b4dbf757875488ec9c6` |
| Riftwatch-QA13-Recovery-2.zip | Reconstructed QA13 recovery candidate, source commit `19d3bff3669c9d3f72d9f66476e03103e6806b43` | `412c5c9f894f6e70168652124ba59ff274cdcc1b8eb664da7df2f53354ba7610` |

Recovery-2 does not restore the exact historical `83bd28a` version. Offline checks are not browser playtest acceptance. The second archive was renamed for clarity without changing its bytes. No AEGIS files are included.
