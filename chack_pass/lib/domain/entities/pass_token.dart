import 'dart:convert';

class PassToken {
  final String id;
  final String guestName;
  final DateTime entryDate;
  final String contact;

  PassToken({
    required this.id,
    required this.guestName,
    required this.entryDate,
    required this.contact,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'guestName': guestName,
      'entryDate': entryDate.toIso8601String(),
      'contact': contact,
    };
  }

  factory PassToken.fromMap(Map<String, dynamic> map) {
    return PassToken(
      id: map['id'],
      guestName: map['guestName'],
      entryDate: DateTime.parse(map['entryDate']),
      contact: map['contact'],
    );
  }

  String toJson() => json.encode(toMap());

  factory PassToken.fromJson(String source) =>
      PassToken.fromMap(json.decode(source));
}
