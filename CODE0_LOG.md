# Code0 Development Log

This log records work actually performed with Code0 during the FindIt implementation. Prompts below are short excerpts of real instructions from this conversation; outcomes distinguish inspected source from commands that were run.

## 1. Architecture and work plan

- **Task:** Plan a full-stack FindIt MVP for the intern assessment.
- **Prompt/instruction:** “Build FindIt — A Lost & Found Web Application Using MERN Stack” followed by the requested pages, API, data models, security, tests, and documentation.
- **What Code0 suggested/generated:** A four-part delivery plan covering workspace/server foundation, backend domain APIs, responsive client flows, and tests/documentation. The plan was submitted and approved as work item `6b253de01e966c2ba1d45a0e`.
- **What I independently inspected or tested:** `git status --short --branch` and the checkout contents showed an initialized but empty repository before implementation; Code0's local file reads were used later to inspect the generated files.
- **Result:** The empty checkout was used to create the app structure and implementation instead of replacing existing source.

## 2. Backend domain and APIs

- **Task:** Implement authentication, listings, private claims, and image handling.
- **Prompt/instruction:** “there is no repo to clone. you need to create a working application.” The original assessment brief specified JWT auth, owner-only listing operations, search/filter/pagination, Cloudinary uploads, and claim privacy rules.
- **What Code0 suggested/generated:** Mongoose User/Item/Claim models; Express auth, item, and claim endpoints; request validators; ownership checks; Cloudinary/Multer upload flow; and centralized errors.
- **What I independently inspected or tested:** Used Code0 `read_file` on the models, services, middleware, routes, and controllers. The backend behavior was later exercised by the isolated Supertest suite.
- **Result:** The backend implementation is present. The final test run reported all 7 API/business-rule tests passing.

## 3. Responsive client experience

- **Task:** Build the client foundation, auth, discovery/report flows, details, possible matches, and dashboard.
- **Prompt/instruction:** “Do the tasks in that phase that are not already done, and only those” for the approved “Frontend product experience” phase.
- **What Code0 suggested/generated:** React routing and auth context, shared UI states, responsive navigation, API services, URL-backed browse filters, item cards/details, report/edit form, private possible-match controls, and the dashboard.
- **What I independently inspected or tested:** Read the client entry, auth, route, service, page, and dashboard modules through Code0. The user ran `npm run build` in PowerShell; Vite 6.4.6 completed successfully, including the dashboard changes.
- **Result:** The production client build succeeded. Manual browser screenshots and desktop/mobile review were not performed.

## 4. Backend tests and failure correction

- **Task:** Add and run critical backend API tests.
- **Prompt/instruction:** “ignore those issues. and now do verification and doumentation phases”.
- **What Code0 suggested/generated:** An isolated `node:test` suite using Supertest and `mongodb-memory-server`, covering registration/login, permissions, item search/update/delete/resolve, private claims, acceptance exclusivity, decline, and resolved-item behavior.
- **What I independently inspected or tested:** The first run exposed three failures. Inspection traced them to partial item updates receiving an empty normalized `location` object and received-claim lookup using a `$in` selector under Mongoose filter sanitization. The code was corrected; the user reran `npm test` in PowerShell.
- **Result:** The final output reported 7 tests, 7 passed, 0 failed. The README records browser and live-service checks that remain outstanding.
