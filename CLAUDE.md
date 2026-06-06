# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Crosserator is an ASP.NET MVC5 web application for managing plant crosses and botanical data. It features user authentication, plant inventory management, cross-breeding records, and plant photo management with image processing capabilities.

## Tech Stack

### Backend
- **Framework**: ASP.NET MVC 5 + Web API (targeting .NET Framework 4.8)
- **Language**: C#
- **ORM**: NPoco 3.5.0 (lightweight micro-ORM)
- **Database**: SQL Server (Crosserator.Db project provides schema)
- **Authentication**: ASP.NET Identity with cookie-based auth (Owin)
- **Additional**: Newtonsoft.Json, SquishIt (CSS/JS bundling), Mailgun for email

### Frontend
- **Framework**: Vue.js 2.6.9 (migrated from legacy framework, see commit: "Port to VueJs complete")
- **Language**: TypeScript (compiled to ES5)
- **DOM**: jQuery 3.2.0
- **UI Libraries**: lodash 4.17.11, toastr 2.1.2 (notifications)
- **Styling**: LESS (compiled to CSS), Pure CSS framework

### Project Structure
- **Crosserator** (main web app, MVC + Web API controllers)
- **Crosserator.Tests** (unit tests using Fixie test framework)
- **Crosserator.ImgProc** (image processing library: resize/rotate functionality)
- **Crosserator.Runner** (console app for batch processing)
- **Crosserator.Db** (SQL Server Database project)
- **UtilitiesMaster** (external shared utilities project, referenced from parent directory)

## Build & Development Commands

### Visual Studio (Recommended)
The project is designed for Visual Studio 2015+ with .NET Framework 4.8 support:
1. Open `Crosserator.sln` in Visual Studio
2. Restore NuGet packages (automatic)
3. Restore npm packages: `npm install` in the `Crosserator` directory
4. Build solution: Build > Build Solution (or Ctrl+Shift+B)

### Command Line Build
```
msbuild Crosserator.sln /p:Configuration=Release /p:Platform="Any CPU"
```

### TypeScript Compilation
TypeScript files (`.ts` in `assets/js/ap/` and `assets/_d.ts/`) compile automatically in VS on save. Configuration in `tsconfig.json`:
- Target: ES5
- Module: None (global scope)
- Source maps: enabled in Debug, disabled in Release
- No strict null checking

### LESS to CSS Compilation
LESS files in `assets/css/` compile via Web Compiler (configured in `compilerconfig.json`). Key mappings:
- `aaa-ap.less` → main stylesheet
- `assets/css/ap/` and `assets/css/lib/` contain component styles
- Font Awesome and Pure CSS framework included

### Running the Web App
1. Visual Studio: Set Crosserator as startup project, press F5 (IIS Express on localhost:8437)
2. Or publish to local IIS and browse to configured app URL
3. Default login is required (ASP.NET Identity implementation)

### Running Tests
Fixie 1.0.0.41 is the test framework. The test suite is minimal (only `SampleTests.cs` with one sample test). Run via:
```
packages\Fixie.1.0.0.41\lib\net40\Fixie.Console.exe Crosserator.Tests\bin\Debug\Crosserator.Tests.dll
```

## Architecture & Key Patterns

### MVC Controller Organization
- **Controllers/**: Standard MVC routes (Account, Home, Admin, Manage)
  - Account/Login, Register, ForgotPassword
  - Admin/: picture audit views
  - Account/Manage: user settings
- **Controllers/ajax/**: AJAX endpoints for plant operations
- **Controllers/json/**: JSON API endpoints (WebAPI attribute-routed)
  - `CrossEditController`, `PlantDisplayEditController`, `SeedCrossListController`
  - `PicturesController`, `AdminPicAuditController`, `AccountJsonController`
  - All decorated with `[Route("api/...")]` attributes

### Routing
- MVC routes: attribute routing + default `{controller}/{action}/{id}` fallback
- Web API: attribute routing with base route `api/{controller}/{id}`
- JSON responses use camelCase property names (configured in WebApiConfig)

### Models
- **Generated Models** (`Models/Generated/Pocos*/`): Auto-generated from database via NPoco T4 templates
  - `Rw` (read-write): Plant, Cross, PlantPicture, AspNetUser entities
  - `Ro` (read-only): CrossSummary, PlantDetail, SeedCrossSummary, etc. (computed/summary views)
- **Enums** (`Models/Generated/Enums/`): PlantStatusEnum, PlantFormEnum, GeneraEnum, CrossNumberYearEnum
- **ViewModels** (`Models/ViewModels/`): CrossEditVM, PlantDisplayEditVM, PicAuditVM (form binding + validation)
- **Core Models** (`Models/Core/`): PlantListFilter, PlantPictureFile, NameValueItem

### Data Access & Repositories
- **NPoco micro-ORM**: Direct SQL queries with mapping to POCOs
- **Repository pattern** in `Repositories/`:
  - `Generated/Ro/`: read-only data access (CrossSummaryDb, PlantDetailDb, etc.)
  - `Generated/Rw/`: read-write repositories (PlantDb, CrossDb, PlantPictureDb)
  - `IdentityStores/`: custom ASP.NET Identity stores (UserStore, RoleStore)
  - Base: `RepositoryBase` provides common DB connection/transaction logic
- Connection string in `Web.config`: `ConStr_For_T4` points to LocalDB/SQL Server

### Frontend Architecture (Vue.js + TypeScript)
- **Entry point**: `assets/js/ap/ap.ts` - bootstraps page-specific modules on document ready
- **Page modules**: conditionally initialized based on controller/action
  - `pageAccountManage`, `pageAdminPicaudit` (page-specific logic)
- **View modules**: reusable UI components
  - `apVwSeedCrossList`: list view with filtering/sorting
  - `apVwCrossEdit`: form editor for seed crosses
  - `apVwDisplayEdit`: plant display information editor
  - `apVwPollenList`: pollen parent tracking
  - `apVwFilter`: filter UI component
- **Shared utilities**:
  - `ap-ui.ts`: general UI functions
  - `dwb-pubsub.ts`: pub/sub event bus
  - `rpk-utilities.ts`: helper functions
- **Templates**: Razor templates in `Views/Shared/Templates/` (rendered server-side, bound by Vue client-side)

### Image Processing
`Crosserator.ImgProc` provides image operations:
- `Resizer.cs`: image scaling
- `Rotator.cs`: image rotation (addresses iPhone EXIF rotation issue - see git commit "Fix iPhone image rotation issue")
- Used by `PicturesController` when uploading/processing plant photos
- Photos stored in `PlantPics/` directory (configurable in Web.config)

### Authentication & Authorization
- **ASP.NET Identity** with custom stores
- Cookie-based authentication (DefaultAuthenticationTypes.ApplicationCookie)
- Security stamp validation every 30 minutes
- User/Role stores implemented via NPoco queries

### T4 Code Generation
- Models and database repositories auto-generated via T4 templates in `Models/_Generator/`
- Run "Transform All T4 Templates" in VS when database schema changes
- Regenerates: POCOs (Rw/Ro), TypeScript definitions, repository classes

## Important Configuration Files

- **Web.config**: Connection strings, app settings (file paths, Mailgun domain/email), HTTP limits
- **compilerconfig.json**: LESS to CSS compilation mappings
- **tsconfig.json**: TypeScript compiler options
- **package.json**: npm dependencies (Vue, jQuery, lodash, toastr)
- **packages.config**: NuGet dependencies

## Common Tasks

### Adding a New Model/Database Entity
1. Modify database schema in Crosserator.Db project
2. Update database with schema changes
3. In VS, right-click `Models/_Generator/_NPocoT4.tt` → Run Custom Tool
4. New POCO classes and repository generated automatically

### Adding a New API Endpoint
1. Create controller in `Controllers/json/` inheriting from `ApiController`
2. Add `[Route("api/[controller]/[action]")]` attributes to methods
3. Return JSON objects (automatically serialized with camelCase)
4. Can accept view models from request body with validation attributes

### Managing Plant Photos
- Upload handled by `PicturesController` → stored in PlantPics folder
- `Crosserator.ImgProc` processes: resize for thumbnails, handle image rotation
- `PlantPictureDb` repository manages photo metadata
- Types: primary display photo, additional documentation photos

## Known Quirks

- iPhone image rotation (EXIF metadata) is handled in `Crosserator.ImgProc/Rotator.cs`
- Some older jQuery/Ractive references remain in codebase; being migrated to Vue
- T4 template generation can be finicky; regenerate if models seem out of sync with DB

## Database

- SQL Server schema managed in `Crosserator.Db` (SQL Server Data Tools project)
- Tables: Plant, Cross, PlantPicture, AspNetUser, AspNetRole, etc.
- Connection: `Crosserator.Db.sqlproj` contains schema
- Initial catalog: `CrosseratorDb` (configured in Web.config)
