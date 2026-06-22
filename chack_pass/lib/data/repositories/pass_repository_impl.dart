import 'package:sqflite/sqflite.dart';
import '../../domain/entities/pass_token.dart';
import '../../domain/repositories/pass_repository.dart';
import '../sources/local_database.dart';

class PassRepositoryImpl implements PassRepository {
  final LocalDatabase _localDb = LocalDatabase.instance;

  @override
  Future<void> savePass(PassToken token) async {
    final db = await _localDb.database;
    await db.insert(
      'created_passes',
      {
        'id': token.id,
        'guestName': token.guestName,
        'entryDate': token.entryDate.toIso8601String(),
        'contact': token.contact,
      },
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  @override
  Future<PassToken?> getPassById(String id) async {
    final db = await _localDb.database;
    final List<Map<String, dynamic>> maps = await db.query(
      'created_passes',
      where: 'id = ?',
      whereArgs: [id],
    );

    if (maps.isEmpty) {
      return null;
    }

    final map = maps.first;
    return PassToken(
      id: map['id'] as String,
      guestName: map['guestName'] as String,
      entryDate: DateTime.parse(map['entryDate'] as String),
      contact: map['contact'] as String,
    );
  }
}
