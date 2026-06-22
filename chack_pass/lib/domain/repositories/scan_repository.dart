abstract class ScanRepository {
  /// Returns [true] if the pass ID exists in the local database (already used).
  Future<bool> checkPassUsed(String id);

  /// Saves the pass ID to the local database to prevent future reuse.
  Future<void> markPassUsed(String id);

  /// Pushes offline scans to the cloud (mocked for this build).
  Future<void> syncPasses();
}
