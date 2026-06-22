import '../../domain/entities/pass_token.dart';

abstract class PassRepository {
  /// Saves a newly generated pass to the local database.
  Future<void> savePass(PassToken token);

  /// Retrieves a pass by its ID. Returns null if not found.
  Future<PassToken?> getPassById(String id);
}
