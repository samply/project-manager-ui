# Change Log
All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](http://keepachangelog.com/)
and this project adheres to [Semantic Versioning](http://semver.org/).


## [Unreleased]
### Added
- Local approval with a decision per site (ops plan P90, wiki CCE-74; needs a backend with `localApprovalState`): the
  card in the Documents tab asks for "Accepted" or "Rejected" and the document, which is required for the applicant and
  optional for the site's admin and the project manager. The site overview shows accepted green, rejected red and
  pending amber (not provided, if `LOCAL_APPROVAL_REQUIRED` is not `true`), with the download of the document. The query
  of a site that rejected cannot be sent; with `LOCAL_APPROVAL_REQUIRED=true` only an accepted site gets it, no longer
  any site with a document.
- Renamable UI texts (frontend variables, ops plan P72): `REQUEST_PDF_PANEL_TITLE` (default "Request PDF") and
  `OTHER_DOCUMENTS_PANEL_TITLE` (default "Documents"; also the label of the card's document list).
### Changed
- Documents tab: "Generate PDF for form ..." moved out of the Documents card into its own card ("Request PDF"), so it
  is not taken for one of the uploaded documents. The list in the Documents card is labelled with the card's title
  ("Documents:" instead of "Other documents:").
- Documents tab: the "Request PDF" card is now the first card, above Publications, Final Reports and the site approval
  (ops plan P90, wiki CCE-72).
### Fixed
- Login no longer requests the scope `offline_access`. With Keycloak, a first login that ended with an offline token
  left a session that the other applications (Explorer) could not use, so they asked for the e-mail address again.

## [1.1.0] - 2026-12-07
Needs project-manager (backend) 1.1.0: release and deploy both together.
### Added
- Renamable UI texts (frontend variables, ops plan P69; each defaults to today's text):
  `PROJECT_STATE_LABEL_<STATE>` (the name of a phase everywhere: stepper, phase pill, dashboard, notifications,
  status column, tooltips, buttons and confirmations, "An email is sent to ..."), `GLANCE_PANEL_TITLE` ("At a
  Glance"), `SITES_PANEL_TITLE` (card "Status"), `PHASE_LABEL` ("Phase" in that card) and
  `START_LOCAL_APPROVAL_BUTTON_TEXT` (default "Start " + the name of the local approval phase)
- Frontend variable `PHASE_STEPPER_PROJECT_ROLES`: the project roles that see the phase steps beside the Status tab
  (comma-separated, e.g. `PROJECT_MANAGER_ADMIN,CREATOR`); default the project manager admin only, as before (P69,
  wiki 59)
- Draft, Summary step: a notice at the top lists each step with its missing mandatory fields (links to the step),
  and "Complete the fields listed at the top to submit" beside the grey Submit button (P69, wiki 61)
- Role central approval committee (`CENTRAL_APPROVAL_COMMITTEE`): acts for the whole request (accept, request
  changes, reads everything), never in the name of a site; its name comes from the frontend variable
  `CENTRAL_APPROVAL_COMMITTEE_NAME` (default "Central Approval Committee"), also in "An email is sent to ..."
- "Request changes" (project managers and committee, message required) in the "Next step" card: in review the request
  stays there, in central approval it goes back to review
- Configuration page: email lists of project managers, committee members and site admins (list, add, remove), with
  the note that the lists give emails, not the role (that needs the group in the login); entries set in the
  configuration are marked and cannot be removed here
### Changed
- Draft, Summary step: the missing-fields notice shows one chip per step (step name and its missing fields; a click
  opens the step) instead of a list of underlined links. Its colour is the frontend variable
  `MISSING_FIELDS_NOTICE_COLOR`: `yellow` (default, also when absent or invalid), `blue` (Dresden blue of the DKTK
  colour codes) or `red` (München red); "Complete the fields listed at the top to submit" is grey
- The stepper of the request takes the phase names from the same place as the rest of the UI (so they follow
  `PROJECT_STATE_LABEL_<STATE>`); still shown in upper case
- "Request changes" in the central approval: the confirmation says that the request has to pass the first phase
  (review) again
- Dashboard filters in sentence case, like the notification filters ("All phases", "All applicants", "All sites")
- "Edit Fields" is shown only when at least one field can be saved (the backend decides by phase, role and site),
  and in edit mode a field shows its inputs only when its own save action is allowed
- Notifications: a message (reject, request changes, ...) keeps its line breaks
- Mailing blacklist: same layout as the other lists of the configuration page (the x to remove, one "N/A" without a
  name); an "Add" button for any address, with known users still suggested while typing; entries of the blacklist
  file are marked "In the configuration" and cannot be removed here
- Archive confirmation: "A project manager or the <committee> can accept it again later" when the deployment names
  its committee (`CENTRAL_APPROVAL_COMMITTEE_NAME`); unchanged without a name
- Configuration page: the role lists also show "N/A" for someone whose name is unknown (never logged in)
- "An email is sent to the applicant" instead of "the requester"; default name in the navigation bar "Samply Data
  Request" instead of the old "Samply.Requester"
### Removed
- "Back to review" (More actions): replaced by "Request changes", which needs a message
### Configuration
- Needs project-manager 1.1.0 (backend): the central approval committee, "Request changes" and the email lists of
  the configuration page call its new endpoints, and "Back to review" is gone from both
- No new `VUE_APP_*` variable. The new frontend variables are optional, each with today's text or behaviour as
  default, and come from the backend configuration (`FRONTEND_VARIABLES_<NAME>` in the config repositories):
  `PROJECT_STATE_LABEL_<STATE>`, `GLANCE_PANEL_TITLE`, `SITES_PANEL_TITLE`, `PHASE_LABEL`,
  `START_LOCAL_APPROVAL_BUTTON_TEXT`, `PHASE_STEPPER_PROJECT_ROLES`, `CENTRAL_APPROVAL_COMMITTEE_NAME`,
  `MISSING_FIELDS_NOTICE_COLOR`. Set where needed in dktk-project-manager and cce-project-manager (`develop`)

## [1.0.2] - 2026-10-16
### Added
- Release workflow: when a new version section of `CHANGELOG.md` reaches `main`, the tag `vX.Y.Z`, the GitHub
  release (notes = that section) and the version images are created automatically
### Changed
- CI: pull requests are only built (no `pr-N` images on Docker Hub any more); release tags `v*.*.*`; manual start
  (`workflow_dispatch`)
### Fixed
- Two scroll bars (window and request card): the page fits the window below the header and tabs, however tall they are; only the card's content scrolls. In a window too short for the card, only the window scrolls

## [1.0.1] - 2026-10-15
### Fixed
- Space between the file upload and the table of the uploaded file (e.g. ethics vote)

## [1.0.0] - 2026-10-13
First release. Until now the deployments ran `develop`; this version is what they run today.

### Summary
- Dashboard of requests: filters (state, applicant, site), sorting, creation of a request, notifications
- Request view: form steps with summary, mandatory field checks, conditional fields and info, documents, per-site
  overview (status, ethics vote, local approval, results), actions by role and state
- Standalone page and single-spa microfrontend; no external scripts (runs in hospital networks); configurable display
  formats and logo
- Needs the backend (`samply/project-manager`) 1.0.0

### Configuration
- Nothing to change for deployments that already run `develop`.

## [Before 1.0.0]
Development history before the first release (never released as a version).
### Added
- Form pre/post info is always taken from the backend, without keeping the previous text: a conditional info disappears when its condition no longer holds
- Dockerfile
- Single Spa
- Keycloak
- Environment Variables
- Project Manager Backend Service
- HTTPS Support
- fetchActiveModuleActionsFromHttpResponse
- Token Bearer to doHttpRequest
- Project Manager Button
- Project Manager Button: Developer, Pilot, Final and BK-Admin Views
- Project information in the project view
- Notifications in the project view
- Project Field Row
- Notifications in the project dashboard
- Fetch project states
- DataSHIELD status
- Filter draft projects to project manager admin
- If the type is DataSHIELD, use template opal-ccp and output format Opal
- Creator in the main dashboard
- Invite users to a project
- Downloads
- Upload Button
- Download Button
- Download authentication script
- Exists Votum and Application Form
- There exists Script
- Fetch publications and other documents
- Documents Table
- project-code as a parameter in project-view
- Bridgehead state
- Add URL to publications and other documents
- User State
- Keycloak profile
- Bridgehead for profile with only one bridgehead in the project view
- Project configuration
- Fetch visible bridgeheads and fetch project bridgeheads
- Fetch feasibility results independently for each visible bridgehead
- Display feasibility totals in the single-site and multi-site bridgehead overviews
- Display available feasibility totals after queried sites for draft and review projects
- Refresh Keycloak token
- Redirect to explorer Url for editing bridgeheads or query
- Keycloak logout
- Bridgehead Overview
- User Input for visible bridgeheads
- Documents Table for visible bridgeheads
- DataSHIELD Status in bridgehead overview
- Fetch project roles
- Show Draft Dialog only if the user is CREATOR and the state is DRAFT
- EditProjectParam
- Bridgeheads list for adding new bridgeheads to a project
- Bridgehead can accept only if not accepted and reject only if not rejected
- Fetch labels of script, application form and votum
- Update the active bridgehead after clicking on the bridgehead in bridgehead overview
- There exist invited users → can show bridgehead admin buttons
- Buttons with a message
- Query State
- Research environment buttons
- Query execution as a checkbox
- Github CI
- VUE_APP_PUBLIC_PATH
- Nginx conf
- Config Loader
- Human Readable to bridgehead
- Show minimal information in the project form
- Show User TODOs
- Extended explanations
- Extended explanations Messages for draft
- First and Last Name in User
- Show query state, project bridgehead state, datashield state and coder state only for one bridgehead
- Creator Name and creator email button
- Username and email button
- Hide project rows in the dialog if they are not editable except on summary
- Resend query to bridgehead button
- Explanation priority
- Cancel the Reject button
- Archive button requires a message too
- Current User in Project View
- Press the creation button only if mandatory fields are not empty
- Missing fields list as todo
- Logo in the navbar
- Mailing Blacklist
- Email while hovering on a user
- Results
- Password Sharing Tool for different templates
- Fetch email message and subject
- Generate eml and HTML files for Password Sharing Tool
- Result URL in a project
- Result already sent button
- Votum in project view overview with only one bridgehead
- Votum for all
- Show email while hovering on a user
- Check email validity
- Go to a research environment link
- Long Description to options of credential sharing tools
- Advantages and use cases to options of credential sharing tools
- General OIDC configuration instead of Keycloak
- OIDC silent renew
- Check the expired token
- Form actions
- Form fields and templates
- Dynamic and Fixed dialog steps
- View and edit form fields
- Form Field New Groups to generate titles in the project field row
- Sections in project field rows
- Download Form Template PDF Buttons
- Selected Forms as Project View Row
- Frontend Name
- Project and Forms Configuration
- Use PUT and DELETE HTTP methods
- Filter custom configuration for no project manager admin users
- Default output for a query if no project type is specified
- Allowed values in project form
- Send queries of all project types to bridgehead with only one button
- Fetch best form templates
- Project description services
- Polling Service for visible bridgeheads
- Project field row category
- Final Report
- Form field blocks
- Button for removing project and form field blocks
- External logo
- External Backend Configuration
- Multiple selected configurations
- Frontend URL
- NOT SELECTED configuration
- Unique feasibility statistics table
- Bridgehead contact data
- Multiple form fields
- Form title canonical order
- Pre_info and post_info
- Enum description
- Override fixed form fields
- Missing fields representation for summary in view mode
- Calendar picker for form field of type date or timestamp
- Filter applicants and bridgeheads
- Cache config
- German translations for action explanations and user-action feedback messages
- Accessible success and error popups for configured action messages
- Common table format
- Create request button in the dashboard
- Creator edits the query of a draft without explorer
- Success message after a redirect (action feedback marker)
- Projects without sites: isModuleActionActive also checks that an action needing a site has one (isModuleActionAllowed: permission only); the last site can be removed
- Embed external URL's
- Draft: a stored value that is not one of its field's allowed values is shown as not valid and blocks creating the request
- Ethics vote of a bridgehead: one row per bridgehead, each with its own bridgehead (no longer the bridgehead selected in the Status tab)
- Documents: "For" in the upload (whole project or a bridgehead, by the user's roles); each document is downloaded and removed with its own bridgehead; a project without bridgeheads lists its documents
- Local approval (backend module LOCAL_APPROVAL): state LOCAL_APPROVAL; "Start local approval" in the next step of the central approval, skipping it (final or develop phase) in More actions; "Back to review" in More actions
- Local approval per site: step in the bridgehead overview and the single-bridgehead status (download), "Local approval" card in Documents (applicant and project manager for every site, bridgehead admin for their sites), approval contacts next to the site contacts
- Frontend variable LOCAL_APPROVAL_REQUIRED: the request cannot skip the local approval, a missing one is red, and the bridgehead admin is not offered to send the query without it ("Wait for the local approval")
- Upload buttons with a choice of sites check the action for the chosen site (an action that needs a site was never shown); the next step explains only shown buttons; the phase list shows CENTRAL APPROVAL without underscore; "An email is sent to" names the local approval contacts

### Changed
- Display feasibility results based only on non-empty backend results
- Rename accept and reject bridgehead state buttons (authorize/revoke)
- Rename reject project bridgehead user state as a block
- Copy query to clipboard is always active, as long as it has a value
- Alignment of user in navbar
- Result acceptance in user input as a circle
- Separate Publication and other documents in a new section
- Rename bridgeheads to sites for being displayed
- Rename Password Sharing Tool to Credentials Sharing Tool
- Improvements in the result box
- Rename creator to applicant
- Rename profiles to services
- Don't show votum during the draft phase
- Get Votum status in Bridgehead Overview
- Show actions as soon as possible
- In initializeDataInCallback: Just log in the console if 404, but not throw an error
- Upgrade libraries 
- Rename Data Science Orchestrator to Samply.Requester
- Notifications and phases only for project admin in the project view
- Services in the first place
- Project Type
- Filter boolean form fields for creation rules
- Cohort definition in a query
- Query Details
- Rename overview headers
- Filter services and auto-select service if only one
- Form field layouts
- Short description
- Page name as a backend variable
- Configuration editable in Review
- Form field placeholder
- Mandatory field marker
- Description collapse rules
- Favicon as backend environment variable
- Configurable localized date and time display formats
- Subtle colors
- Uniform number format
- Clean spaces in draft dialog
- Actions batch
- No selected bridgehead in the project view: the bridgehead overview is read only; bridgehead actions, results, invitations and the single-bridgehead status use each bridgehead's own permissions, everything else is asked for the whole project (the user's bridgehead sent only for their role where needed)
- Frontend variable SUMMARY_SPACING: compact (half the draft's field gap, as before 2026-09-30) or airy (the draft's gap, default) for the summary and the request view
- Feasibility table: columns whose values are all numbers are right-aligned, header included; columns with text stay left-aligned
- Frontend variable FEASIBILITY_TABLE_WIDTH: compact (as wide as needed, at least 32rem, default), medium (at least 48rem) or full (whole card, number columns as narrow as their content) for the feasibility table
- Frontend variable FEASIBILITY_TABLE_ALIGNMENT: standard (columns with only numbers right, with text left, default), left or right for the value columns of the feasibility table
- Project state APPROVAL renamed CENTRAL_APPROVAL (needs the backend with the same rename); state labels show underscores as spaces ("Central approval")

### Removed
- Application Form
- Bootstrap Vue (Vue 2)

### Fixed
- Update the dialog stepper only if necessary
- consider only selected forms for mandatory fields in the project view
- Render project fields on time
- Add a project type as a parameter to the button for save query in bridgehead
- Cache issue in browser
- Refresh draft-project feasibility statistics after adding or removing bridgeheads without repeating feasibility requests for unchanged bridgeheads
- Edit query
- Form fields being omitted when using multi-row field layouts
- Results table of the final user: one person column, so every column has its cells (Applicant Acceptance was empty)
- Refreshing the bridgeheads (e.g. after adding a bridgehead or an action) loaded the page twice
- Feasibility table: the line below each row was interrupted under the Site column
- Page language: the app's root element (and the document, if it has none) gets the display locale of the backend (`lang` was empty); docs/date-input.md explains why date inputs still follow the browser's language
- Status of a project with one bridgehead: "Data received and accepted" shows the applicant's acceptance of that bridgehead's results, as the bridgehead overview does (it only showed the project's acceptance, so without a final user it stayed open for the bridgehead admin)

### Changed
- Notification only if the project manager admin
- Forms in custom or implicit
- Redesign of draft formular
- Custom configuration only visible for project manager admin
- Bridgeheads in query form
