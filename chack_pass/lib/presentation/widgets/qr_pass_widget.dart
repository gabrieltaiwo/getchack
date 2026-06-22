import 'package:flutter/material.dart';
import 'package:qr_flutter/qr_flutter.dart';
import '../../domain/entities/pass_token.dart';
import '../../data/repositories/security_repository_impl.dart';

class QrPassWidget extends StatelessWidget {
  final PassToken token;
  final bool isDarkTheme;
  final SecurityRepositoryImpl _securityRepo = SecurityRepositoryImpl();

  QrPassWidget({super.key, required this.token, this.isDarkTheme = false});

  @override
  Widget build(BuildContext context) {
    // Encrypt the payload before generating the QR code
    final securePayload = _securityRepo.encryptPass(token);

    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(4),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withAlpha(50),
            blurRadius: 10,
            offset: const Offset(4, 4),
          ),
        ],
      ),
      child: QrImageView(
        data: securePayload, // The encrypted hash
        version: QrVersions.auto,
        size: 140.0,
        eyeStyle: const QrEyeStyle(
          eyeShape: QrEyeShape.square,
          color: Colors.black87,
        ),
        dataModuleStyle: const QrDataModuleStyle(
          dataModuleShape: QrDataModuleShape.square,
          color: Colors.black87,
        ),
      ),
    );
  }
}
