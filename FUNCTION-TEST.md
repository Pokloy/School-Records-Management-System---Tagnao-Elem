# User Function Test Plan

These are black-box tests: perform them through the application UI and judge only by what a user can see or do. Do not inspect source code, API responses, or the database. The server-side section also uses only normal UI actions; it checks server behavior through visible results.

## 1. Old Function Test

### 1.1 osrms-admin (Admin/Staff side)

**OF-01 — Sign in as an administrator**
- Open the admin app and sign in with a valid administrator account.
- **Expected:** The dashboard opens and the administrator's navigation options are visible.

**OF-02 — Reject invalid sign-in**
- Try signing in with an incorrect username or password.
- **Expected:** Sign-in is rejected with a clear message; no protected page is shown.

**OF-03 — Sign in as staff**
- Sign in with a valid staff account.
- **Expected:** The staff dashboard opens, staff identity is shown, and staff navigation is displayed without administrator-only navigation items.

**OF-04 — Sign out**
- Sign out from the admin or staff app, then use the browser Back button to try to return to a protected page.
- **Expected:** The session ends and protected content cannot be used without signing in again.

**OF-08 — Create a teacher account**
- As an administrator, open Teacher Accounts and create a teacher using valid details, completing required fields and using N/A where applicable. Leave Middle Name blank.
- **Expected:** The account is created, a one-time activation code is shown, and the account appears in the teacher list.

**OF-10 — Copy the teacher activation code**
- Use the copy button on the account-created card and paste into a text editor.
- **Expected:** The complete activation code is pasted. The code is not required to remain visible after the card is closed.

**OF-11 — Find and inspect teacher accounts**
- Search by teacher name, username, or ID; use pagination if multiple pages are available; open a teacher record.
- **Expected:** Search and pagination show matching records, and selecting a row opens the correct teacher details.

**OF-12 — Edit a teacher account**
- Edit a teacher record, change a field, save, reopen the record, and check saved values including any N/A values.
- **Expected:** Changes persist and existing values remain visible and editable.

**OF-13 — Change teacher account status**
- Use the available account status action to deactivate and reactivate a teacher.
- **Expected:** The displayed status changes after each successful action.

**OF-14 — Archive and restore a teacher account**
- Archive a teacher, find the record in Archives, and restore it.
- **Expected:** The teacher moves into the archive list, then returns to the active accounts list after restoration.

**OF-15 — Manage staff accounts**
- As an administrator, create a staff account with valid details, leave Middle Name blank, then edit, change status, archive, and restore it using the available actions.
- **Expected:** Staff account changes persist and each action updates the visible list/status correctly. Invalid required fields prevent creation.

**OF-16 — Create and send a submission request**
- As an administrator or authorized staff user, create a submission request for a teacher, choose a document and due date, and send it.
- **Expected:** The request appears in the request list with the selected teacher, document, due date, and current status.

**OF-17 — Save and manage a submission-request draft**
- Save a request as a draft, locate it in Drafts, then edit or delete it using the available actions.
- **Expected:** A saved draft appears in Drafts and reflects the action selected.

**OF-20 — Admin reviews a submission**
- As an administrator or authorized staff user, open Submission Approval and inspect a submitted record. Mark it under review, then approve it.
- **Expected:** The review actions update the record status and the resulting status is visible in the list/details.

**OF-27 — Process a teacher document request**
- Open an incoming document request, acknowledge or mark it as processing where available, then fulfill it by uploading an allowed file.
- **Expected:** The request status changes appropriately and the fulfillment is shown in its details.

**OF-28 — Mark a document request unavailable**
- For an eligible request, choose Mark Unavailable and enter a valid explanation.
- **Expected:** The request is marked Unavailable and the teacher can see the administrator's message.

**OF-29A — Admin downloads a fulfilled document**
- As an administrator or staff user, download a fulfilled request file from its review card.
- **Expected:** The correct file downloads with its original filename.

**OF-30A — Admin dashboard actions and calendar**
- Open the admin/staff dashboard, use its Quick Actions, move between calendar months, and select a displayed event.
- **Expected:** Actions open the relevant pages; calendar events and details correspond to the selected date/month.

**OF-32A — Admin/staff notifications**
- Open Notifications, inspect unread items, open one, and use Mark All as Read if available.
- **Expected:** Notification links open the relevant destination, read items remain available in the appropriate list, and the unread badge/count updates.

**OF-34A — Admin audit history**
- Perform a logged action, then open Audit Logs.
- **Expected:** The corresponding history entry is visible with its activity, category, time, reference, and status where those fields apply.

**OF-35A — Admin/staff table search, filters, and pagination**
- On account, document-request, submission-request, submission-approval, and audit-log tables, use available search/filter controls and navigate pages.
- **Expected:** Results match the chosen search/filter and pagination changes the visible records without opening the wrong record.

**OF-36 — View reports and forms**
- As an administrator, open Reports and review available metrics/filters. Open Forms, select a form, and use its available viewing or template actions.
- **Expected:** Pages load and display the selected report/form content; available actions complete with visible confirmation or error feedback.

### 1.2 osrms-teacher (Teacher side)

**OF-05 — Activate a teacher account**
- Open account activation, enter a valid teacher ID and activation code, and complete activation with the required credentials.
- **Expected:** Activation succeeds and the teacher can proceed to sign in.

**OF-06 — Reject invalid teacher activation**
- Try activation with an invalid teacher ID or activation code.
- **Expected:** Activation is rejected with a clear message and the account is not activated.

**OF-07 — Sign in and sign out as a teacher**
- Sign in with the activated teacher's credentials, confirm the teacher dashboard opens, then sign out.
- **Expected:** The teacher can access the teacher app while signed in and returns to the sign-in page after signing out.

**OF-18 — Teacher reviews an incoming request**
- Open Incoming Requests, inspect a request assigned to the teacher, and acknowledge it if that action is available.
- **Expected:** The details match the request and its status updates after acknowledgement.

**OF-19 — Teacher submits a requested document**
- Open an incoming request, upload an allowed document, and submit it.
- **Expected:** The submission is received and its updated status is visible to the teacher.

**OF-21 — Respond to a submission revision**
- For a submission eligible for revision, inspect the revision note and resubmit a replacement file.
- **Expected:** The revision note is visible and the replacement file is submitted successfully.

**OF-22 — Upload a direct submission**
- Open Direct Submissions, select Upload Document, choose a document type and allowed file, and submit it.
- **Expected:** The upload succeeds and appears in the teacher's direct-submission list with its status.

**OF-23 — View and open a direct submission**
- Open the Direct Submissions list and select a record/file.
- **Expected:** The correct submission details or attached file opens.

**OF-24 — Create a document request**
- Create and submit a request for a document from the administrator.
- **Expected:** The request appears in My Document Requests with its request number and initial status.

**OF-25 — Save, submit, and delete a document-request draft**
- Save a document request as a draft, find it in Drafts, submit it, and separately test deleting a disposable draft.
- **Expected:** A submitted draft becomes a live request; a deleted draft is removed from the draft list.

**OF-26 — Cancel an eligible teacher document request**
- Open a Pending or Acknowledged request and cancel it through its details card, confirming the action.
- **Expected:** The request status changes to Cancelled and the cancellation is reflected in the list/details.

**OF-29T — Teacher downloads a fulfilled document**
- As the teacher who requested it, open a fulfilled request and download its file.
- **Expected:** The correct file downloads with its original filename.

**OF-30T — Teacher dashboard actions and calendar**
- Open the teacher dashboard, use its Quick Actions, move between calendar months, and select a displayed event.
- **Expected:** Each action opens the relevant page; calendar events and their details correspond to the selected date/month.

**OF-31 — Use file templates**
- Browse available file templates, download one, and open the downloaded file.
- **Expected:** The selected template downloads and opens as a usable file.

**OF-32T — Teacher notifications**
- Open Notifications, inspect unread items, open one, and use Mark All as Read if available.
- **Expected:** Notification links open the relevant destination, read items remain available in the appropriate list, and the unread badge/count updates.

**OF-33T — Update teacher profile**
- Update profile information and profile picture if available, save, then revisit the profile.
- **Expected:** Valid changes persist and are displayed after revisiting.

**OF-34T — Teacher activity history**
- Perform a logged action, then open Activity Logs.
- **Expected:** The corresponding history entry is visible with its activity, category, time, reference, and status where those fields apply.

**OF-35T — Teacher table search, filters, and pagination**
- On document-request, incoming-request, direct-submission, draft, notification, and activity-log tables, use available search/filter controls and navigate pages.
- **Expected:** Results match the chosen search/filter and pagination changes the visible records without opening the wrong record.

### 1.3 srms-server (Server-side behavior checked through the UI)

**OF-09 — Required-field and invalid-data rejection**
- In Teacher Accounts, attempt to create a teacher with a required field blank or invalid data. Repeat with a staff account if available.
- **Expected:** The UI shows validation feedback and no incomplete account is created.

**OF-37 — Reject unsupported or oversized uploads**
- Through the relevant upload cards, try an unsupported file type and a file larger than the stated size limit for a submission or fulfilled document.
- **Expected:** The upload is rejected with a clear message; no successful-submission or fulfilled status is shown.

**OF-38 — Verify teacher data isolation**
- Create or use two teacher accounts. Submit a request or document as Teacher A, then sign in as Teacher B and inspect requests, submissions, drafts, and activity logs.
- **Expected:** Teacher B cannot see or act on Teacher A's private records; Teacher A can still see their own records.

**OF-39 — Verify changes persist after refresh**
- Create a request or update a profile/account using the UI, refresh the page, then return to the relevant list/detail.
- **Expected:** The saved data and status remain consistent after refresh.

**OF-40 — Verify protected pages require a valid session**
- Sign out, then use the browser address bar or Back button to open a protected page.
- **Expected:** Protected information is not available until a valid user signs in again.

## 2. New Function Test

### 2.1 osrms-admin (Admin/Staff side)

**NF-01 — Open document-request details from a row**
- Open Document Requests and select a table row.
- **Expected:** The row opens the matching request details; no separate Actions column is needed to open it.

**NF-02 — Use request actions from the details card**
- Open an eligible document request and use Cancel Request, Acknowledge, Mark Unavailable, or Fulfill Request as appropriate.
- **Expected:** Available actions are shown in the details card; the request displays its updated status after the action completes, and a blocking loader prevents duplicate interaction while the change is processing.

**NF-03 — Review submission requests from a row**
- Open Submission Requests and click or keyboard-activate a row. Cancel an eligible request from its details card.
- **Expected:** The matching request details open, and cancellation is available from the card rather than a table Actions column.

**NF-04 — Open and review a submission approval**
- Open Submission Approval and select a row. Inspect a Submitted record, then inspect an Under Review or Resubmitted record.
- **Expected:** Each row opens the matching review dialog. Request Revision is hidden for Submitted records and available for eligible review statuses.

**NF-05 — Show the blocking loader during admin changes**
- Start a teacher/staff account creation, edit, restore, or status change; a document-request status change; a submission approval; or a notification update.
- **Expected:** A blocking loading screen prevents other interaction while the change is processing, then closes when processing finishes.

**NF-06 — Download a fulfilled document as admin/staff**
- Open a fulfilled document request and choose Download.
- **Expected:** The authenticated download succeeds, saves the correct file with its original filename, and gives visible progress/error feedback.

**NF-07 — Navigate and manage admin notifications**
- Open an unread notification from the list, then inspect the All view and use Mark All as Read if available.
- **Expected:** The notification performs its intended mark-read/navigation behavior; read notifications remain visible in All and the unread count updates.

**NF-08 — Complete teacher/staff account fields with N/A**
- Create a teacher or staff account, leave Middle Name blank, and use N/A for fields where that option applies. Reopen the record to inspect those values.
- **Expected:** Middle Name may remain blank; other required fields must be completed; selected N/A values remain visible and editable.

**NF-09 — Verify admin/staff active navigation**
- Visit Dashboard, Teacher Accounts, Document Requests, and Submission Approval.
- **Expected:** The current page and its parent navigation section are visibly highlighted.

**NF-10 — Use admin dashboard actions**
- Open the admin dashboard and select each Quick Action. Try clicking a metric card as well.
- **Expected:** Quick Actions navigate to their intended pages; metric cards do not behave like navigation controls.

**NF-11 — Upload and display a staff profile picture**
- Sign in as Staff, upload and save a valid profile picture, then refresh the page. Check My Profile and the sidebar. Remove the picture afterward.
- **Expected:** The picture displays before and after refresh; removing it restores the initials fallback.

**NF-12 — Keep admin CRUD dialogs open until explicitly closed**
- Open a CRUD dialog such as Submission Approval or Add Staff, enter some data, click outside the dialog, and press Escape. Then close it using its X or Cancel button.
- **Expected:** Outside clicks and Escape leave the dialog and entered data intact; the explicit close control closes it.

**NF-13 — Refresh admin/staff tables**
- Create a staff or teacher account and confirm it appears in its table. In a separate signed-in session, create or update a record for another admin table, then use that table's Refresh button.
- **Expected:** New account rows appear after creation; Refresh reloads the current table and shows the updated record without clearing its filters or page.

**NF-14 — Review Staff Activity Logs**
- Sign in as Staff, open Activity Logs, and review entries. Search for an activity and use the category, status, pagination, and Refresh controls. If possible, perform an action with a second Staff account and compare the two histories. As Admin, try opening `/staff-activity-logs` directly.
- **Expected:** Staff sees only activities attributed to their own account; search and filters update the results, pagination and Refresh work, and Admin cannot access the Staff-only page.

**NF-15 — Open and edit Staff profile**
- Sign in as Staff, open My Profile, and choose Edit Profile. Change a name field, save, and refresh the page.
- **Expected:** My Profile and the edit dialog open without a runtime error; the updated information appears after saving and remains after refresh.

**NF-16 — Verify table toolbar alignment**
- In the admin/staff app, check the search, filters, action buttons, and Refresh button on account, request, approval, notification, audit, draft, form, and Activity Logs tables. Repeat on the teacher app's tables. Resize the browser to a narrow screen.
- **Expected:** At desktop width the controls are vertically aligned, grouped to the right, and Refresh is the last action. Search boxes, buttons, and Refresh have consistent heights; at narrow widths the controls wrap without overlapping or clipping.

**NF-17 — Mark a Staff submission as under review**
- Sign in as Staff, open Submission Approval, view a Submitted or Resubmitted submission, and select Mark as Under Review.
- **Expected:** The action succeeds without a constraint error and the submission status changes to Under Review.

**NF-18 — Create Staff submission requests and drafts**
- Sign in as Staff, open Create Request, select an active teacher and document, then test Send Request with a future due date. Repeat with Save Draft and no due date. Check the request list and Drafts page; sign in as another Staff account and inspect Drafts.
- **Expected:** Sending creates a request and notifies the selected teacher; saving creates a draft visible only to its Staff creator. Another Staff account cannot list or open that draft. Neither action causes a database constraint error.

### 2.2 osrms-teacher (Teacher side)

**NF-19 — Open direct-submission files from rows**
- Open Direct Submissions and inspect the submission table.
- **Expected:** Direct submissions appear in the table without a separate File column, and the table remains aligned. Download eligibility is covered by the latest Direct Submissions test below.

**NF-20 — Upload or resubmit a direct submission**
- Upload an allowed document, then perform a resubmission when an eligible record is available. Inspect the list and Notifications after each action.
- **Expected:** Each action creates the expected confirmation notification; the submissions list and unread count refresh, and the notification links back to Direct Submissions.

**NF-21 — Open document-request details and cancel from the card**
- Open an eligible document-request row and cancel it from the request-details card.
- **Expected:** Details open from the row, the cancel action is in the card, and the status changes after confirmation. The table has no Actions column or Processing filter.

**NF-22 — Open incoming-request details from a row**
- Open Incoming Requests and select a row using mouse and keyboard.
- **Expected:** The matching request details open without a separate Actions column.

**NF-23 — Navigate and manage teacher notifications**
- Open an unread notification, inspect its destination, then switch to All and use Mark All as Read if available.
- **Expected:** The notification opens its intended page and is marked read; read notifications remain visible in All and the unread badge updates.

**NF-24 — Verify teacher active navigation**
- Visit Dashboard, Document Requests, Direct Submissions, and Activity Logs.
- **Expected:** The current page and its parent navigation section are visibly highlighted.

**NF-25 — Use the revised dashboard Quick Actions**
- Open the teacher dashboard and select Upload Document, then return and select Document Requests.
- **Expected:** Upload Document opens Direct Submissions, where the Upload Document card is available; Document Requests opens the requests page.

**NF-26 — Verify dashboard metrics are display-only**
- Click the teacher dashboard metric cards and then use the Quick Actions.
- **Expected:** Metric cards do not trigger navigation; Quick Actions remain clickable and open their intended destinations.

**NF-27 — Verify teacher calendar events across displayed months**
- Open the dashboard calendar, move between months, and inspect events with due dates. Select an event to view its details.
- **Expected:** Events for the displayed date range appear and the selected event shows the matching request information.

**NF-28 — Download a fulfilled document as teacher**
- Open a fulfilled request and choose Download.
- **Expected:** The file downloads with its original filename using the signed-in teacher session; progress or a clear error is shown.

**NF-29 — Verify Activity Logs record teacher actions**
- Upload or resubmit a document, download a template, and mark a notification read. Then inspect Activity Logs.
- **Expected:** The corresponding activities appear with readable date, description, category, reference, and status information.

**NF-30 — Search and read Activity Logs**
- Search Activity Logs using a term, clear the search field, and inspect entries with long descriptions.
- **Expected:** Clearing the search loads results without an error; long descriptions wrap without overlapping Category.

**NF-31 — Show the blocking loader during teacher changes**
- Submit or cancel a document request, upload or resubmit a document, update a profile, or mark notifications read.
- **Expected:** A blocking loading screen prevents other interaction while the change is processing, then closes when processing finishes.

**NF-32 — Download a file template and verify its activity**
- Browse File Templates, download a template, open the downloaded file, and inspect Activity Logs.
- **Expected:** The selected template downloads successfully and its download activity is recorded.

**NF-33 — Upload and display a teacher profile picture**
- Upload and save a valid profile picture from My Profile, refresh the page, and check the profile and sidebar. Remove the picture afterward.
- **Expected:** The picture displays before and after refresh; removing it restores the initials fallback.

**NF-34 — Keep teacher CRUD dialogs open until explicitly closed**
- Open a dialog such as Upload Document or Submit Document Request, enter some data, click outside the dialog, and press Escape. Then close it using its X or Cancel button.
- **Expected:** Outside clicks and Escape leave the dialog and entered data intact; the explicit close control closes it.

**NF-35 — Refresh teacher tables**
- Have an administrator create or update a request for this teacher, then use Refresh on the relevant teacher table. Repeat on other teacher tables when new records are available.
- **Expected:** Refresh shows the newest records while retaining the current table filters and page.

### 2.3 srms-server (Server-side behavior checked through the UI)

**NF-36 — Verify calendar results are scoped to the signed-in teacher**
- Use two teacher accounts with different incoming requests. Open each teacher's dashboard calendar and compare the displayed events.
- **Expected:** Each teacher sees their own applicable request events, not another teacher's events.

**NF-37 — Verify protected document downloads**
- As the requesting teacher, download a fulfilled request. Then sign in as a different teacher and inspect their own requests and available downloads.
- **Expected:** The requesting teacher can download their file; another teacher cannot see or download it through their normal account UI.

**NF-38 — Verify server-side upload rejection**
- Through a submission or fulfillment upload card, select an unsupported file type or a file exceeding the displayed size limit.
- **Expected:** The upload is rejected with a clear message and the record does not appear as successfully submitted or fulfilled.

**NF-39 — Verify saved changes remain consistent**
- Complete an account, profile, request, or status change, wait for the operation to finish, refresh the page, and revisit the record.
- **Expected:** The saved values and status remain consistent after refresh.

**NF-40 — Verify historical direct submissions in Activity Logs**
- Open Activity Logs and inspect entries for direct submissions made before the Activity Logs feature was added, if historical records are available.
- **Expected:** Existing direct submissions are represented in the activity history; no IP address is shown.

**NF-42 — Confirm a saved Staff request draft is immediately visible**
- Sign in as Staff, create a request for an active teacher, and select Save Draft. After the success message, check the selected status filter and the first row.
- **Expected:** The Submission Requests page opens with Draft selected and displays the newly saved draft; the draft remains visible after refreshing the table.

**NF-41 — Verify access is denied after sign-out**
- Sign out, then use the browser address bar or Back button to revisit a protected page or try to download a previously available fulfilled document.
- **Expected:** Protected information and files are unavailable until a valid user signs in again.

**NF-43 — Verify incoming notifications reach Admin and Staff**
- Keep the Notifications page open as Admin and then as an active Staff user. As a Teacher, submit a document request, upload a document for a submission request created by Staff, and make a direct submission.
- **Expected:** Admin and active Staff each see the corresponding incoming notifications within 30 seconds without manually refreshing the page. Clicking each notification opens the relevant request or approval page; inactive Staff do not receive new notifications.

**NF-44 — Preserve the uploaded filename when downloading a submission**
- As Admin or Staff, open Submission Approval, select a submission uploaded with a recognizable filename (for example, `TestDataFileName1.docx`), and download it.
- **Expected:** The downloaded file keeps the original filename and extension instead of a generated UUID/blob name.

**NF-45 — Show download progress and confirmation**
- As Admin or Staff, download a larger submission from Submission Approval and watch the file control while it is being fetched.
- **Expected:** A loading indicator and download status are visible while the transfer is in progress; percentage is shown when the response provides a total size, and a success toast confirms when the browser download starts.

**NF-46 — Block app interaction during a submission download**
- As Admin or Staff, start downloading a large submission. While the download loader is visible, try clicking the page, using the dialog, clicking outside, or pressing Escape. Also verify the app becomes usable after a failed or canceled download.
- **Expected:** The full-screen loader prevents interaction throughout the download and save, then closes on success, failure, or cancellation.

**NF-47 — Keep the download lock until the file is saved**
- In a supported browser, start downloading a large submission and choose a save location. Wait until the network transfer reaches 100% while the file is still being written.
- **Expected:** The full-screen loader remains visible and blocks app interaction through the file write and close operation; it disappears only after the save completes. Canceling the Save As dialog closes the loader without starting a download.

**NF-48 — Show relevant blocking text during login**
- In the Admin/Staff app and Teacher app, submit valid login credentials and observe the blocking loader while the authentication request is pending. Trigger another mutation outside login and observe its loader text.
- **Expected:** Login displays “Signing you in” and “Please wait while we verify your account.” Other mutations retain the general request-processing message.

**NF-49 — Copy a Staff activation code**
- Create a Staff account, then click the copy icon beside its one-time activation code. Paste the result into a text field.
- **Expected:** The pasted value exactly matches the activation code, the button shows its copied state briefly, and a success toast appears. If clipboard access is unavailable, the fallback copies the code or reports an error.

## 3. Latest Function Test

### 3.1 osrms-teacher (Teacher side)

**LF-01 — Download only approved direct submissions**
- Sign in as a teacher who has direct submissions with different statuses. Open Direct Submissions and inspect each row. Try clicking and keyboard-activating both an Approved row and rows that are not Approved. If a submission is awaiting review, repeat after an administrator approves it.
- **Expected:** Non-approved rows appear gray and locked; activating them does not download a file. An Approved row is interactive and downloads its document with the original filename. Once a pending submission is approved, refreshing the list shows it as downloadable.

### 3.2 osrms-admin (Admin/Staff side)

**LF-02 — Show the latest status in Submission Approval details**
- As an administrator or authorized staff user, request a revision for a submission that is Under Review. As its teacher, resubmit the revised file. Return to Submission Approval, refresh the table, and open that submission row.
- **Expected:** The row and details dialog both show Resubmitted after the latest details load. The dialog does not leave an outdated Under Review status visible while it fetches the latest record.

**LF-03 — Filter Staff records in Admin Audit Logs**
- Sign in as Admin, open Audit Logs, and select the Staff tab. Perform or locate Staff login, activation, profile, request, or submission actions.
- **Expected:** Staff appears as a role tab and badge. Selecting Staff shows only Staff activity, including older records stored with a lowercase Staff role. Admin and Teacher tabs continue to show their own records.

**LF-04 — Open activity-log details from every row**
- Open Admin Audit Logs, Staff Activity Logs, and Teacher Activity Logs. Select a row with a mouse, then select another row using Enter or Space.
- **Expected:** Every row opens a details dialog with the complete description and all available fields. The dialog shows the full activity code, category, reference, status, timestamp, and actor information for Admin Audit Logs. Metadata is not displayed. Closing the dialog returns to the table without changing filters or page.

**LF-05 — Regenerate Teacher and Staff recovery codes**
- As Admin, open the Teacher Accounts and Staff Accounts pages. For an active account, select Regenerate recovery codes, confirm, then copy or download the displayed codes. Repeat for the other account type. Attempt the action for an inactive account.
- **Expected:** Ten unique recovery codes are displayed for each active account and can be copied or downloaded. Previous codes are invalidated. The dialog closes after confirmation and opens the new-code dialog. Inactive accounts cannot regenerate codes and receive a clear validation message.

**LF-06 — Receive notifications without a long delay**
- Keep Admin, Staff, and Teacher notifications pages open in separate browser sessions. From another role, perform an action that creates a notification, then wait without manually refreshing.
- **Expected:** The notification appears within about 5 seconds and the unread badge updates within the same interval. Switching back to a hidden browser tab refreshes notifications immediately. Notification pages remain usable and do not update while the tab is hidden.
