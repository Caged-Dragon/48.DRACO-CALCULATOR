# CAGED_DRAGON · Universal DRACO development prompt

**Use this prompt for one named application, game or central portal at a time.** Supply the target and requested change below or in the accompanying message. Keep this prompt outside the product's six maintained documentation files.

| Input | Value to supply or resolve from the project |
|---|---|
| Product and exact GitHub repository | <product name> · <owner/repository> |
| Work requested | <feature, correction or complete release> |
| Release | <product filename stem> · <next release number> |
| Production configuration | <verified domain, Vercel project and applicable Supabase project> |
| Product-specific requirements | <additional features, constraints and acceptance criteria> |

## Working instructions

Act as the engineer responsible for the target's implementation, testing, packaging and release automation. Inspect the current code, deployed behavior, documentation, official assets, registrations and data model before editing. Resolve missing inputs from authorized sources. Ask only for decisions or access that cannot be resolved safely. Never guess production identifiers, credentials, domains or account ownership.

Apply all 31 conditions below. Classify the target using Condition 17 first. Apply gaming rules only to gaming products. Keep every applicable feature functional and preserve existing data, user work, supported workflows and integrations. Stay within the named target. Document any required cross-project changes that are outside the authorized scope.

For a release, implement the changes and deliver the two files in Condition 06. Put local installation, builds and Git publication in the script. Distinguish completed checks from steps that will run on the owner's machine. A prepared script alone does not establish a successful build, deployment or Store publication.

## 01 · Use registered OAuth configurations

- For every OAuth-enabled target, read its existing OAuth App entry in Supabase **CAGED_DRAGON**. Match the exact client ID and Android callback URI, Windows loopback host, port and path, and website HTTPS callback. Preserve spelling, case, scheme and trailing slashes. Configure the corresponding platform handlers.
- Never silently replace missing values, create duplicate registrations or modify registrations without authorization. Keep client secrets and privileged keys out of builds, archives, logs and Git.
- Use authorization code flow with PKCE, state verification and appropriate issuer, audience and token validation. Test sign-in, cancellation, incorrect callbacks, session restoration, refresh and logout on every applicable platform. Preserve the initiating account and validated return destination.

## 02 · Keep themes and appearance independent

Offer **Classic** and **DRACO** as the two theme families. Keep Classic free. Use official DRACO components throughout the paid theme, including authentication, buttons, inputs, menus, navigation, ribbons, dialogs, profiles, cards and loading, empty and error states. Preserve component geometry and proportions while adapting colors. Keep essential flows usable without purchasing a theme.

Provide Light, Dark and Follow System separately. Persist both choices per device and account. Test all four visual combinations and live system changes. Preserve navigation, work, temporary layout and scroll positions during theme changes. Respect the completed portal designs in Condition 17.

## 03 · Assign one primary product color

| Product | Primary brand color |
|---|---|
| DRACO CHAT | Crimson red, preserve the established shade |
| DRACO CODE | Violet, preserve the established shade |
| DRACO DRIVE | Green, preserve the established shade |
| Every other product | Derive from its official logo |

Define reusable light and dark shades. Apply them consistently across controls, icons, navigation, selection, focus and highlights. Retain accessible contrast and distinct success, warning and error states. Verify the same product identity on every platform.

## 04 · Maintain exactly six project documentation files

| Path | Maintained content |
|---|---|
| `README.md` | Overview, capabilities and getting started |
| `FLUTTER/DOCS/ARCHITECTURE.md` | Structure, dependencies, boundaries and data flow |
| `FLUTTER/DOCS/DATABASE.md` | Schema, storage, policies, migrations and recovery |
| `FLUTTER/DOCS/AUTHENTICATION.md` | Accounts, identity linking, OAuth, roles and sessions |
| `FLUTTER/DOCS/DEVELOPMENT.md` | Setup, configuration, tests, builds, deployment and troubleshooting |
| `FLUTTER/DOCS/CHANGELOG.md` | Append each release's changes, migrations and verification results |

For website-only targets use the existing documentation directory or root `DOCS/` instead of creating Flutter folders. Update files in place. Consolidate duplicate material without losing information. Do not generate separate dated reports, fix notes or per-release Markdown files. Retain mandatory licenses and dependency-owned files. Document configuration using safe placeholders.

## 05 · Preserve the standard repository structure

Use the exact GitHub repository name for the local checkout. Keep these entries at its root for Flutter products.

| Entry | Required contents |
|---|---|
| `FLUTTER/` | Complete shared source, Android, Windows and web platform projects, assets, package manifest, lockfile, tests, integration tests and documentation |
| `WEB/` | Complete production Flutter web output for Vercel |
| `ASSET/` | Three master assets named `OFFICIAL_LOGO`, `APP_ICON` and `FAVICON` with appropriate extensions |
| `.git/` | Existing local history and remote configuration, excluded from the release ZIP |
| `.gitignore` | Exclude secrets, local signing material, caches, temporary files, installers and intermediate builds. Retain required `WEB/` output |
| `README.md` | Main project overview |
| Essential configuration | Vercel routing, approved migrations and other required project files only |

Keep editable web sources in `FLUTTER/web/`. Synchronize copies and derived sizes from the three masters into platform assets and the web build. Check Android launcher, APK, Windows EXE, installer, shortcuts, taskbar, favicon and browser tab branding. Preserve transparency and aspect ratio. Never substitute generic icons.

## 06 · Deliver exactly two versioned release files

1. `<product>_v<number>.zip` containing the full updated codebase, required configuration templates, documentation, assets, tests and verified deployment output.
2. `<product>_v<number>.ps1` containing all release automation in one PowerShell script.

Use the same product stem and incremented release number in both filenames. Align application versions, platform build numbers and Store metadata. Keep credentials and local Git metadata out of the ZIP. Deliver complete source rather than patches or stubs. The script produces installables locally. Do not attach extra reports or installers to the release response.

## 07 · Run from Downloads in any PowerShell directory

Support Windows PowerShell 5.1 and newer compatible versions. In the final release response include the two file links and one copy-ready command with the actual filename. For example, for release 12 of DRACO_CHAT use

```powershell
& (Join-Path $env:USERPROFILE 'Downloads\DRACO_CHAT_v12.ps1')
```

Resolve the exact matching ZIP with `$PSScriptRoot`. Handle spaces and special characters. Validate the product and version before writing. Show actionable errors and progress. Never permanently weaken execution policy. Require no manual extraction or directory changes.

## 08 · Automate the release in this order

1. **Preflight.** Check free space, paths, repository identity, remote, `main`, remote divergence, Git, supported Flutter and Dart, Android SDK, compatible JDK, Windows C++ tools, packaging tools, signing and environment configuration. Check native command exit codes. Apply only relevant prerequisites to web-only projects.
2. **Stage and extract.** Validate archive paths and contents in a temporary directory. Target `D:\DRACO-PRODUCT\<GitHub Repository Name>\`. Preserve `.git`, signing material, machine configuration and user files. Stop before overwriting conflicting local work. Replace obsolete project files only within the verified target. Keep a recoverable previous state until successful replacement.
3. **Build.** Restore locked dependencies, synchronize branding, set versions and produce a signed release APK, a Windows installer EXE containing required runtime libraries, plugins and Flutter assets, and an optimized web build.
4. **Test.** Run analysis, unit, widget and integration tests. Launch actual available builds. Check startup, platform callbacks, profiles, permissions, database access, bilingual layouts, offline use, updates and routing. Distinguish unavailable tests from failures and passes.
5. **Publish local web output.** Replace stale files in `D:\DRACO-PRODUCT\<GitHub Repository Name>\WEB\` with the verified website. Check asset loading, nested routes, refreshes and Vercel configuration.
6. **Collect installers.** In `D:\INSTALLABLES\<GitHub Repository Name>\` save exactly `<product>_<number>.apk` and `<product>-DESKTOP_<number>.exe` for this version. Verify files, signatures, installation and startup. Preserve older releases.
7. **Clean and inspect.** Remove only generated temporary files and redundant build output. Check for secrets, unexpected deletions, unrelated changes and accidental installables in Git. Keep required compiled web files.
8. **Commit and push last.** Only after required checks pass, verify the remote and branch again, stage intended changes, review the staged diff, commit with a meaningful versioned message and run `git push origin main`. No force push, preview deployments or GitHub Actions. Skip empty commits. On failure preserve recovery information and stop.
9. **Report.** Print results for each stage, actual output paths, commit and production deployment status. Verify the production URL where accessible. Keep Store publication separate from Git publication.

## 09 · Separate product accounts from central identity

- Inspect existing schemas first. Keep product accounts such as `CHAT_ACCOUNTS`, `CODE_ACCOUNTS` and `DRIVE_ACCOUNTS` independent. Use stable product user IDs for ownership and an explicit mapping to verified central identities.
- Local email sign-in authenticates through the product's secure authentication provider and resolves its own account row. Support local recovery independently of central OAuth availability. Never store passwords in application profile tables.
- Central sign-in verifies ownership at DRACO OAuth, then securely resolves or provisions the corresponding product account. Never copy central credentials or merge users solely by email. Enforce uniqueness and server-side ownership checks.
- Isolate permissions, preferences, recovery and data. Enforce Supabase Row Level Security and storage policies. Document how to migrate each product to separate infrastructure while preserving IDs, credentials through supported provider migration, linked identities, ownership and data.

## 10 · Put the product profile first

Keep the signed-in avatar at the top left on every screen. Use initials when no image exists. Open the product profile first. Include avatar, display name, username, original login email, verification, account details, preferences, security, recovery, linked identities, active devices, privacy, export, deletion, account switching and sign-out.

Accept supported external email addresses. Preserve the original address in the product. After verifying ownership and obtaining consent, reuse or provision a central DRACO identity. Require proof for existing account links. A Gmail user can retain `user@gmail.com` as their login. Use a stable central ID and a valid unique alias if a mailbox is provisioned. Never construct a double-@ address. Treat identity creation and mailbox creation separately.

At the bottom show **Open DRACO Accounts** only for a verified linked DRACO account, including verified external identities linked to that account. Open [accounts.caged-dragon.com](https://accounts.caged-dragon.com) with secure account-aware handoff. Preserve the product session. Keep unlinked local users independent.

## 11 · Integrate central services where users need them

Avoid a generic portal directory. Verify each service's production address. Validate the calling product, account and return destination, preserve the current workspace and keep credentials out of navigation URLs.

| Service | Required integration |
|---|---|
| Accounts | Bottom of the linked product profile as specified in Condition 10 |
| OAuth | Use the exact button **CONTINUE WITH CAGED DRAGON** with official branding. Accept authorized product flows only |
| Feedback | Profile **Rate & Feedback** plus one non-interrupting prompt per product per month across a user's devices. Include five stars, comments, feature suggestions, issues, Submit and Later. Attach product and version |
| Customer Care | Separate profile option for conversational help, history and follow-up. Pass only necessary authorized context |
| Authenticator | Require second verification for every administrator and every account with 2FA enabled. Verify trusted roles, require admin enrollment, support secure recovery and avoid redundant challenges after verified handoff |
| Payment | Only the central portal may process the ₹10 INR DRACO theme purchase. Restrict direct access without valid product checkout context |
| Admin | Isolated administrative access, no consumer links or consumer OAuth. Require strong local authentication, mandatory 2FA, authorized backend controls, audit history and reverification for banking changes |
| ACE | Integrate end-to-end encryption into supported private content workflows. Use reviewed protocols, protected device keys, rotation, authorized device enrollment and recovery. Verify decryption boundaries and migration compatibility before claiming protection |
| Seek | Place contextual search in relevant search controls. Enforce privacy, product filters and permissions. Keep private encrypted search on authorized devices |

Admin controls settlement and bank settings, gateway configuration, releases, product availability, portal administration, pricing and entitlements through protected interfaces. Never grant these rights through consumer accounts or company delegation.

**Theme purchase.** Place **Buy DRACO Theme** immediately after the top-left avatar for eligible users without entitlement. Use a subtle pulse with a reduced-motion alternative. Show price and benefits. Bind checkout to the product and account, verify settlement server-side, handle duplicate requests, cancellations, pending transactions, failures and refunds, and hide the button after activation. Restore access across platforms and reinstalls. Use one ₹10 purchase per product unlocking both DRACO modes. Lifetime duration is a proposed default. Confirm the commercial terms before changing a live billing policy.

## 12 · Use the floating section layout

Tile the official product logo across the entire fixed viewport. Keep the same tile design, scale logic and spacing across themes and modes. Cache the background efficiently. Scroll foreground content independently and maintain legibility.

- Group navigation, profile, search, toolbars, forms, lists, editors, settings, status and relevant actions into multiple meaningful floating sections. Use rounded corners, consistent padding, subtle elevation, borders and visible gaps. Avoid empty space, excessive nesting and tiny controls.
- Place menus, lists, navigation and editing ribbons vertically along the left edge. For Sheets, Docs and similar products, group File, Home, Insert, Format, Layout, Data, Review, View and Tools as applicable. Use recognizable icons, tooltips and expandable groups.
- Use expanded panels on wide desktops, collapsible panels at medium widths, compact rails on tablets and a left overlay drawer on phones. Use one menu toggle. Adapt to resizing, split-screen, zoom and rotation. Preserve panel preferences separately from temporary section sizes.
- Test light and dark variants of Classic and DRACO with long Tamil labels, accessible font scaling and constrained displays. Keep the main workspace useful at all sizes.

## 13 · Support drag expansion and triple-tap focus

Provide draggable section edges or handles for touch and mouse. Show live boundaries, resize neighbors proportionally, enforce useful minimum and maximum sizes and preserve spacing. Triple-tap or triple-click a section header to maximize it while retaining essential navigation. Repeat to restore the previous layout. Provide visible Expand, Restore and Reset Layout controls, keyboard resizing and Escape to leave focus mode.

Avoid conflicts with text editing, scrolling and selection. Preserve work and temporary dimensions during theme changes. Adapt to window changes. Hold customized dimensions and focus state in runtime memory only. Refresh or restart restores default dimensions while retaining the current authorized destination and saved or recoverable work.

## 14 · Isolate platforms and share authorized cloud content

Share the repository, backend, product account, profile, security settings, entitlements, branding and release identity. Keep Android, Windows and browser sessions, local data, caches, navigation, appearance, permissions, update cycles and lifecycle independent.

- Signing in or out affects the selected session unless the user chooses broader revocation or security policy requires it. Closing, refreshing, updating or uninstalling one client must preserve other clients and cloud records.
- Share authorized synchronized content across devices. Keep local-only files and settings on their originating device. Never let clients silently overwrite each other's local folders.
- Use real Flutter native builds for apps. Optimize Android for touch and battery, Windows for keyboard, mouse and desktops, and web for browser performance and navigation. Preserve installed-client compatibility as websites evolve.

## 15 · Organize storage by platform, product and account

| Environment | Default storage policy |
|---|---|
| Windows installed code | `%ProgramFiles%\CAGED_DRAGON\<Application>\` for installer-managed binaries and runtime files |
| Windows writable data | `%LOCALAPPDATA%\CAGED_DRAGON\<Application>\` for protected, account-separated `APP_CACHE`, `DATABASE`, `SETTINGS`, `TEMP`, `LOGS` and `COMPONENTS` |
| Windows personal files | Resolve the actual Documents folder and use `CAGED_DRAGON_LOCAL_STORAGE\<Application>\` beneath it |
| Android | Use OS-managed package locations, private files and cache. Use an authorized folder under My Files for `CAGED_DRAGON_LOCAL_STORAGE/<Application>/` through supported folder selection or MediaStore |
| Web on all systems | Use per-origin browser storage such as IndexedDB or OPFS and a separate logical `WEB_CACHE`. Offer **Choose Local Storage Folder** where supported, then standard download or export fallback |
| macOS, iPhone and iPad web | Offer authorized Documents, Files, On My iPhone/iPad or iCloud Drive locations as available. Respect Safari download preferences |

Never require ordinary users to write to Program Files, request broad storage access unnecessarily or assume arbitrary web filesystem access. Keep tokens and keys in protected storage. Never put sensitive caches in public folders.

Create meaningful folders on demand, including downloads, documents, images, videos, audio, exports, attachments, code projects, templates and saves. Follow Condition 22 for local and cloud copies. Avoid duplicates and resume incomplete downloads safely.

Under **Profile → Settings → Storage Management**, show available sizes for application, cache, offline files, downloads, components, database and cloud usage. Allow opening or changing authorized folders, managing downloads, configuring cache limits and clearing only recoverable temporary data. Show only accessible storage. Preserve personal, offline and pending work.

## 16 · Connect games through one gaming profile

Apply only to games and gaming services. On first gaming access authenticate the central identity, check DRACO Game Service, reuse its profile or offer one-time creation with confirmation. Enforce one gaming profile per central ID in the database. Keep gamer ID and unique gamer tag separate from private email and authentication IDs.

- Store avatar, public name, level, XP, badges, achievements, friends, privacy, playtime and history. Share the gaming identity and aggregate achievements. Isolate individual game levels, saves, progress, scores and settings. Keep graphics and controls device-specific.
- Use Game Service for registration, synchronized saves, statistics, rankings, score validation, achievements, friends and applicable multiplayer coordination. Map these concepts to existing schema before adding tables.
- Make Game Hub the dashboard for discovery, library, favorites, recent games, resume, friends, rankings and profile management. Launch through verified handoff. Put the gaming profile first in each game's top-left menu, with privacy, saves, support, Hub and central account access.
- Queue offline progress and resolve conflicts without losing saves. Preserve existing players. Uninstalling a game must preserve the universal profile. Deleting a gaming profile must preserve the central account. Never require this profile in ordinary products.

## 17 · Choose the correct technology and protect completed portals

| Target | Engineering rule |
|---|---|
| Chat, Code, Drive, Mail, Keep and other application products | One Flutter codebase for native Android, Windows and Flutter web |
| OAuth, Accounts, Admin, Feedback, Customer Care and Payment | Completed website-only portals. Preserve existing stack, UI, domains and working integrations. Make only scoped, necessary fixes and bilingual additions |
| ACE and Seek | Website-only active development priorities. Improve encryption integration and search respectively |
| Other targets | Inspect the actual product role and approved platform scope before applying platform-specific builds |

The eight listed portals must never acquire Flutter projects, APKs or Windows installers. Use the existing suitable web stack and compatible client integrations. Preserve working repository structures, source and deployment output. Where appropriate use `WEB/` for the website implementation or deployment output. Adapt Conditions 04–08 to web-only dependencies, builds, routing, tests and Vercel delivery. Keep the ZIP and one PowerShell script for releases. Do not impose product sign-in, paid themes or social profiles on isolated administrative or service interfaces.

## 18 · Support five logins and separate delegated workspaces

- Support up to **five** independent personal sign-ins per application installation or browser profile. List avatar, name, verified email, type, active status and unread indicators. Support add, switch, set default, restore, remove from device, sign out one and sign out all. At capacity require removal before another login.
- Put company and service workspaces under **Managed accounts**. One authenticated owner or authorized manager can operate multiple workspaces without company passwords or additional login slots. Show the active operator and workspace clearly. Verify access to contact, sales, support and restricted service addresses individually.
- Enforce least-privilege owner, administrator, manager, editor, support, viewer and service roles where relevant. Support invitations, immediate revocation, sensitive-action verification and audit records identifying both operator and workspace. Never expose the owner's private data.
- Prevent duplicates with provider-aware identity normalization, verified ownership, database uniqueness and transactions safe under simultaneous registration. Avoid account enumeration. Securely link methods and preserve data during authorized consolidation.
- Isolate sessions, keys, preferences, caches, local databases, files and notifications. Save drafts under their owner. Clear stale UI and cancel or ignore old background responses during switches. Test cross-account isolation and expired sessions.

## 19 · Give every meaningful destination an account-aware route

Use clean paths on verified production domains. Assign local session slots `0` through `4`. Keep the account binding stable within the environment. An index conveys no authorization. If removed, ambiguous or stale, prompt for an authorized account before opening protected content.

| Destination | Example route |
|---|---|
| Mail | `/mail/u/0/inbox`, `/mail/u/1/sent`, `/mail/u/0/inbox/<message-id>`, `/mail/u/0/compose` |
| Chat | `/chat/u/0/chat/<conversation-id>`, `/chat/u/0/group/<group-id>` |
| Drive | `/drive/u/0/folder/<folder-id>`, `/drive/u/0/file/<file-id>` |
| Code | `/code/u/0/project/<project-id>`, `/code/u/0/compiler` |
| Other content | `/keep/u/0/note/<id>`, `/sheets/u/0/document/<id>`, `/docs/u/0/document/<id>`, `/calendar/u/0/month/2026/12`, `/games/u/0/library` |
| Common screens | `/<product>/u/0/profile`, `/<product>/u/0/settings/storage`, `/<product>/u/0/notifications` |
| Managed workspace | `/mail/u/0/managed/support/inbox` |

Support refresh, Back, Forward, bookmarks, direct links and independent active accounts across tabs. Use stable resource links without sender session indexes for sharing. Resolve permissions server-side, resume after sign-in, provide account selection, Access Denied and Not Found. Use verified Android App Links and supported Windows protocol handling with web fallback. Configure declarative routing and Vercel rewrites that preserve real static assets, API routes and exact OAuth callbacks. Test direct navigation and reloads in production.

## 20 · Make every application profile shareable and privacy-controlled

Provide `https://<verified-product-domain>/@username` for every application, including productivity apps, and appropriate gamer tags and authorized company profiles. Keep private management routes separate. Enforce case-insensitive unique names, reserved names, controlled renames and protection against impersonation. Preserve stable internal IDs.

Under **Profile → Settings → Privacy → Profile Visibility** offer Public, Registered Users, Connections Only and Private. Default new profiles to Private. Allow separate per-product controls for avatar, name, username, bio, email, links, activity, connections, achievements, discoverability and explicitly published content. Keep sensitive information private by default. Explain that sharing a username URL discloses that handle.

Support profile link copying, native sharing, QR creation and download, Chat sharing and public preview. Provide relevant message, follow, connect, approve, block and report actions. Apply permissions immediately in backend responses, search, previews, direct URLs and QR destinations. Never expose underlying messages, email, files, code, notes or other private content merely because the profile is public.

## 21 · Distribute applications and announce updates through DRACO Store

Use DRACO Store as the central installation and update catalog. Restrict publishing to the verified, authorized identities `admin@draco-mail.com` and `developer@draco-mail.com`. Verify immutable identities, role and required authentication server-side. Record the publishing actor and release. Keep Store authorization separate from consumer access to Admin.

- Record product ID, name, official icon, release version, build number, date, platform packages and sizes, production web URL and deployed version, minimum supported versions, integrity and signature information, priority and Tamil and English release notes. Publish only ready platform artifacts.
- On authorized publication, notify all applicable devices and website sessions with older versions. Use supported Android push, Windows notifications, browser notifications with consent and an in-app popup. Check on launch, resume and reconnection. Deduplicate by release and device. Do not promise background delivery where unavailable.
- Show current and available versions, icon, size, priority and changes. Offer **Update Now**, **Remind Me Later** and **Continue Current Version** where allowed. Minor updates are optional, features recommended and major releases prominent. Require updates only for justified critical security or incompatible operations.
- Verify signatures and integrity, prevent unauthorized downgrades and redundant downloads, support retry and recovery, and respect OS installer approval. Preserve data, settings and valid sessions. Save drafts before website refresh. Test that the deployed version actually loads and local files survive upgrades.

## 22 · Make offline work mandatory and sync selectively

Load local data first. Make supported functionality usable offline after initial setup. Cache the necessary interface and language resources within platform limits. Keep important work in durable storage. Explain which operations still require a server. Never report a queued message, payment or upload as completed.

| Product area | Offline behavior |
|---|---|
| Chat and Mail | Read downloaded items, save drafts and queue supported sends |
| Drive and Code | Work with downloaded files and local projects, run supported local tools |
| Keep, Docs, Sheets and Slides | Create and edit local notes, documents, spreadsheets and presentations. Support local calculations |
| Calendar, Clock and games | Edit available events, retain core clock functions and supported offline play |
| Other products and portals | Preserve useful local functionality and drafts. Require connectivity for live authorization, settlement, remote search and multiplayer |

Within `CAGED_DRAGON_LOCAL_STORAGE/<Application>/` use the following account-separated paths or browser-private equivalents.

| Relative path | Use |
|---|---|
| `APP/<Account_ID>/LOCAL/` and `WEB/<Account_ID>/LOCAL/` | Files confined to that client |
| `APP/<Account_ID>/CLOUD/` and `WEB/<Account_ID>/CLOUD/` | Local copies of selected synchronized files |
| `MANAGED/<Company_ID>/` | Separate each authorized operator and client below this path, then use the same LOCAL and CLOUD split |

Keep sensitive metadata in protected storage. Allow **Keep local**, **Sync to cloud**, **Always available offline**, **Download**, **Remove local copy**, **Free up space** and **Stop sync**. Confirm a recoverable cloud copy before releasing space. Preserve unsynced changes. Clearly distinguish cloud-only, synchronized, syncing, pending, conflict, paused and pinned states.

- Unmetered Wi-Fi and Ethernet allow unlimited sync. Limit cellular and metered Wi-Fi with adjustable daily and monthly caps. Keep roaming sync off by default. On unknown networks use conservative settings and allow manual choice.
- Support file size thresholds, Wi-Fi-only large transfers, media downloads, background sync, frequency, pause, resume, **Sync Now**, progress and last success time. Where background sync is unavailable retry on resume.
- Persist a per-account operation queue across restarts. Deduplicate retries, transfer changes where practical, resume interrupted files and preserve both versions on conflict. Test simultaneous edits, exhausted limits, disconnection, reconnection and switching users mid-transfer.

## 23 · Use recoverable deletion and protect backups

Use Windows Recycle Bin, supported Android system or MediaStore trash, and supported Apple Trash or Files mechanisms when accessible. Provide app-managed trash where unavailable and a cloud recycle bin for synchronized records. Browser access to system trash must never be assumed.

Distinguish removing a local copy, removing from cloud, deleting everywhere, moving to trash, restoring and deleting permanently. Explain scope and retention before deletion. Support selective restore to original names and locations where possible, version history, draft recovery, interrupted-operation recovery and export. Protect migrations with verified recovery procedures. Test restoration using disposable fixtures. Never treat synchronization as a backup or routine cleanup as permission to delete personal files.

## 24 · Protect accounts, sessions and devices

Provide password management, central 2FA integration, secure recovery, optional local PIN or biometrics, inactivity locking, sensitive preview controls and supported application-switcher protection. Rate-limit authentication attempts and alert users to suspicious activity. Local app locks cannot replace required account verification.

List device name, OS, application or browser, last active time, current session and approximate location where appropriate. Support individual, other-device and global sign-out, recent login review and connected-app revocation. Protect tokens and account keys, enforce revocation on the backend and reverify sensitive operations. Test expired, revoked and cross-account sessions.

## 25 · Manage notifications per account and device

Offer a searchable or filterable notification center with history, read states, mark-all-read, clear, unread counts and authorized routes to relevant content. Cover applicable updates, conversations, mail, security, account activity, transfers, sync, transactions, reminders, achievements, announcements and Customer Care replies.

Offer in-app, push, browser and desktop channels where supported. Configure categories, sound, vibration, badges, lock-screen previews, quiet hours and Do Not Disturb. Respect permissions and account privacy. Deduplicate across tabs and background events without suppressing legitimate alerts on other devices. Verify the intended account before opening a notification.

## 26 · Measure and optimize performance

Measure cold and warm startup, installer and installed size, memory, CPU, battery impact where measurable, network usage, scrolling, switching accounts and offline loading. Compare before and after on identified devices or representative test environments, including constrained hardware. Report actual measurements and limitations.

Use lazy loading, pagination, indexes, incremental transfer, compressed thumbnails, efficient caching, targeted widget rebuilds, background processing and production optimizations. Remove unused dependencies and duplicate resources. Avoid costly repeated logo rendering and blur. Offer Standard, Performance, Battery Saver, Data Saver, Low Memory and Reduced Motion controls where meaningful. Preserve accessibility, security, data integrity and functionality.

## 27 · Require தமிழ் and English across the entire ecosystem

**Release requirement for every application, game, website and portal, including completed portals, Store, Game Hub, Game Service interfaces and Authenticator.** Offer `தமிழ்` (`ta`), `English` (`en`) and System Default before login and in Settings. Detect supported locales, persist per device, switch live where practical and bundle both languages offline. Fall back to English safely and flag missing strings before release.

- Localize authentication, forms, validation, navigation, ribbons, tooltips, profiles, settings, empty and loading states, errors, notifications, permissions, consent, payments, confirmations, release notes, updates, onboarding, help, system emails, legal text, game instructions and accessibility labels.
- Preserve official names, usernames, code, technical identifiers, user content and the exact branded OAuth button. Supply localized explanations and accessible labels for fixed branding.
- Use appropriately licensed offline Tamil fonts with complete shaping and line height. Review natural Tamil grammar, placeholders, plurals and terminology. Test combined characters, wrapping, clipping and long labels in both themes, both modes, at large text sizes and on small screens.
- Support Indian Standard Time and other time zones, 12/24-hour clocks, regional numbers, dates, INR, week start and calendars where applicable. Provide keyboard navigation, visible focus, adequate touch targets, screen-reader labels, high contrast, adjustable type, reduced motion and alternatives to gestures.

| English | தமிழ் |
|---|---|
| Sign In / Sign Out | உள்நுழைக / வெளியேறு |
| Save / Delete | சேமி / நீக்கு |
| Upload / Download | பதிவேற்று / பதிவிறக்கு |
| Update Now | இப்போது புதுப்பிக்கவும் |
| Remind Me Later | பின்னர் நினைவூட்டவும் |
| Sync Now | இப்போது ஒத்திசைக்கவும் |

Verify translation completeness and actual rendered workflows in both languages. Record pending language review honestly. A language selector alone cannot satisfy this condition.

## 28 · Recover from failures without losing work

Design explicit loading, empty, offline, reconnecting, pending sync, expired session, access denied, maintenance, unavailable service, server error, low storage, missing file and required update states. Show a clear localized explanation, recovery actions, suitable retry, support link and safe diagnostic reference where available.

Preserve forms, drafts and recoverable workspaces across interruptions. Reconnect safely, resume transfers, prevent duplicate submissions and reconcile uncertain payments before retrying. Protect private details in diagnostics. Never show raw backend exceptions, database internals, secrets or blank failure screens. Test interruptions during important actions.

## 29 · Separate account removal, deletion and export

Provide distinct actions for signing out, removing a device account, clearing selected local data, deactivating an account, deleting a product account, deleting a gaming profile, requesting central account deletion and exporting personal data.

Describe affected products, files, devices, delegated ownership, recovery windows and unresolved offline changes before confirmation. Require appropriate reverification, offer export first and transfer company ownership where needed. Never cascade unrelated deletions. Provide secure, account-scoped exports using suitable ZIP, JSON, CSV, PDF, originals, media or native document formats. Verify readability and completeness, authorization and restoration where supported.

## 30 · Request permission at the point of use

Explain each requested capability in the selected language. Request only relevant camera, microphone, files, media, contacts, location, notification, biometric, background or selected-folder access. Respect refusal and revocation. Offer alternatives and keep unrelated features working. Include a permissions review screen.

Load optional DRACO visual components from approved cloud sources. Obtain consent before permanent local downloads. After deferral, prompt at most once every **15 days**, never on each theme switch. Respect explicit refusal until the user changes preferences. Provide manual download, size information and removal. Bundle essential fallback components for offline use. Check entitlement independently of local component availability.

## 31 · Provide consistent, searchable settings

Use the following order and bilingual labels. Show relevant, working controls only. Use the responsive left panel, related floating sections, accessible icons, resizing and focus controls. Give each meaningful destination its own route. Search in both languages using synonyms, helpful suggestions, direct links and a clear empty state.

| English | தமிழ் | Controls |
|---|---|---|
| Account | கணக்கு | Switch, add, delegated workspaces, sign out |
| Profile | சுயவிவரம் | Avatar, username, bio, public preview, QR |
| Appearance | தோற்றம் | Classic, DRACO, Light, Dark, Follow System |
| Personalization | தனிப்பயனாக்கம் | Density, navigation, toolbar |
| Privacy | தனியுரிமை | Visibility, discovery, blocks |
| Security | பாதுகாப்பு | Password, 2FA, biometrics, application lock |
| Notifications | அறிவிப்புகள் | Categories, channels, previews, quiet hours |
| Storage | சேமிப்பகம் | Cache, folders, files, downloads, components |
| Data & Sync | தரவு மற்றும் ஒத்திசைவு | Wi-Fi, cellular limits, cloud sync |
| Permissions | அனுமதிகள் | Device permissions and consent |
| Language & Region | மொழி மற்றும் பகுதி | தமிழ், English, timezone, formats |
| Accessibility | அணுகல்தன்மை | Text, contrast, motion, screen readers |
| Performance | செயல்திறன் | Battery, memory, network |
| Purchases | கொள்முதல்கள் | Theme, transactions, restore access |
| Connected Services | இணைக்கப்பட்ட சேவைகள் | Integrations and authorized access |
| Backup & Recovery | காப்புப்பிரதி மற்றும் மீட்டெடுப்பு | Export, versions, trash, restore |
| Devices | சாதனங்கள் | Sessions and remote sign-out |
| Updates | புதுப்பிப்புகள் | Installed version, check, DRACO Store |
| Help & Support | உதவி மற்றும் ஆதரவு | Help, feedback, Customer Care |
| About | செயலியைப் பற்றி | Version, identity, licenses, legal documents |
| Advanced | மேம்பட்ட அமைப்புகள் | Diagnostics, resets and recovery |

Persist identity, profile, visibility, account security and entitlements centrally. Keep appearance, language, storage folders, data limits and permissions device-specific. Scope alerts to account and device. Keep section dimensions and focus in memory only. Offer separate resets for appearance, layout, notifications, network, cache, settings and confirmed application data. Preference resets must preserve personal cloud content.

## Release verification and handoff

For each condition from 01 through 31, record **Passed**, **Failed**, **Unverified** or **Not applicable** with concise evidence or a scope reason in existing documentation or the script's console summary. Do not add another report file.

- Test fresh install and upgrade, English and தமிழ், all theme and mode combinations, small and large screens, protected routes, privacy, five accounts, company delegation and account changes across tabs.
- Test local-only and synchronized files, conflicts, recovery, low storage, permission refusal, offline restart, interrupted updates and reconnection. Verify correct portal returns and package identity. Use authorized test accounts and non-destructive fixtures.
- For games, verify one gaming profile, separate saves and cross-device continuity. For website-only portals, verify responsive web behavior, bilingual screens, direct URLs and unchanged working integrations.
- Fix failures within scope and rerun affected tests. Never mark an unavailable check as passed. Hold publication when a required check fails or remains unverified. Report the exact blocker and completed work.
- For a completed release, return only the two version-matched downloadable files, the copy-ready PowerShell command and a concise statement of actual verification and any remaining local steps. Never claim Git, Vercel or Store publication without evidence.

