# DeepSeek PM interview rubric — Echo Strata

This is a project-specific practice rubric derived from **题目 A** and the artifacts this project plans to submit. It is not DeepSeek's internal hiring rubric and does not claim to predict a recruiter's score. The evaluator should assess observable evidence, not polish claims or tool count.

## 1. Weighted score (100 points)

Score each dimension from 0 to 5, then multiply by its weight / 5. Use whole or half points and cite evidence for every score.

| Dimension | Weight | A 5-point result looks like |
|---|---:|---|
| **Prompt fit and complete delivery** | 15 | A finished, directly viewable/usable artwork and a readable process PDF are both delivered; the repository opens with clear run instructions, links, and credits. No core requirement is deferred behind a promise. |
| **First-principles reasoning and meaningful extension** | 20 | Research separates the inspiration's surface form from its underlying problem. The design principle is concise, defensible, and visible in the interaction. The new work changes what a visitor can do or understand, not just the visual style. |
| **Product judgment and visitor experience** | 15 | A first-time visitor can discover, use, and recover from the core flow. Each interaction has a clear purpose and feedback; location, source, score, duet, and unlock states agree. Accessibility, small screens, sound consent, and reduced motion receive attention. |
| **Agent orchestration and human judgment** | 20 | Roles have non-overlapping outcomes and file/API contracts; tasks are sequenced by dependencies; handoffs expose assumptions and uncertainty; an independent evaluator catches issues; the human owns irreducibly subjective decisions. The artifacts prove which agents actually ran. |
| **Evidence, attribution, and factual boundaries** | 15 | Place, country/territory, recording, creator/license, coordinate precision, and authored transformation are distinguishable. Citations and asset credits are complete. Approximate data and artistic interpretation are never presented as fact. |
| **Engineering craft and reproducibility** | 10 | The project builds and runs from a clean checkout; essential interactions and media have graceful failure behavior; asset sizes, performance, errors, and browser/viewport are recorded. Evaluations can be reproduced from explicit steps. |
| **Communication and reflection** | 5 | The README and PDF let a reviewer understand the thesis, key decisions, failed assumptions, real iteration evidence, current limits, and next experiment quickly. Claims match the shipped revision. |

### Anchors for each dimension

- **0 — absent / contradicted:** no evidence, or current behavior conflicts with the claim.
- **1 — asserted:** the idea appears in copy or a plan but is not demonstrated.
- **2 — partial:** one component exists, but the end-to-end experience or evidence is incomplete.
- **3 — working:** meets the basic requirement and has usable evidence; meaningful gaps remain.
- **4 — strong:** coherent, tested, and well-reasoned; trade-offs and limitations are explicit.
- **5 — exceptional:** integrated, distinctive, reproducible, and clearly improved through evidence-driven iteration.

## 2. Non-compensatory release gates

A high weighted score cannot offset a failed required gate. Any **BLOCKER** makes the overall result **FAIL / HOLD** until fixed and re-evaluated.

1. **Submission gate:** working artwork, source repository, and process PDF all exist and are directly accessible. The PDF includes actual research, agent/human decisions, and real iteration evidence.
2. **Core-flow gate:** a new visitor can choose a place, identify its country/territory and source precision, enter and return, control the sound, collect the three traces, unlock the capsule, and form/remove a duet. Test the flows at desktop and mobile sizes.
3. **Truthfulness gate:** no fabricated personal memory, source metadata, model capability, agent participation, test result, or staged failure. The capsule labels interpretation as interpretation. Approximate pins are labeled.
4. **Rights gate:** every shipped third-party asset has a verified license and required attribution; the license record covers the actual use (including derived stills and bundled media).
5. **Quality gate:** no broken navigation, obscured critical labels, unhandled console errors, essential missing assets, or sound that starts without user intent. The owner separately accepts visual direction and listens to representative solo/duet playback.

## 3. How the multi-agent loop runs

### Stage A — Orchestrator freezes the brief

The human product/art director and orchestrator record: the user need, thesis, deliverables, non-goals, acceptance conditions, open questions, and current revision. Keep `data/places.json` as the shared place contract and `assets/asset-manifest.csv` as the source-of-truth for media rights.

### Stage B — Agents deliver bounded artifacts

Each agent handoff must contain:

1. **Outcome:** the exact artifact changed or created.
2. **Basis:** source links, inputs, assumptions, and confidence.
3. **Decision:** alternatives considered and why this one was selected.
4. **Risk / unknown:** what might be wrong, missing, culturally flattening, or technically fragile.
5. **Acceptance check:** a concrete step another person can reproduce.
6. **Provenance:** agent/session or human owner, timestamp, and revision.
7. **Peer challenge:** one specific weakness in an upstream or adjacent role's proposal, with a reason or source—not a generic “looks good.”

Suggested roles: evidence curator; listening dramaturg/composer; visual director/asset scout; mechanics/narrative designer; integration engineer; independent evaluator. One person or model may fill multiple roles, but the PDF must say so accurately. Role names are not evidence that separate agents ran.

### Role-specific reflection prompts

| Role | Before handing off, challenge |
|---|---|
| Evidence curator | Is this location/country label supported? Is the recording actually from here, and how precise is the pin? What source could contradict my summary? |
| Composer | Can a listener hear the distinction between field recording and authored score? Is the duet pleasant and rhythmically legible, or merely technically possible? |
| Visual director / asset scout | Does the visual source belong to this place? Is its license valid for this crop/use? Am I borrowing a visual tradition with enough context, or flattening it to a palette? |
| Mechanics / narrative designer | Does each interaction express the first-principles claim? Does the capsule reward discovery with evidence, rather than generic prose? Can a visitor understand how to recover/reset? |
| Integration engineer | Which state/asset contract is fragile? What happens on slow network, missing media, narrow viewport, keyboard-only input, or sound refusal? |
| Evaluator | What is the strongest evidence against the current thesis? Which gate is least tested? What is the cheapest experiment that could change the decision? |

### Stage C — Integrator ships one vertical slice

Integrate in dependency order: evidence/schema → approved media and score → interaction state → visual/audio presentation → reproducible evaluation. Each milestone should leave a runnable revision. Avoid parallel edits to the same contract or component; route conflicts through the orchestrator.

### Stage D — Independent evaluator scores and challenges

The evaluator receives the candidate revision, rubric, acceptance flow, manifest, and approved reference material. It is read-only. It must:

- run the required core flow, capture evidence, and compute dimension scores;
- identify inconsistencies between intended behavior, visible UI, source data, and PDF claims;
- state the strongest counterargument to the project's thesis and one high-value experiment that could disprove it;
- separate objective defects from subjective art-direction decisions;
- never patch its own findings or approve work it generated.

### Stage E — Fix, re-check, and learn

The orchestrator converts findings into an ordered queue: **BLOCKER → HIGH → MEDIUM → POLISH**. The responsible agent appends a short reflection to the finding: `what I assumed → evaluator evidence → accept/reject and why → what changed → remaining risk`. Rejection must be supported by evidence and is still reviewed by the independent evaluator; it cannot be used to erase the finding. The implementation agent responds to each accepted item with a fix revision and a check. Re-run the affected gate plus a short regression flow. The evaluator marks findings `FIXED`, `REOPENED`, or `ACCEPTED WITH REASON`; it does not silently drop them. The human owner makes final artistic and release decisions.

At each milestone, the orchestrator also requests one cross-role challenge: the curator checks whether a visual/compositional claim is supported; the visual director checks whether the source actually fits the scene; the composer checks whether the interaction creates an audible consequence; the engineer checks cost and failure modes; the evaluator checks the evidence. The goal is to find one justified, testable improvement—not maximize the number of agents or features.

## 4. Innovation test

For each proposed feature, answer:

- What user capability does this add?
- Which first-principle claim does it express?
- What evidence or source does it depend on?
- What existing interaction does it replace, deepen, or connect?
- What is the smallest prototype that can validate it?
- What would make us reject or remove it?

Prefer one demonstrated leap over many decorative features. For this project, the meaningful leap is a **visitor-editable atlas with provenance**: combine located recordings and authored scores while keeping the source media, transformation, and visitor choice separately visible. An 8K texture, extra particles, or a speculative climate timeline receives no innovation credit by itself.

## 5. Evaluator report template

```markdown
# DeepSeek PM Rubric Review
- Candidate revision / commit:
- Browser, device, viewport:
- Evaluator identity / independent from generator?:
- Overall: PASS / FAIL-HOLD / CONDITIONAL
- Weighted score: __ / 100
- Release gates: submission __ · core flow __ · truthfulness __ · rights __ · quality __

| Dimension | Score / 5 | Weighted | Evidence (file, step, screenshot/log) | Gap |
|---|---:|---:|---|---|

## Blockers
## Ordered findings (ID, severity, reproduction, expected, actual, evidence, owner)
## Strongest counterargument to the thesis
## Highest-value falsifying experiment
## Human decision needed
## Recheck scope after fixes
```

## 6. Decision thresholds

- **PASS — 85–100:** all release gates pass; no blockers or high-severity findings remain; owner has reviewed the visual and audio experience.
- **CONDITIONAL — 70–84:** no truthfulness/rights/core-flow blocker, but named high-value improvements remain; do not describe as final interview-ready delivery.
- **FAIL / HOLD — below 70 or any gate failure:** stop packaging, fix blockers, then re-evaluate.

The numeric score is a prioritization aid, not an automated hiring prediction. Preserve the evidence and the human rationale behind every final decision.
