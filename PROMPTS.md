# Development prompts

These are the prompts the developer typed while building this dashboard with Claude Code. They were copied from the saved session transcripts, and spelling mistakes are left as typed. Dates are in UTC.

No personal information or local filesystem paths appeared in these prompts, so nothing was redacted. Prompts that could not be recovered are flagged, not reconstructed.

| Phase | Prompts recovered |
| --- | --- |
| Planning | 2 |
| Implementation | None: started by approving the plan |
| Debugging | **Not recovered** |
| Refinement | 1 |
| Testing | No separate prompt found |
| Code review | 2 |

## 1. Planning

### Prompt 1: Initial plan (2026-12-20)

```text
Inspect the existing project and prepare a plan for building a client inquiry management dashboard.

Features:

* Dashboard summary cards
* Client inquiry table
* Add new inquiries with form validation
* Search and status filtering
* Update inquiry status
* Persistent data using localStorage
* Eight Fictional sample interface


Use Next.JS, Typescript, Tailwind CSS and Bun.
Keep the architecture simple and maintainable.
No backend, authentication or external APIs.

Define the component architecture, data model, implementation steps, acceptance criteria and testing strategy.

Do not implement anything yet.
Wait for my approval.
```

### Prompt 2: Plan revisions (2026-12-20)

Typed as feedback when declining the first version of the plan.

```text
The technical apporach looks good. Revise the plan with these adjustments:
- Use four statuses: New, In progress, Converted, Closed.
- Summary Cards: Total, New, In Progress, Converted.
- Inquiry fields: client name, company, email, service, received date and status.
- Name, company, email and service must be required.
- Search by name, company and service.
- Keep localStorage initialization outside the render cycle and handle storage failures safely.
- Confirm the working directory for development if using a separate Git worktree.

Preserve the proposed testing strategy.
Update the plan only, Do not implement yet.
```

## 2. Implementation

No written prompt was recorded. Implementation began when the developer approved the revised plan in Claude Code on 2026-12-20.

## 3. Debugging

> **Not recovered.** The implementation session ended before the tests and production build had been run. The next recorded prompt, about 34 minutes later, says that the production build "now passes". No prompts from the time in between were found in the saved transcripts, so any debugging prompts are missing here.

## 4. Refinement

### Prompt 3: Visual design (2026-12-20)

An incomplete version of this prompt was sent about four minutes earlier and interrupted. Only the complete version is shown.

```text
The production build now passes and the dashboard loads quickly.

Improve the existing dashboard's visual design:

* Clean, professional SaaS dashboard aesthetic.
* Better typography, spacing and visual hierarchy.
* Refined summary cards and table styling.
* Consistent status colors without redundant controls.
* Improved inquiry form design.
* Responsive layout with light and dark mode support.


Use the modern-web-guidance skill before editing.

Preserve all existing functionality, validation and localStorage behavior.

Work only in the existing feature worktree.
Do not introduce unnecessary dependencies.
```

## 5. Testing

No separate testing prompt was found. Testing instructions appear inside other prompts: the testing strategy in Prompts 1 and 2, the test coverage review in Prompt 4, and the regression tests in Prompt 5.

## 6. Code review

### Prompt 4: Review request (2026-12-22)

```text
Review the current implementation against our approved plan.

Check for logic bugs, unnecessay complexity, accessibility issues, persistence issues and maintainability concerns.

Review the existing tests and identify missing coverage.

Classify findings by severity.
Do not modify any files.
```

### Prompt 5: Fixing review findings (2026-12-22)

The labels H1 and M2 to M4 refer to findings in the review that Prompt 4 produced.

```text
Adress the following. code review findings:

* H1: prevent silent data loss. Warn about invalid stored records and preserve the original data before overwriting. If backup fails, do not overwrite.
* M2: Improve form validation announcements and focus,
* M3: Preserve keyboard focus and announce results when status updates change the filtered list.
* M4: Improve input border contrast.


add relevant regression tests.
preserve the existing design and functionality.
Do not introduce additional dependencies.
Keep all changes within the feature worktree.
```
