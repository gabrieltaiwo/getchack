import '../../domain/repositories/scan_repository.dart';
import '../sources/local_database.dart';
import 'package:sqflite/sqflite.dart';

class ScanRepositoryImpl implements ScanRepository {
  final LocalDatabase _localDb = LocalDatabase.instance;

  @override
  Future<bool> checkPassUsed(String id) async {
    final db = await _localDb.database;
    final List<Map<String, dynamic>> maps = await db.query(
      'scanned_passes',
      columns: ['id'],
      where: 'id = ?',
      whereArgs: [id],
    );
    return maps.isNotEmpty;
  }

  @override
  Future<void> markPassUsed(String id) async {
    final db = await _localDb.database;
    await db.insert('scanned_passes', {
      'id': id,
      'timestamp': DateTime.now().toIso8601String(),
      'synced': 0, // Mark as requiring cloud sync
    }, conflictAlgorithm: ConflictAlgorithm.replace);
  }

  @override
  Future<void> syncPasses() async {
    final db = await _localDb.database;
    final List<Map<String, dynamic>> unsynced = await db.query(
      'scanned_passes',
      where: 'synced = ?',
      whereArgs: [0],
    );

    if (unsynced.isEmpty) return;

    // TODO: In a real app, push 'unsynced' payload to Firebase/Server here.
    // print('Mock Syncing ${unsynced.length} passes to cloud...');

    // On success, mark them as synced
    final batch = db.batch();
    for (var pass in unsynced) {
      batch.update(
        'scanned_passes',
        {'synced': 1},
        where: 'id = ?',
        whereArgs: [pass['id']],
      );
    }
    await batch.commit();
  }
}
