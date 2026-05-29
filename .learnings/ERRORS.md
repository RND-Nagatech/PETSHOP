
## [ERR-20260515-001] flutter_format_path_prefix

**Logged**: 2026-05-15T00:00:00+07:00
**Priority**: low
**Status**: pending
**Area**: frontend

### Summary
Ran `dart format` from inside `flutter-app` while still prefixing paths with `flutter-app/`, so no files were formatted.

### Details
The command used `workdir=/Users/ngtc/Documents/RND- ROBI/PETSHOP/flutter-app` and paths like `flutter-app/lib/...`, which resolved to a non-existent nested path.

### Suggested Action
When changing workdir into a subproject, use paths relative to that subproject, or keep the repo root as workdir for prefixed paths.

### Metadata
- Source: error
- Tags: flutter, command-paths, formatting

---

## [ERR-20260518-001] wrong-workdir-relative-path

**Logged**: 2026-05-18T00:00:00+07:00
**Priority**: low
**Status**: resolved
**Area**: workflow

### Summary
A backend file patch failed because the command workdir was already `backend`, but the path still started with `backend/`.

### Details
When running follow-up patches from a subdirectory workdir, paths must be relative to that workdir. The failed command attempted `backend/src/...` while already inside `/PETSHOP/backend`.

### Suggested Action
Before scripting file edits, align the path with the chosen `workdir`, or run from the repository root for cross-workspace paths.

### Metadata
- Source: error
- Tags: pathing, workdir, shell

## [ERR-20260518-001] flutter_pub_outdated_wrong_arguments

**Logged**: 2026-05-18T00:00:00Z
**Priority**: low
**Status**: resolved
**Area**: config

### Summary
Called `flutter pub outdated` with package names, but the command does not accept dependency names as positional arguments.

### Error
```text
Command "outdated" does not take any arguments.
```

### Context
- Command attempted: `flutter pub outdated flutter_local_notifications firebase_messaging firebase_core --mode=null-safety`
- Project: `flutter-app`

### Suggested Fix
Use `flutter pub outdated --no-dev-dependencies --no-transitive` then filter output manually if needed.

### Metadata
- Reproducible: yes
- Related Files: flutter-app/pubspec.yaml

### Resolution
- **Resolved**: 2026-05-18T00:00:00Z
- **Notes**: Re-ran the command without positional dependency arguments.

---
