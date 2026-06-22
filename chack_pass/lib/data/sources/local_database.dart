import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart';

class LocalDatabase {
  static final LocalDatabase instance = LocalDatabase._init();
  static Database? _database;

  LocalDatabase._init();

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDB('vispass_scans.db');
    return _database!;
  }

  Future<Database> _initDB(String filePath) async {
    final dbPath = await getDatabasesPath();
    final path = join(dbPath, filePath);

    return await openDatabase(path, version: 1, onCreate: _createDB);
  }

  Future _createDB(Database db, int version) async {
    // 0 = false (not synced), 1 = true (synced to cloud)
    await db.execute('''
CREATE TABLE scanned_passes (
  id TEXT PRIMARY KEY,
  timestamp TEXT NOT NULL,
  synced INTEGER NOT NULL
)
''');

    await db.execute('''
CREATE TABLE created_passes (
  id TEXT PRIMARY KEY,
  guestName TEXT NOT NULL,
  entryDate TEXT NOT NULL,
  contact TEXT NOT NULL
)
''');
  }

  Future<void> close() async {
    final db = await instance.database;
    db.close();
  }
}
