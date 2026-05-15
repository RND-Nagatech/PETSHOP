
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
