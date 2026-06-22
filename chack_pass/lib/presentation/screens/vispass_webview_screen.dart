import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';

class VispassWebviewScreen extends StatefulWidget {
  const VispassWebviewScreen({super.key});

  @override
  State<VispassWebviewScreen> createState() => _VispassWebviewScreenState();
}

class _VispassWebviewScreenState extends State<VispassWebviewScreen> {
  WebViewController? controller;
  bool _isSupported = true;

  @override
  void initState() {
    super.initState();
    
    // Check if platform is supported by webview_flutter
    if (kIsWeb || (!Platform.isAndroid && !Platform.isIOS)) {
      _isSupported = false;
    } else {
      try {
        controller = WebViewController()
          ..setJavaScriptMode(JavaScriptMode.unrestricted)
          ..setBackgroundColor(const Color(0x00000000))
          ..loadRequest(Uri.parse('https://example.com')); // Placeholder URL
      } catch (e) {
        // If it still fails (e.g. forgot to restart app after adding plugin)
        _isSupported = false;
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text(
          'About VisPass',
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
        ),
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
        elevation: 0,
      ),
      body: _isSupported && controller != null
          ? WebViewWidget(controller: controller!)
          : Center(
              child: Padding(
                padding: const EdgeInsets.all(24.0),
                child: Text(
                  _isSupported 
                    ? 'Failed to load WebView. Please completely stop and restart the app.'
                    : 'WebView is not supported on this platform.\nPlease run on an iOS or Android device/simulator.',
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 16, color: Colors.grey.shade600, height: 1.5),
                ),
              ),
            ),
    );
  }
}
